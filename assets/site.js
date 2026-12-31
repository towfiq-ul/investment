/* Shared page behaviour: top menu, current-section highlight, reveal on scroll, "On this page" highlight, screenshot lightbox. */
(function () {
  'use strict';
  var bar = document.querySelector('.topbar');
  if (bar) {
    var btn = bar.querySelector('.menu');
    var setOpen = function (o) {
      bar.classList.toggle('open', o);
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      document.body.style.overflow = o ? 'hidden' : '';
    };
    btn.addEventListener('click', function () { setOpen(!bar.classList.contains('open')); });
    bar.querySelectorAll('nav a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && bar.classList.contains('open')) { setOpen(false); btn.focus(); }
    });
    window.matchMedia('(min-width: 1041px)').addEventListener('change', function (m) { if (m.matches) setOpen(false); });
    var onScroll = function () { bar.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  // Menu links to sections on this page, and the "On this page" list, follow the scroll position
  function spyOn(links) {
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    if (!targets.some(Boolean)) return;
    function spy() {
      var y = window.scrollY + 140, cur = -1;
      targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top + window.scrollY <= y) cur = i; });
      links.forEach(function (a, i) { if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }
    window.addEventListener('scroll', spy, { passive: true }); spy();
  }
  if (bar) spyOn([].slice.call(bar.querySelectorAll('nav a[href^="#"]')));
  spyOn([].slice.call(document.querySelectorAll('.toc a[href^="#"]')));

  // Reveal on scroll
  var els = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }

  // Lightbox: any link with class "zoom" opens its image full size
  var lb = document.getElementById('lb');
  if (lb) {
    var img = lb.querySelector('img'), close = lb.querySelector('button'), last = null;
    var shut = function () { lb.classList.remove('open'); lb.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); };
    window.openLightbox = function (src, alt, from) {
      last = from || document.activeElement; img.src = src; img.alt = alt || '';
      lb.hidden = false; lb.classList.add('open'); document.body.style.overflow = 'hidden'; close.focus();
    };
    document.querySelectorAll('a.zoom').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault(); var i = a.querySelector('img'); window.openLightbox(a.getAttribute('href'), i ? i.alt : '', a);
      });
    });
    close.addEventListener('click', shut);
    lb.addEventListener('click', function (e) { if (e.target === lb) shut(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) shut(); });
  }
})();
