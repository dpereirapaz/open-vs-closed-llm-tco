/* ============================================================
   slides.js — hand-rolled deck navigation.
   Hash-routed (#/7), keyboard (arrows/Home/End), on-screen
   arrows, progress bar, ESC overview grid, inline QR.
   No reveal.js.
   ============================================================ */
(function () {
  "use strict";

  // Project repository URL. Update when the final repo name is set.
  var REPO_URL = "https://github.com/dpereirapaz/open-vs-closed-llm-tco";

  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  var total = slides.length;
  var fill = document.getElementById("deck-fill");
  var count = document.getElementById("deck-count");
  var overview = document.getElementById("overview");
  var ovGrid = document.getElementById("ov-grid");
  var current = 0;

  function clampIndex(i) { return Math.max(0, Math.min(total - 1, i)); }

  function go(i, push) {
    current = clampIndex(i);
    slides.forEach(function (s, idx) { s.classList.toggle("active", idx === current); });
    fill.style.width = ((current + 1) / total * 100) + "%";
    count.textContent = (current + 1) + " / " + total;
    var hash = "#/" + (current + 1);
    if (push !== false && location.hash !== hash) history.replaceState(null, "", hash);
    // move focus to the active slide heading for screen readers / keyboard
    var h = slides[current].querySelector("h2");
    if (h) { h.setAttribute("tabindex", "-1"); }
  }

  function next() { go(current + 1); }
  function prev() { go(current - 1); }

  function fromHash() {
    var m = location.hash.match(/#\/(\d+)/);
    if (m) go(parseInt(m[1], 10) - 1, false);
    else go(0, false);
  }

  /* ---- overview grid ---- */
  function buildOverview() {
    ovGrid.innerHTML = "";
    slides.forEach(function (s, idx) {
      var cell = document.createElement("button");
      cell.className = "ov-cell";
      cell.innerHTML = '<div class="ov-n">' + String(idx + 1).padStart(2, "0") + '</div>' +
        '<div class="ov-t">' + (s.getAttribute("data-title") || ("Slide " + (idx + 1))) + '</div>';
      cell.addEventListener("click", function () { hideOverview(); go(idx); });
      ovGrid.appendChild(cell);
    });
  }
  function showOverview() { overview.classList.add("show"); }
  function hideOverview() { overview.classList.remove("show"); }
  function toggleOverview() { overview.classList.contains("show") ? hideOverview() : showOverview(); }

  /* ---- keyboard ---- */
  document.addEventListener("keydown", function (e) {
    if (overview.classList.contains("show")) {
      if (e.key === "Escape") { hideOverview(); }
      return;
    }
    switch (e.key) {
      case "ArrowRight": case "PageDown": case " ": e.preventDefault(); next(); break;
      case "ArrowLeft": case "PageUp": prev(); break;
      case "Home": go(0); break;
      case "End": go(total - 1); break;
      case "Escape": toggleOverview(); break;
    }
  });

  document.getElementById("next").addEventListener("click", next);
  document.getElementById("prev").addEventListener("click", prev);
  document.getElementById("ov-btn").addEventListener("click", toggleOverview);
  window.addEventListener("hashchange", fromHash);

  /* ---- inline QR (no external service) ---- */
  function renderQR() {
    var host = document.getElementById("qr");
    var urlText = document.getElementById("repo-url-text");
    if (urlText) urlText.textContent = REPO_URL;
    if (!host || typeof qrcode !== "function") return;
    try {
      var qr = qrcode(0, "M");
      qr.addData(REPO_URL);
      qr.make();
      var n = qr.getModuleCount();
      var size = 150, quiet = 4, cells = n + quiet * 2, unit = size / cells;
      var rects = "";
      for (var r = 0; r < n; r++) {
        for (var c = 0; c < n; c++) {
          if (qr.isDark(r, c)) {
            var x = (c + quiet) * unit, y = (r + quiet) * unit;
            rects += '<rect x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + (unit + 0.5).toFixed(2) + '" height="' + (unit + 0.5).toFixed(2) + '"/>';
          }
        }
      }
      host.innerHTML = '<svg viewBox="0 0 ' + size + ' ' + size + '" width="150" height="150" role="img" aria-label="QR code to the repository">' +
        '<rect width="' + size + '" height="' + size + '" fill="#fff"/>' +
        '<g fill="var(--ink)">' + rects + '</g></svg>';
    } catch (err) {
      host.textContent = REPO_URL;
    }
  }

  /* ---- print: show all slides (handled by CSS); ensure hash is page-friendly ---- */

  buildOverview();
  renderQR();
  fromHash();
})();
