/* The WhatsApp button (every page): drag it anywhere, and on release it snaps to the
   nearest side of the screen (left, right, top or bottom), clear of the nav bar. A tap
   still opens WhatsApp; only a real drag moves it. The spot is remembered across pages
   (as a share of the screen, so it survives a rotate or resize). */
(function () {
  'use strict';
  var btn = document.querySelector('.wa-float');
  if (!btn || !window.PointerEvent) return;

  var KEY = 'vlr_wa_spot';
  var GAP = 14;        // space kept from the screen edge
  var NAV = 76;        // the fixed nav bar's height, plus a little
  var DRAG = 6;        // px of movement before a press counts as a drag
  var size = function () { return btn.getBoundingClientRect(); };

  function clamp(x, y) {
    var r = size();
    var maxX = window.innerWidth - r.width - GAP;
    var maxY = window.innerHeight - r.height - GAP;
    return { x: Math.min(Math.max(x, GAP), maxX), y: Math.min(Math.max(y, NAV), maxY) };
  }

  function place(x, y, animate) {
    var p = clamp(x, y);
    btn.classList.toggle('wa-snap', !!animate);
    btn.style.left = p.x + 'px';
    btn.style.top = p.y + 'px';
    btn.style.right = 'auto';
    btn.style.bottom = 'auto';
    return p;
  }

  // Snap to whichever side is closest.
  function snap(x, y) {
    var r = size();
    var W = window.innerWidth, H = window.innerHeight;
    var d = { left: x - GAP, right: W - (x + r.width) - GAP, top: y - NAV, bottom: H - (y + r.height) - GAP };
    var side = Object.keys(d).reduce(function (a, b) { return d[a] <= d[b] ? a : b; });
    if (side === 'left') x = GAP;
    if (side === 'right') x = W - r.width - GAP;
    if (side === 'top') y = NAV;
    if (side === 'bottom') y = H - r.height - GAP;
    return place(x, y, true);
  }

  function save(p) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ x: p.x / window.innerWidth, y: p.y / window.innerHeight }));
    } catch (e) { /* storage blocked: it just won't be remembered */ }
  }

  function restore() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && isFinite(s.x) && isFinite(s.y)) {
        snap(s.x * window.innerWidth, s.y * window.innerHeight);
        btn.classList.remove('wa-snap');
      }
    } catch (e) { /* nothing saved, or storage blocked: keep the default spot */ }
  }

  var start = null;   // { px, py, x, y } at pointerdown
  var dragged = false;

  btn.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    var r = size();
    start = { px: e.clientX, py: e.clientY, x: r.left, y: r.top };
    dragged = false;
    btn.setPointerCapture(e.pointerId);
  });

  btn.addEventListener('pointermove', function (e) {
    if (!start) return;
    var dx = e.clientX - start.px, dy = e.clientY - start.py;
    if (!dragged && Math.abs(dx) + Math.abs(dy) < DRAG) return;
    dragged = true;
    btn.classList.add('wa-dragging');
    place(start.x + dx, start.y + dy, false);
  });

  function end() {
    if (!start) return;
    start = null;
    btn.classList.remove('wa-dragging');
    if (dragged) {
      var r = size();
      save(snap(r.left, r.top));
    }
  }
  btn.addEventListener('pointerup', end);
  btn.addEventListener('pointercancel', end);

  // A drag shouldn't also open WhatsApp.
  btn.addEventListener('click', function (e) {
    if (dragged) { e.preventDefault(); dragged = false; }
  });

  window.addEventListener('resize', function () {
    if (!btn.style.left) return;
    var r = size();
    save(snap(r.left, r.top));
  });

  restore();
})();
