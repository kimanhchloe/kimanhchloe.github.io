// Simulated jump-diffusion paths on the About page
(function () {
  var canvas = document.getElementById('paths');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var css = getComputedStyle(document.documentElement);
  var C = {
    chalk: css.getPropertyValue('--chalk').trim() || '#ECEAE2',
    dust: css.getPropertyValue('--dust').trim() || '#A3ADA8',
    rule: css.getPropertyValue('--rule').trim() || '#33423E',
    yellow: css.getPropertyValue('--yellow').trim() || '#E9CF73',
    rose: css.getPropertyValue('--rose').trim() || '#E79C8E',
    blue: css.getPropertyValue('--blue').trim() || '#93B9DC'
  };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var N = 16, STEPS = 260, paths = [], hi = 0, shown = STEPS, raf = null;

  function randn() {
    var u = 0, v = 0;
    while (!u) u = Math.random();
    while (!v) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  // Merton jump-diffusion for log-price: drift + Brownian part + compound Poisson jumps
  function simulate() {
    var dt = 1 / STEPS, mu = 0.05, sigma = 0.24, lambda = 2.2, muJ = -0.05, sJ = 0.13;
    var counts = [];
    paths = [];
    for (var p = 0; p < N; p++) {
      var x = 0, pts = [{ v: 0, jump: false }], jumps = 0;
      for (var i = 1; i <= STEPS; i++) {
        x += (mu - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * randn();
        var jumped = false;
        if (Math.random() < lambda * dt) { x += muJ + sJ * randn(); jumped = true; jumps++; }
        pts.push({ v: x, jump: jumped });
      }
      paths.push(pts);
      counts.push(jumps);
    }
    // highlight a typical path that still shows a few jumps: closest to the median end value among paths with 2+ jumps
    var ends = paths.map(function (q) { return q[STEPS].v; }).slice().sort(function (a, b) { return a - b; });
    var median = ends[Math.floor(N / 2)], bestD = Infinity, minJ = Math.max.apply(null, counts) >= 2 ? 2 : 0;
    hi = 0;
    paths.forEach(function (q, k) {
      var d = Math.abs(q[STEPS].v - median);
      if (counts[k] >= minJ && d < bestD) { bestD = d; hi = k; }
    });
  }

  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(upto) {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    var padL = 34, padR = 14, padT = 18, padB = 30;
    var min = Infinity, max = -Infinity;
    paths.forEach(function (pts) { pts.forEach(function (q) { if (q.v < min) min = q.v; if (q.v > max) max = q.v; }); });
    var span = Math.max(max - min, 0.2);
    min -= span * 0.08; max += span * 0.08;
    function X(i) { return padL + (w - padL - padR) * (i / STEPS); }
    function Y(v) { return padT + (h - padT - padB) * (1 - (v - min) / (max - min)); }

    ctx.clearRect(0, 0, w, h);

    // faint grid
    ctx.strokeStyle = C.rule; ctx.lineWidth = 1; ctx.globalAlpha = 0.45;
    ctx.beginPath();
    for (var g = 1; g < 4; g++) { var gx = padL + (w - padL - padR) * g / 4; ctx.moveTo(gx + 0.5, padT); ctx.lineTo(gx + 0.5, h - padB); }
    ctx.stroke();
    ctx.globalAlpha = 1;

    // axes
    ctx.strokeStyle = C.dust; ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.moveTo(padL + 0.5, padT); ctx.lineTo(padL + 0.5, h - padB + 0.5); ctx.lineTo(w - padR, h - padB + 0.5);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = C.dust;
    ctx.font = 'italic 15px "STIX Two Text", Georgia, serif';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('log S', 2, padT + 4);
    ctx.fillText('t', padL + (w - padL - padR) / 2 - 3, h - padB + 22);
    ctx.font = '13px "STIX Two Text", Georgia, serif';
    ctx.fillText('0', padL - 4, h - padB + 20);
    ctx.fillText('T', w - padR - 5, h - padB + 20);

    // starting level
    ctx.setLineDash([3, 5]); ctx.strokeStyle = C.dust; ctx.globalAlpha = 0.35;
    ctx.beginPath(); ctx.moveTo(padL, Y(0)); ctx.lineTo(w - padR, Y(0)); ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 1;

    function path(pts, color, alpha, width) {
      ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = width; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(X(0), Y(pts[0].v));
      for (var i = 1; i <= upto; i++) {
        if (pts[i].jump) { ctx.stroke(); ctx.beginPath(); ctx.moveTo(X(i), Y(pts[i].v)); }
        else ctx.lineTo(X(i), Y(pts[i].v));
      }
      ctx.stroke(); ctx.globalAlpha = 1;
    }
    function jumps(pts, alpha, r) {
      for (var i = 1; i <= upto; i++) {
        if (!pts[i].jump) continue;
        ctx.globalAlpha = alpha * 0.55; ctx.strokeStyle = C.rose; ctx.lineWidth = 1; ctx.setLineDash([2, 3]);
        ctx.beginPath(); ctx.moveTo(X(i), Y(pts[i - 1].v)); ctx.lineTo(X(i), Y(pts[i].v)); ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = alpha; ctx.fillStyle = C.rose;
        ctx.beginPath(); ctx.arc(X(i), Y(pts[i].v), r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    paths.forEach(function (pts, p) { if (p !== hi) path(pts, p % 3 === 0 ? C.blue : C.chalk, 0.26, 1.1); });
    paths.forEach(function (pts, p) { if (p !== hi) jumps(pts, 0.5, 2); });
    path(paths[hi], C.yellow, 1, 2);
    jumps(paths[hi], 1, 3.2);
  }

  function animate() {
    if (raf) cancelAnimationFrame(raf);
    if (reduce) { shown = STEPS; draw(shown); return; }
    var start = null, dur = 2200;
    function frame(ts) {
      if (start === null) start = ts;
      var k = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - k, 3);
      shown = Math.max(1, Math.round(eased * STEPS));
      draw(shown);
      if (k < 1) raf = requestAnimationFrame(frame); else raf = null;
    }
    raf = requestAnimationFrame(frame);
  }

  function start() { size(); simulate(); animate(); }

  document.getElementById('resample').addEventListener('click', function () { simulate(); animate(); });
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { size(); draw(shown); }, 120);
  });

  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(start); } else { start(); }
})();
