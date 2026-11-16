/* The limited-time offer bar (every page except the 404): slides up once the hero is out of
   view, hides while the offer itself, the order form, the closing call or the footer is
   on screen, and stays closed for the visit once someone taps ×. */
(function () {
  'use strict';
  var dock = document.getElementById('offer-dock');
  if (!dock || !('IntersectionObserver' in window)) return;

  var KEY = 'vlr_offer_dock_closed';
  try { if (sessionStorage.getItem(KEY) === '1') return; } catch (e) { /* storage blocked */ }

  var hero = document.querySelector('.hero, .sub-hero');
  var stops = Array.prototype.slice.call(document.querySelectorAll('#free, .offer-tag, #order, .final, .footer'));
  var pastHero = false;
  var stopsInView = 0;
  var closed = false;

  function render() {
    var show = pastHero && stopsInView === 0 && !closed;
    if (show) dock.hidden = false;
    dock.classList.toggle('on', show);
  }

  if (hero) {
    new IntersectionObserver(function (entries) {
      pastHero = !entries[0].isIntersecting;
      render();
    }).observe(hero);
  }
  var seen = new Set();
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target);
    });
    stopsInView = seen.size;
    render();
  });
  stops.forEach(function (el) { io.observe(el); });

  dock.querySelector('.dock-close').addEventListener('click', function () {
    closed = true;
    render();
    try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* storage blocked */ }
  });
})();
