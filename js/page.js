/* Service and about pages: the year, the nav turning solid on scroll, and sections
   fading in. (The home page does the same in app.js, along with the order form.) */
(function () {
  'use strict';
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  var nav = document.getElementById('nav');
  var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var items = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(function (el) {
    var sibs = Array.prototype.slice.call(el.parentElement.children).filter(function (c) { return c.hasAttribute('data-reveal'); });
    el.style.setProperty('--d', Math.max(0, sibs.indexOf(el)) * 80 + 'ms');
    io.observe(el);
  });
})();
