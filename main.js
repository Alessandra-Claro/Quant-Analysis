/* ==========================================================
   Alessandra Claro // portfolio interactions
   No dependencies. Respects prefers-reduced-motion.
   ========================================================== */

(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- year ---- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* ---- ticker: build stat strip, duplicated for seamless loop ---- */
  var items = [
    { k: "PROJECTS", v: "25+", up: true },
    { k: "STACK", v: "PY / SQL / PANDAS" },
    { k: "WORKLOAD_CUT", v: "-85%", up: true },
    { k: "DEGREE", v: "BSBA IS // <18MO" },
    { k: "CERTS", v: "GOOGLE x3 + LSS", up: true },
    { k: "LANGS", v: "EN / ES / FR" },
    { k: "BASE", v: "FT LAUDERDALE FL" },
    { k: "STATUS", v: "OPEN TO QUANT ROLES", up: true }
  ];
  var track = document.getElementById("tickerTrack");
  if (track) {
    var html = items.map(function (it) {
      return '<span class="ticker__item"><b>' + it.k + '</b> ' +
             '<span class="' + (it.up ? "up" : "") + '">' + it.v + "</span></span>";
    }).join("");
    track.innerHTML = html + html; // duplicate for -50% loop
  }

  /* ---- equity curve: monotone rising path with mild noise ---- */
  var W = 520, H = 360, pad = 14;
  // seeded-ish points: career trajectory, generally up and to the right
  var pts = [0.06, 0.10, 0.09, 0.18, 0.24, 0.22, 0.33, 0.41,
             0.38, 0.50, 0.58, 0.55, 0.67, 0.74, 0.82, 0.96];
  var n = pts.length;
  var coords = pts.map(function (p, i) {
    var x = pad + (i / (n - 1)) * (W - pad * 2);
    var yy = H - pad - p * (H - pad * 2);
    return [x, yy];
  });

  function smoothPath(c) {
    // Catmull-Rom to bezier for a smooth line
    var d = "M" + c[0][0].toFixed(1) + "," + c[0][1].toFixed(1);
    for (var i = 0; i < c.length - 1; i++) {
      var p0 = c[i - 1] || c[i];
      var p1 = c[i];
      var p2 = c[i + 1];
      var p3 = c[i + 2] || p2;
      var cp1x = p1[0] + (p2[0] - p0[0]) / 6;
      var cp1y = p1[1] + (p2[1] - p0[1]) / 6;
      var cp2x = p2[0] - (p3[0] - p1[0]) / 6;
      var cp2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += "C" + cp1x.toFixed(1) + "," + cp1y.toFixed(1) + " " +
                 cp2x.toFixed(1) + "," + cp2y.toFixed(1) + " " +
                 p2[0].toFixed(1) + "," + p2[1].toFixed(1);
    }
    return d;
  }

  var lineD = smoothPath(coords);
  var fillD = lineD + "L" + coords[n - 1][0].toFixed(1) + "," + (H - pad) +
              "L" + coords[0][0].toFixed(1) + "," + (H - pad) + "Z";

  var line = document.getElementById("curveLine");
  var fill = document.getElementById("curveFill");
  var dot = document.getElementById("curveDot");
  if (line) line.setAttribute("d", lineD);
  if (fill) fill.setAttribute("d", fillD);

  var last = coords[n - 1];
  if (dot) { dot.setAttribute("cx", last[0]); dot.setAttribute("cy", last[1]); }

  /* draw-on animation */
  if (line && !reduce) {
    var len = line.getTotalLength();
    line.style.strokeDasharray = len;
    line.style.strokeDashoffset = len;
    if (dot) dot.style.opacity = "0";
    requestAnimationFrame(function () {
      line.style.transition = "stroke-dashoffset 1.6s cubic-bezier(0.4,0,0.2,1)";
      line.style.strokeDashoffset = "0";
    });
    setTimeout(function () { if (dot) { dot.style.transition = "opacity 0.4s"; dot.style.opacity = "1"; } }, 1500);
  }

  /* ---- scroll reveal ---- */
  var targets = document.querySelectorAll(".section");
  if ("IntersectionObserver" in window && !reduce) {
    targets.forEach(function (el) { el.classList.add("reveal"); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---- resume link guard: if resume.pdf missing, hint gracefully ---- */
  var resumeLink = document.querySelector("[data-resume]");
  if (resumeLink) {
    resumeLink.addEventListener("click", function (ev) {
      // let it try to open; if you have not added resume.pdf yet this 404s.
      // replace resume.pdf in the folder root with your real file.
    });
  }
})();
