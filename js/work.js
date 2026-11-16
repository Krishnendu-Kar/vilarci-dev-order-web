/* /work: screenshots on the project cards (from img/work/manifest.json, which
   tools/build-work-images.py writes from assets/<project>/).
   Each <figure data-shots="<project>"> with screenshots gets:
   - phone screens: a fan of up to three phones, the current one in front;
   - website screens: a browser frame;
   - swipe left / right on it, or use ‹ ›, to step through every screenshot
     (an "n / total" counter shows where you are); tapping a side phone brings it to the front.
   Cards without screenshots keep their glyph art. */
(function () {
  'use strict';
  var figures = Array.prototype.slice.call(document.querySelectorAll('figure[data-shots]'));
  if (!figures.length || !window.fetch) return;

  var SWIPE = 40; // px of sideways movement that counts as a swipe

  function el(tag, cls, attrs) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }
  var mod = function (n, m) { return ((n % m) + m) % m; };

  function mount(fig, data) {
    var list = data.images;
    var wide = data.shape === 'wide';
    var name = (fig.closest('.work-card').querySelector('h3') || {}).textContent || 'Screenshot';
    var i = 0;

    fig.removeAttribute('data-glyph-hover');
    fig.className = 'shot ' + (wide ? 'shot-browser' : 'shot-phones');
    fig.textContent = '';

    var stage = el('div', 'shot-stage');
    fig.appendChild(stage);
    // One frame per screenshot. Changing photos only changes each frame's role (front, left,
    // right, or out of sight on either side), and CSS animates the move: the swipe effect.
    var slots = list.map(function (s) {
      var wrap = el('span', wide ? 'browser' : 'phone');
      if (wide) wrap.appendChild(el('span', 'browser-bar', { 'aria-hidden': 'true' }));
      wrap.appendChild(el('img', '', { src: s.sm, loading: 'lazy', width: s.w, height: s.h, alt: '', draggable: 'false' }));
      stage.appendChild(wrap);
      return wrap;
    });

    var nav = el('div', 'shot-nav');
    var prev = el('button', 'shot-btn', { type: 'button', 'aria-label': 'Previous screenshot' });
    prev.textContent = '‹';
    var counter = el('span', 'shot-count', { 'aria-live': 'polite' });
    var next = el('button', 'shot-btn', { type: 'button', 'aria-label': 'Next screenshot' });
    next.textContent = '›';
    nav.appendChild(prev); nav.appendChild(counter); nav.appendChild(next);
    if (list.length > 1) fig.appendChild(nav);

    var L = list.length;
    // Signed distance from the current screenshot, the short way round: -1 is just before it.
    function offset(n) {
      var d = mod(n - i, L);
      return d > L / 2 ? d - L : d;
    }
    function role(d) {
      if (d === 0) return 'front';
      if (wide) return d < 0 ? 'far-left' : 'far-right';      // a browser shows one page at a time
      if (d === -1) return 'left';
      if (d === 1) return 'right';
      return d < 0 ? 'far-left' : 'far-right';
    }
    function go(to) {
      i = mod(to, L);
      slots.forEach(function (slot, n) {
        var r = role(offset(n));
        slot.className = (wide ? 'browser' : 'phone') + ' is-' + r;
        slot.querySelector('img').alt = r === 'front' ? name + ': ' + list[n].label : '';
      });
      counter.textContent = (i + 1) + ' / ' + L;
    }
    prev.addEventListener('click', function () { go(i - 1); });
    next.addEventListener('click', function () { go(i + 1); });

    // Swipe on the screenshots. Vertical moves still scroll the page (touch-action: pan-y).
    // While a finger or mouse drags sideways, the fan follows it a little.
    var sx = null, sy = null, swiped = false;
    function release() {
      sx = sy = null;
      stage.classList.remove('dragging');
      stage.style.transform = '';
    }
    stage.addEventListener('pointerdown', function (e) {
      sx = e.clientX; sy = e.clientY; swiped = false;
    });
    stage.addEventListener('pointermove', function (e) {
      if (sx === null || L < 2) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - sy)) return;
      stage.classList.add('dragging');
      stage.style.transform = 'translateX(' + Math.max(-60, Math.min(60, dx * 0.35)) + 'px)';
    });
    stage.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      release();
      if (L > 1 && Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy)) {
        swiped = true;
        go(i + (dx < 0 ? 1 : -1));
      }
    });
    stage.addEventListener('pointercancel', release);
    stage.addEventListener('pointerleave', function () { if (sx !== null) release(); });
    // A tap on a side phone brings it to the front (not after a swipe).
    stage.addEventListener('click', function (e) {
      if (swiped) { swiped = false; return; }
      var slot = e.target.closest('.is-left, .is-right');
      if (slot) go(i + (slot.classList.contains('is-left') ? -1 : 1));
    });
    // Arrow keys when the card's buttons have focus.
    nav.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
    });

    go(0);
  }

  fetch('/img/work/manifest.json', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : {}; })
    .then(function (manifest) {
      figures.forEach(function (fig) {
        var data = manifest[fig.getAttribute('data-shots')];
        if (data && data.images && data.images.length) mount(fig, data);
      });
    })
    .catch(function () { /* no manifest: the glyph art stays */ });
})();
