/* Order form, "Describe it": a row of idea chips under the description box.
   Tapping a chip adds "• <idea>" as a line in the description; tapping it again takes the
   line out. The chips follow the types ticked in "What are we building?" (all of them when
   none is ticked). Whole projects come first, then features. The row drifts without
   stopping and can be swiped by hand; with Reduce motion it doesn't drift at all.
   Changes go through a normal input event, so app.js updates the count and preview. */
(function () {
  'use strict';
  var form = document.getElementById('order-form');
  var desc = document.getElementById('f-desc');
  var viewport = document.getElementById('ideas-viewport');
  var track = document.getElementById('ideas-track');
  if (!form || !desc || !viewport || !track) return;

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MAX = Number(desc.getAttribute('maxlength')) || 4000;
  var BULLET = '• ';

  // [text, types it fits]; 'any' fits every project. Whole projects first, then features.
  var IDEAS = [
    ['A salon website with online bookings', 'website'],
    ['An employee management tool', 'app website excel'],
    ['A restaurant ordering app', 'app'],
    ['An online clothing store', 'website app'],
    ['A gym membership app', 'app'],
    ['A school or coaching management app', 'app website'],
    ['A doctor appointment app', 'app website'],
    ['A grocery delivery app', 'app'],
    ['A hotel or homestay booking website', 'website'],
    ['A real estate listing website', 'website'],
    ['A travel agency website', 'website'],
    ['A taxi or car booking app', 'app'],
    ['A billing and GST invoice app', 'app excel'],
    ['An inventory management system', 'app website excel'],
    ['A CRM to track customer leads', 'website excel'],
    ['A portfolio website for myself', 'website'],
    ['A wedding or event website', 'website'],
    ['An attendance and payroll sheet', 'excel'],
    ['A startup pitch deck', 'ppt'],
    ['A sales report presentation', 'ppt'],
    ['College seminar slides', 'ppt'],
    ['Online payments (UPI, cards)', 'app website'],
    ['Login with phone OTP', 'app website'],
    ['Admin panel to manage everything', 'app website'],
    ['Push notifications', 'app'],
    ['Order tracking for customers', 'app website'],
    ['Booking & appointments', 'app website'],
    ['Delivery partner app', 'app'],
    ['Works without internet', 'app'],
    ['Hindi / Bengali language option', 'app website'],
    ['Publish on Google Play', 'app'],
    ['Top ranking on Google Play', 'app'],
    ['Enquiry form that sends leads to WhatsApp', 'website'],
    ['WhatsApp chat button', 'website'],
    ['Online store with cart & checkout', 'website'],
    ['Photo gallery', 'website'],
    ['Ready for Google search (SEO)', 'website'],
    ['Google Maps location', 'website'],
    ['Investor pitch deck, about 12 slides', 'ppt'],
    ['Company profile', 'ppt'],
    ['Content is ready in a Google Doc', 'ppt'],
    ['Premium, minimal look', 'ppt'],
    ['Charts from my numbers', 'ppt excel'],
    ['College project slides', 'ppt'],
    ['Daily sales entry sheet', 'excel'],
    ['Monthly totals per shop', 'excel'],
    ['Dashboard with charts', 'excel website'],
    ['Stock tracking with low-stock alert', 'excel app'],
    ['Fees & attendance tracker', 'excel'],
    ['Automate a weekly report', 'excel'],
    ['I already have a logo and brand colours', 'any'],
    ['I have a reference app or site I like', 'any'],
    ['Needed in 2–4 weeks', 'any']
  ];

  var lineOf = function (text) { return BULLET + text; };
  var lines = function () { return desc.value.split('\n'); };
  var has = function (text) { return lines().indexOf(lineOf(text)) !== -1; };

  function setDesc(value) {
    desc.value = value;
    desc.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function toggle(text) {
    if (has(text)) {
      setDesc(lines().filter(function (l) { return l !== lineOf(text); }).join('\n').replace(/\n{3,}/g, '\n\n').trim());
      return;
    }
    var v = desc.value.replace(/\s+$/, '');
    var next = (v ? v + '\n' : '') + lineOf(text);
    if (next.length > MAX) return;
    setDesc(next);
  }

  function chosenTypes() {
    return Array.prototype.slice.call(form.querySelectorAll('input[name="types"]:checked'))
      .map(function (i) { return i.value; })
      .filter(function (t) { return t !== 'other'; });
  }

  // Two copies of the chips side by side, so the drift can loop without a jump.
  // The second copy is hidden from screen readers and the keyboard.
  function render() {
    var types = chosenTypes();
    var list = IDEAS.filter(function (it) {
      if (!types.length) return true;
      var fits = it[1].split(' ');
      return fits.indexOf('any') !== -1 || types.some(function (t) { return fits.indexOf(t) !== -1; });
    });
    track.textContent = '';
    [0, 1].forEach(function (copy) {
      list.forEach(function (it) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'idea';
        b.textContent = it[0];
        b.dataset.text = it[0];
        if (copy) { b.setAttribute('aria-hidden', 'true'); b.tabIndex = -1; }
        track.appendChild(b);
      });
    });
    viewport.scrollLeft = 0;
    mark();
  }

  function mark() {
    Array.prototype.forEach.call(track.children, function (b) {
      var on = has(b.dataset.text);
      b.classList.toggle('on', on);
      if (b.getAttribute('aria-hidden') !== 'true') b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  track.addEventListener('click', function (e) {
    var b = e.target.closest('.idea');
    if (b) toggle(b.dataset.text);
  });
  desc.addEventListener('input', mark);
  form.addEventListener('change', function (e) {
    if (e.target.name === 'types') render();
  });
  // app.js ticks a type for the service cards' "Order …" buttons and for /?order=…
  document.querySelectorAll('[data-order]').forEach(function (btn) {
    btn.addEventListener('click', function () { setTimeout(render, 0); });
  });
  form.addEventListener('reset', function () { setTimeout(render, 0); });

  render();

  if (REDUCED) return;

  // The drift never stops. A swipe or wheel moves the row and the drift carries on from
  // wherever it left it.
  var SPEED = 22; // px per second, the same on 60 Hz and 120 Hz screens
  var pos = 0;
  var last = 0;
  var set = -1; // the scrollLeft the drift last wrote; anything else came from the visitor
  viewport.addEventListener('scroll', function () {
    if (Math.abs(viewport.scrollLeft - set) > 1) pos = viewport.scrollLeft;
  }, { passive: true });

  function tick(now) {
    var dt = last ? Math.min(now - last, 100) / 1000 : 0;
    last = now;
    var half = track.scrollWidth / 2;
    if (half > viewport.clientWidth && !document.hidden) {
      pos += SPEED * dt;
      if (pos >= half) pos -= half;
      viewport.scrollLeft = pos;
      set = viewport.scrollLeft;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
