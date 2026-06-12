/* ============================================================
   TCO engine — pure functions + UI bindings.
   Pure functions (compute*, breakeven, sizing) take an explicit
   `data` (pricing.json) argument so tests.html can call them
   without any DOM.
   ============================================================ */

(function (global) {
  "use strict";

  var SECONDS_PER_MONTH = 730 * 3600; // 2,628,000
  var HOURS_PER_MONTH = 730;
  var MONTHS_PER_YEAR = 12;

  /* ---------------- helpers ---------------- */

  function p(node) { return node && node.value !== undefined ? node.value : node; }

  // monthly cost of an FTE map { roleKey: fraction } given people salaries
  function fteMonthly(fteMap, people) {
    var sum = 0;
    if (!fteMap) return 0;
    for (var role in fteMap) {
      if (!Object.prototype.hasOwnProperty.call(fteMap, role)) continue;
      var salary = people[role] ? p(people[role]) : 0;
      sum += salary * fteMap[role] / MONTHS_PER_YEAR;
    }
    return sum;
  }

  // Scaled FTE for a component: max(fte_min, fte_ref * (driver/reference)^k).
  // driver is read live from ctx {seats, gpus (base, pre-HA), tokensM}. "fixed"/k=0 -> fte_ref.
  function scaledFte(staffing, ctx, ref) {
    if (!staffing) return 0;
    if (staffing.driver === "fixed" || !staffing.k) return staffing.fte_ref;
    var dmap = { seats: ctx.seats, gpus: ctx.gpus, tokens: ctx.tokensM };
    var rmap = { seats: ref.seats, gpus: ref.gpus, tokens: ref.tokens_m };
    var d = dmap[staffing.driver], r = rmap[staffing.driver];
    if (!r) return staffing.fte_ref;
    var s = staffing.fte_ref * Math.pow((d > 0 ? d : 0) / r, staffing.k);
    return Math.max(staffing.fte_min, s);
  }

  // Effective FTE for a component, honouring a per-component user override.
  function componentFte(def, ctx, ref, override) {
    if (override !== undefined && override !== null && override !== "" && !isNaN(+override)) return +override;
    return def.staffing ? scaledFte(def.staffing, ctx, ref) : 0;
  }

  // monthly cost of one component: scaled (or overridden) FTE x salary/12 + tooling.
  // Returns { cost, fte, role } so the UI can show the staffing it assumed.
  function componentMonthly(def, people, ctx, ref, override) {
    var fte = componentFte(def, ctx, ref, override);
    var cost = 0;
    if (def.staffing) {
      var salary = people[def.staffing.role] ? p(people[def.staffing.role]) : 0;
      cost += salary * fte / MONTHS_PER_YEAR;
    }
    if (def.tooling_month) cost += def.tooling_month;
    return { cost: cost, fte: fte, role: def.staffing ? def.staffing.role : null };
  }

  // token split: returns { inMTok, outMTok, outAbsolute } from total MTok
  function splitTokens(tokensM, ratio) {
    var outFrac = 1 / (1 + ratio);          // ratio = input:output, e.g. 3 -> out = 1/4
    var inFrac = 1 - outFrac;
    return {
      inMTok: tokensM * inFrac,
      outMTok: tokensM * outFrac,
      outAbsolute: tokensM * 1e6 * outFrac
    };
  }

  /* ---------------- closed side ---------------- */

  function seatPrice(state, data) {
    var s = data.closed_seats;
    if (state.closedVendor === "openai") {
      return state.seats < 150 ? p(s.chatgpt_business_seat) : p(s.chatgpt_enterprise_seat);
    }
    if (state.closedVendor === "anthropic") {
      return p(s.claude_enterprise_seat);
    }
    // blend
    var oa = state.seats < 150 ? p(s.chatgpt_business_seat) : p(s.chatgpt_enterprise_seat);
    var an = p(s.claude_enterprise_seat);
    return (oa + an) / 2;
  }

  // effective input/output price for a vendor, honouring the mid-tier mix toggle
  function vendorApiPrice(vendor, state, data) {
    var api = data.closed_api;
    var flagship = vendor === "openai" ? api.gpt_5_5 : api.claude_opus_4_8;
    var mid = vendor === "openai" ? api.gpt_5_4 : api.claude_sonnet_4_6;
    if (state.midMix) {
      return {
        in: 0.3 * flagship.input + 0.7 * mid.input,
        out: 0.3 * flagship.output + 0.7 * mid.output
      };
    }
    return { in: flagship.input, out: flagship.output };
  }

  function closedApiPrice(state, data) {
    if (state.closedVendor === "blend") {
      var a = vendorApiPrice("openai", state, data);
      var b = vendorApiPrice("anthropic", state, data);
      return { in: (a.in + b.in) / 2, out: (a.out + b.out) / 2 };
    }
    return vendorApiPrice(state.closedVendor, state, data);
  }

  function computeClosed(state, data) {
    var people = data.people;
    var ratio = num(state.assumptions.input_output_ratio, data.sizing.input_output_ratio.value);
    var tk = splitTokens(state.tokensM, ratio);
    var sp = seatPrice(state, data);
    var price = closedApiPrice(state, data);

    // Enterprise discount applies to the negotiable list prices (seats + API
    // consumption), not to your own internal admin overhead.
    var disc = clamp(state.closedDiscount || 0, 0, 0.9);
    var seatsCost = state.seats * sp * (1 - disc);
    var apiCost = (tk.inMTok * price.in + tk.outMTok * price.out) * (1 - disc);
    var admin = state.adminOverhead ? fteMonthly(data.closed_admin.admin_overhead_fte, peopleOverride(state, people)) : 0;

    return {
      total: seatsCost + apiCost + admin,
      discount: disc,
      parts: [
        { key: "seats", label: "Seats" + (disc ? " (−" + Math.round(disc * 100) + "%)" : ""), value: seatsCost, layer: "closed" },
        { key: "api", label: "API tokens" + (disc ? " (−" + Math.round(disc * 100) + "%)" : ""), value: apiCost, layer: "closed-2" },
        { key: "admin", label: "Admin overhead", value: admin, layer: "closed-3" }
      ],
      seatPrice: sp,
      apiPrice: price
    };
  }

  /* ---------------- open side ---------------- */

  function peopleOverride(state, people) {
    // allow assumptions drawer to override salaries
    if (!state.assumptions || !state.assumptions.people) return people;
    var merged = {};
    for (var k in people) merged[k] = { value: num(state.assumptions.people[k], p(people[k])) };
    return merged;
  }

  function gpuHourPrice(state, data) {
    var infra = data.open_infra;
    if (state.gpuType === "h200") return p(infra.h200_hr);
    if (state.gpuType === "b200") return p(infra.b200_hr);
    // h100
    return state.cloudHost === "hyperscaler" ? p(infra.h100_hr_hyperscaler) : p(infra.h100_hr_neocloud);
  }

  // GPUs needed for steady-state output throughput (ha factor applied by caller)
  function gpusNeeded(state, data, haFactor) {
    var ratio = num(state.assumptions.input_output_ratio, data.sizing.input_output_ratio.value);
    var tk = splitTokens(state.tokensM, ratio);
    var tps = num(state.assumptions.output_tok_per_sec_per_gpu, data.sizing.output_tok_per_sec_per_gpu.value);
    var util = num(state.assumptions.target_utilization, data.sizing.target_utilization.value);
    var perGpuPerMonth = tps * util; // tokens/sec sustained
    var requiredTps = tk.outAbsolute / SECONDS_PER_MONTH;
    var raw = Math.ceil(requiredTps / perGpuPerMonth);
    if (raw < 1) raw = 1;
    return raw * haFactor;
  }

  function infraCost(state, data, haFactor) {
    var infra = data.open_infra;
    if (state.openScenario === "managed") {
      var model = data.open_managed_api[state.openModel];
      var ratio = num(state.assumptions.input_output_ratio, data.sizing.input_output_ratio.value);
      var tk = splitTokens(state.tokensM, ratio);
      return tk.inMTok * model.input + tk.outMTok * model.output;
    }
    var gpus = gpusNeeded(state, data, haFactor);
    if (state.openScenario === "cloud") {
      var hr = gpuHourPrice(state, data);
      var disc = num(state.assumptions.reserved_discount, infra.reserved_discount.value);
      var share = clamp(state.reservedShare, 0, 1);
      return gpus * hr * HOURS_PER_MONTH * (1 - disc * share);
    }
    // onprem
    var nodes = gpus / 8;
    var capex = p(infra.h100_node_8x_capex);
    var amort = p(infra.amortization_months);
    var power = p(infra.colo_power_per_node_month);
    return nodes * (capex / amort + power);
  }

  function computeOpen(state, data) {
    var people = peopleOverride(state, people0(data));
    var managed = state.openScenario === "managed";
    var ref = data.staffing_reference;

    var infraBase = infraCost(state, data, 1);

    // Staffing context: effort scales with these live drivers. GPUs are the BASE
    // count (pre-HA) so the HA/DR toggle adds infra $, not headcount.
    var gpusBase = managed ? 0 : gpusNeeded(state, data, 1);
    var ctx = { seats: state.seats, gpus: gpusBase, tokensM: state.tokensM };
    var overrides = (state.assumptions && state.assumptions.fteOverride) || {};
    function ov(key) { return overrides[key]; }

    // HA/DR: replication x2 on infra (cloud/onprem only). Managed -> carried by provider ($0).
    var haEnabled = !!state.components.ha_dr;
    var haCost = 0;
    if (haEnabled && !managed) haCost = infraCost(state, data, 2) - infraBase;

    var parts = [];
    parts.push({ key: "serving", label: "Inference serving (infra)", value: infraBase, layer: "infra", mandatory: true });

    // mandatory non-serving
    var mand = data.mandatory_components;
    function pushComp(key, def, layer, mandatory, enabled, provider) {
      var m = componentMonthly(def, people, ctx, ref, ov(key));
      parts.push({
        key: key, label: def.label, value: m.cost, fte: m.fte, role: m.role,
        layer: layer, mandatory: mandatory, enabled: enabled, provider: provider, def: def
      });
      return m;
    }
    pushComp("gateway", mand.gateway, "platform", true, true);
    pushComp("identity", mand.identity, "platform", true, true);
    pushComp("monitoring", mand.monitoring, "platform", true, true);

    // optional
    var risks = [];
    var comps = data.components;
    var order = ["guardrails", "security", "observability", "rag", "finetuning", "ha_dr", "oncall", "compliance", "redteam", "lifecycle"];
    order.forEach(function (key) {
      var def = comps[key];
      var enabled = !!state.components[key];
      if (key === "ha_dr") {
        // HA/DR is an infra multiplier, not a staffed function.
        parts.push({ key: key, label: def.label, value: managed ? 0 : haCost, fte: 0, role: null, layer: "infra", enabled: enabled, provider: managed, def: def });
      } else {
        var m = componentMonthly(def, people, ctx, ref, ov(key));
        parts.push({ key: key, label: def.label, value: m.cost, fte: m.fte, role: m.role, layer: layerOf(key), enabled: enabled, def: def });
      }
      if (!enabled) risks.push({ key: key, name: def.label, text: def.risk });
    });

    var total = parts.reduce(function (s, x) {
      if (x.mandatory) return s + x.value;
      return s + (x.enabled ? x.value : 0);
    }, 0);

    return { total: total, parts: parts, risks: risks, infraBase: infraBase, gpusBase: gpusBase, gpus: managed ? 0 : gpusNeeded(state, data, haEnabled ? 2 : 1), managed: managed };
  }

  function layerOf(key) {
    if (key === "guardrails" || key === "security" || key === "redteam") return "safety";
    if (key === "compliance") return "compliance";
    if (key === "observability" || key === "lifecycle" || key === "finetuning") return "ops";
    if (key === "rag") return "platform";
    if (key === "oncall") return "people";
    if (key === "ha_dr") return "infra";
    return "ops";
  }

  function people0(data) { return data.people; }

  function computeAll(state, data) {
    return { closed: computeClosed(state, data), open: computeOpen(state, data) };
  }

  /* ---------------- breakeven ---------------- */
  // Sweep tokens/month (MTok) on a log scale at the current seat count; return
  // {points:[{tokensM, closed, open}], crossing: tokensM|null}
  function breakeven(state, data, opts) {
    opts = opts || {};
    var min = opts.min || 1;          // 1 MTok
    var max = opts.max || 100000;     // 100 B tokens
    var n = opts.n || 60;
    var pts = [];
    var prevSign = null, crossing = null;
    for (var i = 0; i < n; i++) {
      var t = min * Math.pow(max / min, i / (n - 1));
      var s = Object.assign({}, state, { tokensM: t });
      var c = computeClosed(s, data).total;
      var o = computeOpen(s, data).total;
      pts.push({ tokensM: t, closed: c, open: o });
      var sign = o - c; // open cheaper when negative
      if (prevSign !== null && ((prevSign > 0 && sign <= 0) || (prevSign < 0 && sign >= 0))) {
        // linear interpolate in log space for the crossing token count
        var prev = pts[i - 1];
        var x0 = Math.log(prev.tokensM), x1 = Math.log(t);
        var d0 = prev.open - prev.closed, d1 = o - c;
        var frac = d0 / (d0 - d1);
        crossing = Math.exp(x0 + (x1 - x0) * frac);
      }
      prevSign = sign;
    }
    return { points: pts, crossing: crossing };
  }

  /* ---------------- small utils ---------------- */
  function num(v, fallback) { return (v === undefined || v === null || v === "" || isNaN(+v)) ? fallback : +v; }
  function clamp(v, lo, hi) { v = +v; if (isNaN(v)) v = lo; return Math.max(lo, Math.min(hi, v)); }

  function money(v) {
    var r = Math.round(v);
    return "$" + r.toLocaleString("en-US");
  }
  function moneyApprox(v) { return "≈ " + money(v); }

  global.TCO = {
    SECONDS_PER_MONTH: SECONDS_PER_MONTH,
    splitTokens: splitTokens,
    fteMonthly: fteMonthly,
    seatPrice: seatPrice,
    closedApiPrice: closedApiPrice,
    computeClosed: computeClosed,
    gpusNeeded: gpusNeeded,
    infraCost: infraCost,
    scaledFte: scaledFte,
    componentFte: componentFte,
    componentMonthly: componentMonthly,
    computeOpen: computeOpen,
    computeAll: computeAll,
    breakeven: breakeven,
    money: money,
    moneyApprox: moneyApprox,
    num: num,
    clamp: clamp
  };
})(typeof window !== "undefined" ? window : this);

/* ============================================================
   UI layer — only runs on calculator.html (#calc-app present).
   tests.html includes this file but has no #calc-app, so this
   block is inert there.
   ============================================================ */
(function () {
  "use strict";
  if (typeof document === "undefined") return;
  var root = document.getElementById("calc-app");
  if (!root) return;

  var T = window.TCO, C = window.Charts;
  var DATA = null, state = null;

  var OPTIONAL = ["guardrails", "security", "observability", "rag", "finetuning", "ha_dr", "oncall", "compliance", "redteam", "lifecycle"];

  /* ---- load pricing.json with a file:// fallback to data/pricing.js ---- */
  function loadPricing() {
    return fetch("data/pricing.json", { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .catch(function () {
        return new Promise(function (resolve, reject) {
          if (window.PRICING) return resolve(window.PRICING);
          var s = document.createElement("script");
          s.src = "data/pricing.js";
          s.onload = function () { window.PRICING ? resolve(window.PRICING) : reject(new Error("no PRICING")); };
          s.onerror = function () { reject(new Error("pricing.js failed")); };
          document.head.appendChild(s);
        });
      });
  }

  /* ---- state ---- */
  function defaultState() {
    return {
      seats: 250, tokensM: 3000,
      closedVendor: "blend", midMix: false, adminOverhead: true, closedDiscount: 0,
      openScenario: "cloud", gpuType: "h100", cloudHost: "neocloud",
      reservedShare: 0.5, openModel: "deepseek_v3_1_together",
      components: allOn(),
      assumptions: {}
    };
  }
  function allOn() { var o = {}; OPTIONAL.forEach(function (k) { o[k] = true; }); return o; }

  function parseHash() {
    var h = location.hash.replace(/^#/, "");
    if (!h) return { focus: null };
    var params = {}; h.split("&").forEach(function (kv) { var i = kv.indexOf("="); if (i < 0) return; params[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1)); });
    var focus = null;
    if (params.c) focus = params.c; // deep link from iceberg
    if (params.s) state.seats = +params.s;
    if (params.t) state.tokensM = +params.t;
    if (params.cv) state.closedVendor = params.cv;
    if (params.mm) state.midMix = params.mm === "1";
    if (params.ao) state.adminOverhead = params.ao === "1";
    if (params.cd) state.closedDiscount = +params.cd;
    if (params.os) state.openScenario = params.os;
    if (params.gt) state.gpuType = params.gt;
    if (params.ch) state.cloudHost = params.ch;
    if (params.rs) state.reservedShare = +params.rs;
    if (params.om) state.openModel = params.om;
    if (params.off !== undefined) {
      OPTIONAL.forEach(function (k) { state.components[k] = true; });
      params.off.split(",").filter(Boolean).forEach(function (k) { if (state.components.hasOwnProperty(k)) state.components[k] = false; });
    }
    if (params.fo) {
      state.assumptions.fteOverride = {};
      params.fo.split(";").filter(Boolean).forEach(function (pair) {
        var kv = pair.split(":"); if (kv.length === 2 && !isNaN(+kv[1])) state.assumptions.fteOverride[kv[0]] = +kv[1];
      });
    }
    return { focus: focus };
  }

  function writeHash() {
    var off = OPTIONAL.filter(function (k) { return !state.components[k]; }).join(",");
    var parts = [
      "s=" + Math.round(state.seats), "t=" + Math.round(state.tokensM),
      "cv=" + state.closedVendor, "mm=" + (state.midMix ? 1 : 0), "ao=" + (state.adminOverhead ? 1 : 0), "cd=" + state.closedDiscount,
      "os=" + state.openScenario, "gt=" + state.gpuType, "ch=" + state.cloudHost,
      "rs=" + state.reservedShare, "om=" + state.openModel, "off=" + off
    ];
    var fo = state.assumptions.fteOverride || {};
    var foStr = Object.keys(fo).filter(function (k) { return fo[k] != null && fo[k] !== ""; })
      .map(function (k) { return k + ":" + fo[k]; }).join(";");
    if (foStr) parts.push("fo=" + foStr);
    history.replaceState(null, "", "#" + parts.join("&"));
  }

  /* ---- log slider helpers (seats 10-10000, tokens 1-100000 MTok) ---- */
  function logToVal(pos, min, max) { return Math.round(Math.exp(Math.log(min) + (Math.log(max) - Math.log(min)) * pos)); }
  function valToLog(v, min, max) { return (Math.log(v) - Math.log(min)) / (Math.log(max) - Math.log(min)); }

  /* ---- rendering ---- */
  function el(id) { return document.getElementById(id); }

  function renderInputs() {
    // presets
    var pr = el("presets");
    pr.innerHTML = "";
    Object.keys(DATA.presets).forEach(function (key) {
      var p = DATA.presets[key];
      var b = document.createElement("button");
      b.className = "chip"; b.type = "button"; b.textContent = p.label;
      b.title = p.note;
      b.addEventListener("click", function () {
        state.seats = p.seats; state.tokensM = p.tokens_m;
        syncControls(); update();
      });
      pr.appendChild(b);
    });

    // seats / tokens sliders
    el("seats-range").value = valToLog(state.seats, 10, 10000);
    el("tokens-range").value = valToLog(state.tokensM, 1, 100000);

    // radios
    setRadio("cv", state.closedVendor);
    setRadio("os", state.openScenario);
    el("midmix").checked = state.midMix;
    el("closed-discount").value = state.closedDiscount;
    el("admin").checked = state.adminOverhead;
    el("gpu-type").value = state.gpuType;
    el("cloud-host").value = state.cloudHost;
    el("reserved").value = state.reservedShare;
    el("open-model").value = state.openModel;

    renderComponents();
    renderAssumptions();
    syncControls();
  }

  function setRadio(name, val) {
    var rs = document.querySelectorAll('input[name="' + name + '"]');
    rs.forEach(function (r) { r.checked = (r.value === val); });
  }

  function renderComponents() {
    var host = el("comp-stack");
    host.innerHTML = "";
    // mandatory first
    ["serving", "gateway", "identity", "monitoring"].forEach(function (k) {
      var def = DATA.mandatory_components[k];
      host.appendChild(compCard(k, def.label, def.desc, true, true, null));
    });
    OPTIONAL.forEach(function (k) {
      var def = DATA.components[k];
      host.appendChild(compCard(k, def.label, def.desc, false, state.components[k], def.risk));
    });
  }

  function compCard(key, label, desc, mandatory, enabled, risk) {
    var div = document.createElement("div");
    div.className = "comp" + (mandatory ? " mandatory" : "") + (!enabled && !mandatory ? " off" : "");
    div.id = "comp-" + key;

    var name = document.createElement("div");
    name.className = "comp-name";
    name.innerHTML = label + (mandatory ? ' <span class="lock" title="Mandatory — cannot be disabled">🔒</span>' : "");
    div.appendChild(name);

    var cost = document.createElement("div");
    cost.className = "comp-cost"; cost.id = "cost-" + key; cost.textContent = "—";
    div.appendChild(cost);

    var ctrl = document.createElement("div");
    if (mandatory) {
      ctrl.innerHTML = '<span class="small slate">required</span>';
    } else {
      var lbl = document.createElement("label");
      lbl.className = "toggle-switch";
      lbl.title = "Toggle " + label;
      var inp = document.createElement("input");
      inp.type = "checkbox"; inp.checked = enabled;
      inp.setAttribute("aria-label", label);
      inp.addEventListener("change", function () { state.components[key] = inp.checked; div.classList.toggle("off", !inp.checked); update(); });
      var track = document.createElement("span"); track.className = "track";
      lbl.appendChild(inp); lbl.appendChild(track);
      ctrl.appendChild(lbl);
    }
    div.appendChild(ctrl);

    var d = document.createElement("div");
    d.className = "comp-desc"; d.textContent = desc;
    div.appendChild(d);

    var fte = document.createElement("div");
    fte.className = "comp-fte"; fte.id = "fte-" + key;
    div.appendChild(fte);
    return div;
  }

  function renderAssumptions() {
    var host = el("assump-body");
    host.innerHTML = "";
    var s = DATA.sizing;
    addAssump(host, "output_tok_per_sec_per_gpu", "Output tokens/sec/GPU", s.output_tok_per_sec_per_gpu.value, 10, 1000, 10);
    addAssump(host, "target_utilization", "Target utilization", s.target_utilization.value, 0.05, 1, 0.05);
    addAssump(host, "input_output_ratio", "Input:output ratio", s.input_output_ratio.value, 1, 10, 1);
    addAssump(host, "reserved_discount", "Reserved discount (max)", DATA.open_infra.reserved_discount.value, 0, 0.5, 0.05);
    // salaries
    Object.keys(DATA.people).forEach(function (role) {
      addAssumpPeople(host, role, role.replace(/_/g, " "), DATA.people[role].value);
    });

    // staffing overrides — FTE per function. Blank = use the scaled model;
    // a number pins that component's FTE regardless of scale.
    var head = document.createElement("div");
    head.style.gridColumn = "1 / -1";
    head.innerHTML = '<div style="border-top:var(--hair);margin-top:0.25rem;padding-top:0.6rem;font-weight:600;">Staffing — FTE per function</div>' +
      '<p class="hint">Defaults scale with your deployment (shown as the placeholder). Type a number to pin it.</p>';
    host.appendChild(head);
    var staffed = [];
    if (DATA.mandatory_components.gateway.staffing) staffed.push(["gateway", DATA.mandatory_components.gateway]);
    Object.keys(DATA.components).forEach(function (k) { if (DATA.components[k].staffing) staffed.push([k, DATA.components[k]]); });
    staffed.forEach(function (pair) {
      addAssumpFte(host, pair[0], pair[1]);
    });
  }
  function addAssumpFte(host, key, def) {
    var driver = def.staffing.driver;
    var f = document.createElement("div"); f.className = "field";
    f.innerHTML = '<label for="fo-' + key + '">' + def.label + ' <span class="slate">(' + roleShort(def.staffing.role) +
      (driver === "fixed" ? ", fixed" : ", ↔ " + driver) + ')</span></label>' +
      '<input class="num-in" id="fo-' + key + '" type="number" min="0" step="0.05" placeholder="auto">';
    host.appendChild(f);
    var input = f.querySelector("input");
    var cur = state.assumptions.fteOverride && state.assumptions.fteOverride[key];
    if (cur != null && cur !== "") input.value = cur;
    input.addEventListener("input", function (e) {
      state.assumptions.fteOverride = state.assumptions.fteOverride || {};
      state.assumptions.fteOverride[key] = e.target.value === "" ? undefined : +e.target.value;
      update();
    });
  }
  function roleShort(role) {
    return { platform_ml_engineer: "platform eng", security_engineer: "security eng", sre: "SRE", compliance_officer: "compliance" }[role] || role;
  }
  function addAssump(host, key, label, def, min, max, step) {
    var f = document.createElement("div"); f.className = "field";
    f.innerHTML = '<label for="a-' + key + '">' + label + '</label>' +
      '<input class="num-in" id="a-' + key + '" type="number" min="' + min + '" max="' + max + '" step="' + step + '" value="' + def + '">';
    host.appendChild(f);
    f.querySelector("input").addEventListener("input", function (e) {
      state.assumptions[key] = e.target.value === "" ? undefined : +e.target.value; update();
    });
  }
  function addAssumpPeople(host, role, label, def) {
    var f = document.createElement("div"); f.className = "field";
    f.innerHTML = '<label for="a-p-' + role + '">' + label + ' (USD/yr)</label>' +
      '<input class="num-in" id="a-p-' + role + '" type="number" min="0" step="5000" value="' + def + '">';
    host.appendChild(f);
    f.querySelector("input").addEventListener("input", function (e) {
      state.assumptions.people = state.assumptions.people || {};
      state.assumptions.people[role] = e.target.value === "" ? undefined : +e.target.value; update();
    });
  }

  /* ---- sync read-only labels + conditional sub-options ---- */
  function syncControls() {
    el("seats-val").textContent = state.seats.toLocaleString("en-US");
    el("tokens-val").textContent = fmtTokens(state.tokensM);
    var ratio = T.num(state.assumptions.input_output_ratio, DATA.sizing.input_output_ratio.value);
    var sp = T.splitTokens(state.tokensM, ratio);
    el("tokens-split").textContent = "in " + fmtTokens(sp.inMTok) + " · out " + fmtTokens(sp.outMTok);

    // open scenario sub-options visibility
    el("sub-cloud").classList.toggle("hidden", state.openScenario !== "cloud");
    el("sub-onprem").classList.toggle("hidden", state.openScenario !== "onprem");
    el("sub-managed").classList.toggle("hidden", state.openScenario !== "managed");
    el("cloud-host-field").classList.toggle("hidden", !(state.openScenario === "cloud" && state.gpuType === "h100"));
    el("reserved-val").textContent = Math.round(state.reservedShare * 100) + "%";
    el("closed-discount-val").textContent = Math.round(state.closedDiscount * 100) + "%";
  }

  function fmtTokens(mtok) {
    var tokens = mtok * 1e6;
    if (tokens >= 1e9) return (tokens / 1e9).toFixed(tokens % 1e9 ? 1 : 0) + "B";
    return Math.round(mtok) + "M";
  }

  /* ---- main update ---- */
  function update() {
    var res = T.computeAll(state, DATA);
    var closed = res.closed, open = res.open;

    // component costs + staffing (FTE) line
    open.parts.forEach(function (pt) {
      var node = el("cost-" + pt.key);
      if (node) {
        if (pt.provider) { node.textContent = "$0"; node.title = "Carried by the provider"; }
        else node.textContent = T.money(pt.mandatory ? pt.value : (pt.enabled ? pt.value : 0));
        if (!pt.mandatory && !pt.enabled) node.textContent = "—";
      }
      var fnode = el("fte-" + pt.key);
      if (fnode) {
        var active = pt.mandatory || pt.enabled;
        if (active && pt.fte > 0 && pt.role) {
          var overridden = state.assumptions.fteOverride && state.assumptions.fteOverride[pt.key] != null && state.assumptions.fteOverride[pt.key] !== "";
          fnode.textContent = pt.fte.toFixed(2) + " FTE " + roleShort(pt.role) + (overridden ? " (set)" : "");
        } else { fnode.textContent = ""; }
      }
      // keep override input placeholders showing the current scaled default
      var ph = el("fo-" + pt.key);
      if (ph && pt.role) ph.placeholder = pt.fte.toFixed(2);
    });

    // headline cards
    el("hc-closed").textContent = T.moneyApprox(closed.total);
    el("hc-closed-yr").textContent = T.moneyApprox(closed.total * 12) + " / yr";
    el("hc-open").textContent = T.moneyApprox(open.total);
    el("hc-open-yr").textContent = T.moneyApprox(open.total * 12) + " / yr";

    var delta = open.total - closed.total;
    var pct = closed.total > 0 ? (delta / closed.total * 100) : 0;
    var dEl = el("delta");
    var cheaper = delta < 0 ? "Open" : "Closed";
    dEl.innerHTML = '<span class="big ' + (delta < 0 ? "open-fg" : "closed-fg") + '">' + cheaper + " is " +
      T.money(Math.abs(delta)) + "/mo cheaper</span><br><span class='slate'>" +
      (delta < 0 ? "−" : "+") + Math.abs(pct).toFixed(0) + "% vs closed · " + gpuNote(open) + "</span>";

    // charts
    C.stackedBar(el("bar-svg"), closedParts(closed), openParts(open), T.money);
    var be = T.breakeven(state, DATA);
    C.breakevenChart(el("be-svg"), be, state.tokensM, T.money);
    renderBreakevenNote(be);

    // tables (a11y alternative)
    renderBarTable(closed, open);

    // risks
    renderRisks(open.risks);

    writeHash();
  }

  function gpuNote(open) {
    if (open.managed) return "managed API — no GPUs to run";
    return open.gpus + " GPU" + (open.gpus === 1 ? "" : "s") + " at target utilization";
  }

  function closedParts(closed) {
    return closed.parts.filter(function (p) { return p.value > 0; });
  }
  function openParts(open) {
    return open.parts.filter(function (p) { return (p.mandatory || p.enabled) && p.value > 0; })
      .map(function (p) { return { label: p.label, value: p.value, layer: p.layer }; });
  }

  function renderBreakevenNote(be) {
    var note = el("be-note");
    if (be.crossing) {
      var tokens = be.crossing * 1e6;
      var human = tokens >= 1e9 ? (tokens / 1e9).toFixed(1) + " B" : (tokens / 1e6).toFixed(0) + " M";
      note.textContent = "At " + state.seats.toLocaleString("en-US") + " seats, open self-hosting breaks even at ≈ " + human + " tokens/month.";
    } else {
      note.textContent = "Within the plotted range, one option stays cheaper throughout at this seat count.";
    }
  }

  function renderBarTable(closed, open) {
    var t = el("bar-table");
    var rows = "";
    closedParts(closed).forEach(function (p) { rows += tr("Closed", p.label, p.value); });
    openParts(open).forEach(function (p) { rows += tr("Open", p.label, p.value); });
    rows += '<tr><th>Closed</th><th>Total</th><th class="num">' + T.money(closed.total) + '</th></tr>';
    rows += '<tr><th>Open</th><th>Total</th><th class="num">' + T.money(open.total) + '</th></tr>';
    t.innerHTML = '<thead><tr><th>Side</th><th>Line item</th><th class="num">USD / month</th></tr></thead><tbody>' + rows + '</tbody>';
  }
  function tr(side, label, val) { return '<tr><td>' + side + '</td><td>' + label + '</td><td class="num">' + T.money(val) + '</td></tr>'; }

  function renderRisks(risks) {
    var host = el("risks-body");
    if (!risks.length) { host.innerHTML = '<p class="empty">No accepted risks — every optional component is enabled.</p>'; el("risk-count").textContent = "0"; return; }
    el("risk-count").textContent = String(risks.length);
    host.innerHTML = risks.map(function (r) {
      return '<div class="risk-chip"><span class="rk-name">' + r.name + '</span>' + r.text + '</div>';
    }).join("");
  }

  /* ---- wire static controls ---- */
  function wire() {
    el("seats-range").addEventListener("input", function (e) { state.seats = logToVal(+e.target.value, 10, 10000); el("seats-val").textContent = state.seats.toLocaleString("en-US"); update(); });
    el("tokens-range").addEventListener("input", function (e) { state.tokensM = logToVal(+e.target.value, 1, 100000); syncControls(); update(); });

    document.querySelectorAll('input[name="cv"]').forEach(function (r) { r.addEventListener("change", function () { state.closedVendor = r.value; update(); }); });
    document.querySelectorAll('input[name="os"]').forEach(function (r) { r.addEventListener("change", function () { state.openScenario = r.value; syncControls(); update(); }); });
    el("midmix").addEventListener("change", function (e) { state.midMix = e.target.checked; update(); });
    el("closed-discount").addEventListener("input", function (e) { state.closedDiscount = +e.target.value; el("closed-discount-val").textContent = Math.round(state.closedDiscount * 100) + "%"; update(); });
    el("admin").addEventListener("change", function (e) { state.adminOverhead = e.target.checked; update(); });
    el("gpu-type").addEventListener("change", function (e) { state.gpuType = e.target.value; syncControls(); update(); });
    el("cloud-host").addEventListener("change", function (e) { state.cloudHost = e.target.value; update(); });
    el("reserved").addEventListener("input", function (e) { state.reservedShare = +e.target.value; el("reserved-val").textContent = Math.round(state.reservedShare * 100) + "%"; update(); });
    el("open-model").addEventListener("change", function (e) { state.openModel = e.target.value; update(); });

    el("copy-link").addEventListener("click", function () {
      writeHash();
      var url = location.href;
      navigator.clipboard ? navigator.clipboard.writeText(url).then(flash, function () { prompt("Copy this link:", url); }) : prompt("Copy this link:", url);
    });
    el("download-report").addEventListener("click", function () { window.print(); });

    // view-as-table toggles
    document.querySelectorAll("[data-toggle-table]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = document.getElementById(btn.getAttribute("data-toggle-table"));
        var chart = document.getElementById(btn.getAttribute("data-chart"));
        var showTable = target.classList.contains("hidden");
        target.classList.toggle("hidden", !showTable);
        if (chart) chart.classList.toggle("hidden", showTable);
        btn.textContent = showTable ? "View as chart" : "View as table";
      });
    });
  }
  function flash() {
    var b = el("copy-link"); var old = b.textContent; b.textContent = "Copied ✓";
    setTimeout(function () { b.textContent = old; }, 1400);
  }

  function focusComponent(key) {
    var node = el("comp-" + key);
    if (!node) return;
    node.scrollIntoView({ behavior: "smooth", block: "center" });
    node.style.transition = "box-shadow 240ms"; node.style.boxShadow = "0 0 0 2px var(--closed)";
    setTimeout(function () { node.style.boxShadow = "none"; }, 1800);
  }

  /* ---- boot ---- */
  loadPricing().then(function (data) {
    DATA = data;
    state = defaultState();
    var info = parseHash();
    // set badge date + disclaimer from data
    var badge = el("asof-badge"); if (badge) badge.textContent = "Prices verified " + humanDate(data.as_of);
    var disc = el("disclaimer-text"); if (disc) disc.textContent = data.disclaimer;
    renderInputs();
    wire();
    update();
    if (info.focus) setTimeout(function () { focusComponent(info.focus); }, 300);
  }).catch(function (err) {
    root.innerHTML = '<div class="panel"><h3>Could not load pricing data</h3><p class="small">' +
      'Open this page over a local web server (e.g. <span class="mono">python3 -m http.server</span>) ' +
      'or ensure <span class="mono">data/pricing.js</span> exists for filesystem use.</p><p class="small slate">' + err.message + '</p></div>';
  });

  function humanDate(iso) {
    var d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
})();
