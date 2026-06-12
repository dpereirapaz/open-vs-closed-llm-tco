/* ============================================================
   charts.js — hand-rolled SVG charts. No external libraries.
   Two charts: a stacked-bar comparison and a breakeven curve.
   Each chart also renders a "view as table" alternative for a11y.
   ============================================================ */

(function (global) {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";

  // layer -> color (CSS custom properties so the design system stays single-source)
  var LAYER_COLOR = {
    "closed": "var(--closed)",
    "closed-2": "var(--closed-2)",
    "closed-3": "var(--closed-3)",
    "infra": "var(--open)",
    "platform": "var(--open-2)",
    "ops": "var(--open-3)",
    "safety": "var(--risk)",
    "compliance": "var(--layer-compliance)",
    "people": "var(--layer-people)"
  };

  function el(tag, attrs) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function money(v) { return "$" + Math.round(v).toLocaleString("en-US"); }

  /* ---------------- stacked bar ---------------- */
  function stackedBar(svg, closed, open, money2) {
    money2 = money2 || money;
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    var W = 520, H = 280, padL = 70, padR = 16, padT = 16, padB = 46;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);

    var closedTotal = sum(closed);
    var openTotal = sum(open);
    var max = Math.max(closedTotal, openTotal, 1);

    var plotH = H - padT - padB;
    var barW = 120;
    var gap = 90;
    var x0 = padL + 30;
    var x1 = x0 + barW + gap;

    function y(v) { return padT + plotH - (v / max) * plotH; }

    // y axis ticks
    var ticks = 4;
    for (var i = 0; i <= ticks; i++) {
      var val = max * i / ticks;
      var yy = y(val);
      svg.appendChild(el("line", { x1: padL, y1: yy, x2: W - padR, y2: yy, class: "grid-line" }));
      var t = el("text", { x: padL - 8, y: yy + 3, "text-anchor": "end" });
      t.textContent = compact(val);
      svg.appendChild(t);
    }

    drawStack(svg, x0, barW, closed, y, plotH, padT, money2);
    drawStack(svg, x1, barW, open, y, plotH, padT, money2);

    label(svg, x0 + barW / 2, H - padB + 18, "Closed");
    label(svg, x0 + barW / 2, H - padB + 32, money2(closedTotal), "mono");
    label(svg, x1 + barW / 2, H - padB + 18, "Open");
    label(svg, x1 + barW / 2, H - padB + 32, money2(openTotal), "mono");
  }

  function drawStack(svg, x, w, parts, y, plotH, padT, money2) {
    var acc = 0;
    parts.forEach(function (pt) {
      if (pt.value <= 0) return;
      var top = y(acc + pt.value);
      var bottom = y(acc);
      var h = bottom - top;
      var r = el("rect", { x: x, y: top, width: w, height: Math.max(h, 0), fill: LAYER_COLOR[pt.layer] || "var(--slate)" });
      var title = el("title");
      title.textContent = pt.label + ": " + money2(pt.value);
      r.appendChild(title);
      svg.appendChild(r);
      if (h > 16) {
        var lab = el("text", { x: x + w / 2, y: top + h / 2 + 3, "text-anchor": "middle", fill: "#fff" });
        lab.style.fontSize = "10px";
        lab.textContent = money2(pt.value);
        svg.appendChild(lab);
      }
      acc += pt.value;
    });
  }

  /* ---------------- breakeven curve ---------------- */
  function breakevenChart(svg, be, currentTokensM, money2) {
    money2 = money2 || money;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var pts = be.points;
    var W = 520, H = 300, padL = 64, padR = 18, padT = 16, padB = 52;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);

    var xs = pts.map(function (p) { return Math.log10(p.tokensM); });
    var xmin = xs[0], xmax = xs[xs.length - 1];
    var ymax = 0;
    pts.forEach(function (p) { ymax = Math.max(ymax, p.closed, p.open); });
    ymax = ymax * 1.05 || 1;

    var plotW = W - padL - padR, plotH = H - padT - padB;
    function X(lt) { return padL + (lt - xmin) / (xmax - xmin) * plotW; }
    function Y(v) { return padT + plotH - (v / ymax) * plotH; }

    // y grid
    for (var i = 0; i <= 4; i++) {
      var val = ymax * i / 4, yy = Y(val);
      svg.appendChild(el("line", { x1: padL, y1: yy, x2: W - padR, y2: yy, class: "grid-line" }));
      var t = el("text", { x: padL - 8, y: yy + 3, "text-anchor": "end" });
      t.textContent = compact(val);
      svg.appendChild(t);
    }
    // x ticks at decade boundaries (log10 of MTok)
    for (var d = Math.ceil(xmin); d <= Math.floor(xmax); d++) {
      var xx = X(d);
      svg.appendChild(el("line", { x1: xx, y1: padT, x2: xx, y2: padT + plotH, class: "grid-line" }));
      var tx = el("text", { x: xx, y: H - padB + 16, "text-anchor": "middle" });
      tx.textContent = decadeLabel(d);
      svg.appendChild(tx);
    }
    var axl = el("text", { x: padL + plotW / 2, y: H - 8, "text-anchor": "middle" });
    axl.textContent = "tokens / month (log scale)";
    svg.appendChild(axl);

    svg.appendChild(line(pts, function (p) { return X(Math.log10(p.tokensM)); }, function (p) { return Y(p.closed); }, "var(--closed)"));
    svg.appendChild(line(pts, function (p) { return X(Math.log10(p.tokensM)); }, function (p) { return Y(p.open); }, "var(--open)"));

    // current position marker
    var cx = X(Math.log10(currentTokensM));
    svg.appendChild(el("line", { x1: cx, y1: padT, x2: cx, y2: padT + plotH, stroke: "var(--slate)", "stroke-width": "1", "stroke-dasharray": "2 2" }));
    var youT = el("text", { x: cx, y: padT + 10, "text-anchor": "middle", fill: "var(--ink)" });
    youT.textContent = "you";
    svg.appendChild(youT);

    // crossover annotation
    if (be.crossing && be.crossing >= pts[0].tokensM && be.crossing <= pts[pts.length - 1].tokensM) {
      var crX = X(Math.log10(be.crossing));
      svg.appendChild(el("circle", { cx: crX, cy: Y(interpY(pts, be.crossing)), r: 4, fill: "var(--ink)" }));
      var caption = el("text", { x: Math.min(crX + 6, W - padR - 4), y: padT + 26, "text-anchor": crX > W - 140 ? "end" : "start", fill: "var(--ink)" });
      caption.textContent = "break-even ≈ " + decadeFromMTok(be.crossing);
      svg.appendChild(caption);
    }
  }

  function interpY(pts, tokensM) {
    for (var i = 1; i < pts.length; i++) {
      if (pts[i].tokensM >= tokensM) {
        var a = pts[i - 1], b = pts[i];
        var f = (Math.log10(tokensM) - Math.log10(a.tokensM)) / (Math.log10(b.tokensM) - Math.log10(a.tokensM));
        return (a.closed + (b.closed - a.closed) * f);
      }
    }
    return pts[pts.length - 1].closed;
  }

  function line(pts, fx, fy, color) {
    var d = "";
    pts.forEach(function (p, i) { d += (i ? "L" : "M") + fx(p).toFixed(1) + " " + fy(p).toFixed(1) + " "; });
    return el("path", { d: d, fill: "none", stroke: color, "stroke-width": "2" });
  }

  /* ---------------- shared bits ---------------- */
  function sum(parts) { return parts.reduce(function (s, p) { return s + (p.value > 0 ? p.value : 0); }, 0); }
  function label(svg, x, y, txt, cls) {
    var t = el("text", { x: x, y: y, "text-anchor": "middle" });
    if (cls === "mono") t.style.fontFamily = "var(--font-mono)";
    t.style.fill = "var(--ink)";
    t.textContent = txt;
    svg.appendChild(t);
  }
  function compact(v) {
    if (v >= 1e6) return "$" + (v / 1e6).toFixed(1) + "M";
    if (v >= 1e3) return "$" + Math.round(v / 1e3) + "k";
    return "$" + Math.round(v);
  }
  function decadeLabel(d) {
    // d = log10(MTok). MTok -> tokens: 10^d million = 10^(d+6) tokens
    var tokens = Math.pow(10, d + 6);
    if (tokens >= 1e9) return (tokens / 1e9).toFixed(tokens % 1e9 ? 1 : 0) + "B";
    if (tokens >= 1e6) return (tokens / 1e6).toFixed(0) + "M";
    return tokens.toExponential(0);
  }
  function decadeFromMTok(mtok) {
    var tokens = mtok * 1e6;
    if (tokens >= 1e9) return (tokens / 1e9).toFixed(1) + "B tok/mo";
    return (tokens / 1e6).toFixed(0) + "M tok/mo";
  }

  global.Charts = { stackedBar: stackedBar, breakevenChart: breakevenChart };
})(typeof window !== "undefined" ? window : this);
