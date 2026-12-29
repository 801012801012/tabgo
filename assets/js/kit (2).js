/* TAB.GO — UI Moments components wired to the existing markup.
   site.js still owns theme, language, counters and download tracking; this file
   only adds the library's motion: Ink Switch, Odometer, Download Ring, Magnet
   Grid, drawer, reveal and toast. Components adapted from UI Moments (MIT). */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var motion = function () { return !reduced.matches; };
  var lang = function () { return root.lang === 'en' ? 'en' : 'ar'; };
  var isDark = function () { return root.getAttribute('data-theme') === 'dark'; };

  /* ---------------- theme: Ink Switch ---------------- */
  function initInkSwitch() {
    var ink = document.querySelector('.theme-ink');
    if (!ink) return;
    var fill = ink.querySelector('.ink-fill');
    var knob = ink.querySelector('.ink-knob');
    var splash = Array.prototype.slice.call(ink.querySelectorAll('.ink-splash i'));
    var motions = [];

    function sync() {
      ink.setAttribute('aria-checked', isDark() ? 'true' : 'false');
    }
    sync();
    new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    ink.addEventListener('click', function () {
      // site.js flips data-theme on the same click; animate the way the ink fills.
      var on = !isDark();
      motions.forEach(function (m) { m.cancel(); });
      motions = [];
      if (!motion()) return;
      motions.push(knob.animate([
        { scale: '1 1' },
        { scale: '1.28 .84', offset: .32 },
        { scale: '.94 1.06', offset: .68 },
        { scale: '1 1' }
      ], { duration: 520, easing: 'cubic-bezier(.3,.7,.4,1)' }));
      if (on) {
        motions.push(fill.animate([
          { clipPath: 'circle(0px at 17px 50%)' },
          { clipPath: 'circle(12px at 17px 50%)', offset: .18 },
          { clipPath: 'circle(70px at 17px 50%)' }
        ], { duration: 620, easing: 'cubic-bezier(.2,.75,.25,1)' }));
        splash.forEach(function (drop, index) {
          var angle = (-60 + index * 60) * Math.PI / 180;
          var x = Math.cos(angle) * (16 + index * 3), y = Math.sin(angle) * 10;
          motions.push(drop.animate([
            { opacity: 1, transform: 'translate(0,0) scale(1)' },
            { opacity: 1, transform: 'translate(' + x + 'px,' + y + 'px) scale(.9)', offset: .55 },
            { opacity: 0, transform: 'translate(' + (x * 1.3) + 'px,' + (y * 1.3) + 'px) scale(0)' }
          ], { duration: 440, delay: 30 + index * 30, easing: 'cubic-bezier(.2,.8,.3,1)' }));
        });
      } else {
        motions.push(fill.animate([
          { clipPath: 'circle(70px at 45px 50%)' },
          { clipPath: 'circle(14px at 45px 50%)', offset: .7 },
          { clipPath: 'circle(0px at 45px 50%)' }
        ], { duration: 440, easing: 'cubic-bezier(.5,0,.3,1)' }));
      }
    });
  }

  /* ---------------- counters: Odometer ---------------- */
  function reel() {
    var r = document.createElement('span');
    r.className = 'reel';
    r.setAttribute('aria-hidden', 'true');
    var strip = document.createElement('span');
    strip.className = 'strip';
    for (var i = 0; i < 10; i++) {
      var cell = document.createElement('span');
      cell.textContent = String(i);
      strip.appendChild(cell);
    }
    r.appendChild(strip);
    return r;
  }

  function makeOdometer(span) {
    var host = document.createElement('span');
    host.className = 'odometer';
    host.setAttribute('aria-hidden', 'true');
    var reels = document.createElement('span');
    reels.className = 'reels';
    host.appendChild(reels);
    span.parentNode.insertBefore(host, span.nextSibling);
    span.classList.add('sr-only');

    var current = null;
    function render(value) {
      var digits = String(value).split('');
      while (reels.children.length < digits.length) reels.appendChild(reel());
      while (reels.children.length > digits.length) reels.removeChild(reels.lastChild);
      var columns = Array.prototype.slice.call(reels.children);
      columns.forEach(function (column, index) {
        var strip = column.firstChild;
        var line = column.offsetHeight || 20;
        var target = Number(digits[index]);
        var from = current ? Number(current[index] || 0) : 0;
        strip.style.transform = 'translateY(' + (-from * line) + 'px)';
        // force the starting frame before rolling to the new digit
        void strip.offsetHeight;
        strip.style.transform = 'translateY(' + (-target * line) + 'px)';
      });
      current = digits;
    }

    function read() {
      var text = (span.textContent || '').replace(/[^\d]/g, '');
      if (!text) return;
      render(Number(text));
    }

    new MutationObserver(read).observe(span, { childList: true, characterData: true, subtree: true });
    window.addEventListener('resize', function () {
      if (current) render(Number(current.join('')));
    }, { passive: true });
    read();
  }

  function initCounters() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-count]'), makeOdometer);
  }

  /* ---------------- download buttons: Download Ring ---------------- */
  var toastTimer;
  function toast(message) {
    var box = document.querySelector('.toast');
    if (!box) {
      box = document.createElement('div');
      box.className = 'toast';
      box.setAttribute('role', 'status');
      box.setAttribute('aria-live', 'polite');
      box.innerHTML = '<svg class="tick" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8"/></svg><span></span>';
      document.body.appendChild(box);
    }
    box.lastChild.textContent = message;
    box.setAttribute('data-show', '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.removeAttribute('data-show'); }, 2600);
  }

  function initDownloadButtons() {
    Array.prototype.forEach.call(document.querySelectorAll('a[data-dl]'), function (link) {
      if (link.dataset.ringReady) return;
      link.dataset.ringReady = '1';
      link.classList.add('dl');
      link.dataset.state = 'idle';

      var label = document.createElement('span');
      label.className = 'dl-label';
      while (link.firstChild) label.appendChild(link.firstChild);
      link.appendChild(label);

      var ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      ring.setAttribute('class', 'dl-ring');
      ring.setAttribute('viewBox', '0 0 32 32');
      ring.setAttribute('aria-hidden', 'true');
      ring.innerHTML = '<circle class="track" cx="16" cy="16" r="13"/><circle class="bar" cx="16" cy="16" r="13"/>';
      link.appendChild(ring);

      var check = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      check.setAttribute('class', 'dl-check');
      check.setAttribute('viewBox', '0 0 20 20');
      check.setAttribute('aria-hidden', 'true');
      check.innerHTML = '<path d="M4.5 10.5l3.5 3.5 7.5-8"/>';
      link.appendChild(check);

      var bar = ring.querySelector('.bar');
      var length = 81.7;
      bar.style.strokeDashoffset = length;

      link.addEventListener('click', function () {
        if (link.dataset.state !== 'idle') return;
        link.dataset.state = 'loading';
        var progress = 0;
        (function tick() {
          progress = Math.min(1, progress + (progress > .8 ? .03 : .07));
          bar.style.strokeDashoffset = length * (1 - progress);
          if (progress < 1) { requestAnimationFrame(tick); return; }
          link.dataset.state = 'done';
          toast(lang() === 'en' ? 'Download started' : 'بدأ التحميل');
          setTimeout(function () { link.dataset.state = 'idle'; bar.style.strokeDashoffset = length; }, 1600);
        })();
      });
    });
  }

  /* ---------------- mobile nav: drawer ---------------- */
  function initDrawer() {
    var nav = document.querySelector('[data-nav]');
    var toggle = document.querySelector('[data-nav-toggle]');
    if (!nav) return;

    function sync() {
      var open = nav.classList.contains('open');
      document.body.classList.toggle('nav-open', open);
      if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    new MutationObserver(sync).observe(nav, { attributes: true, attributeFilter: ['class'] });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) nav.classList.remove('open');
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('open')) nav.classList.remove('open');
    });
    document.addEventListener('click', function (event) {
      if (!nav.classList.contains('open')) return;
      if (nav.contains(event.target) || (toggle && toggle.contains(event.target))) return;
      nav.classList.remove('open');
    });
    sync();
  }

  /* ---------------- hero: Magnet Grid ---------------- */
  function initMagnet() {
    var pad = document.querySelector('.hero-magnet');
    if (!pad) return;
    var cols = 16, rows = 7;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var dot = document.createElement('i');
        dot.style.left = ((c + .5) / cols * 100) + '%';
        dot.style.top = ((r + .5) / rows * 100) + '%';
        pad.appendChild(dot);
      }
    }
    var dots = Array.prototype.slice.call(pad.children);
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!fine.matches || !motion()) return;

    var frame = 0, point = null;
    function attract(x, y) {
      dots.forEach(function (dot) {
        var cx = dot.offsetLeft + 2, cy = dot.offsetTop + 2;
        var dx = x - cx, dy = y - cy;
        var distance = Math.hypot(dx, dy);
        var pull = Math.max(0, 1 - distance / 120);
        dot.style.setProperty('--x', (dx / (distance || 1)) * pull * 14 + 'px');
        dot.style.setProperty('--y', (dy / (distance || 1)) * pull * 14 + 'px');
        dot.style.setProperty('--p', pull.toFixed(3));
      });
    }
    function release() {
      dots.forEach(function (dot) {
        dot.style.setProperty('--x', '0px');
        dot.style.setProperty('--y', '0px');
        dot.style.setProperty('--p', 0);
      });
    }
    pad.addEventListener('pointermove', function (event) {
      point = event;
      if (frame) return;
      frame = requestAnimationFrame(function () {
        frame = 0;
        var box = pad.getBoundingClientRect();
        attract(point.clientX - box.left, point.clientY - box.top);
      });
    }, { passive: true });
    pad.addEventListener('pointerleave', release);
  }

  /* ---------------- reveal on scroll ---------------- */
  function initReveal() {
    var targets = document.querySelectorAll('.app-card, .feature, .release, .stat, .dl-panel, .checks, .section-head, .app-hero-inner');
    if (!('IntersectionObserver' in window) || !motion()) {
      Array.prototype.forEach.call(targets, function (el) { el.setAttribute('data-in', ''); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.setAttribute('data-in', '');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .12 });
    Array.prototype.forEach.call(targets, function (el, index) {
      el.classList.add('reveal');
      el.style.transitionDelay = Math.min(index % 6, 5) * 45 + 'ms';
      io.observe(el);
    });
  }

  function boot() {
    initInkSwitch();
    initCounters();
    initDownloadButtons();
    initDrawer();
    initMagnet();
    initReveal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
