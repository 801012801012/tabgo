/* TAB.GO — theme, language, mobile nav, real download counters */
(function () {
  'use strict';

  var THEME_KEY = 'tabgo.theme';
  var LANG_KEY = 'tabgo.lang';
  var COUNTER_NS = 'tabgo-site-v2';
  var COUNTERS = {
    htab: { base: 244, key: 'htab' },
    ht5: { base: 5, key: 'ht5' },
    nobeasy: { base: 398, key: 'nobeasy' }
  };
  var API = 'https://abacus.jasoncameron.dev';

  /* ---------- theme ---------- */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    var btn = document.querySelector('[data-theme-toggle]');
    if (btn) {
      btn.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
      var label = t === 'dark'
        ? { ar: 'الوضع النهاري', en: 'Light mode' }
        : { ar: 'الوضع الليلي', en: 'Dark mode' };
      btn.setAttribute('data-ar-aria', label.ar);
      btn.setAttribute('data-en-aria', label.en);
      btn.setAttribute('aria-label', document.documentElement.lang === 'en' ? label.en : label.ar);
      var icon = btn.querySelector('[data-theme-icon]');
      if (icon) icon.textContent = t === 'dark' ? '☀' : '☾';
    }
  }

  function urlParam(name) {
    try { return new URLSearchParams(window.location.search).get(name); } catch (e) { return null; }
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    var q = urlParam('theme');
    if (q === 'light' || q === 'dark') saved = q;
    var t = saved || (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    applyTheme(t);
  }

  /* ---------- language ---------- */
  function applyLang(lang) {
    var html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'en' ? 'ltr' : 'rtl';
    document.querySelectorAll('[data-ar]').forEach(function (el) {
      var v = el.getAttribute('data-' + lang);
      if (v !== null) el.textContent = v;
    });
    document.querySelectorAll('[data-ar-aria]').forEach(function (el) {
      var v = el.getAttribute('data-' + lang + '-aria');
      if (v !== null) el.setAttribute('aria-label', v);
    });
    document.querySelectorAll('[data-ar-placeholder]').forEach(function (el) {
      var v = el.getAttribute('data-' + lang + '-placeholder');
      if (v !== null) el.setAttribute('placeholder', v);
    });
    var t = document.documentElement.getAttribute('data-title-' + lang);
    if (t) document.title = t;
    var btn = document.querySelector('[data-lang-toggle]');
    if (btn) {
      btn.textContent = lang === 'en' ? 'ع' : 'EN';
      btn.setAttribute('data-ar-aria', 'تغيير اللغة');
      btn.setAttribute('data-en-aria', 'Change language');
      btn.setAttribute('aria-label', lang === 'en' ? 'Change language' : 'تغيير اللغة');
    }
    applyTheme(html.getAttribute('data-theme') || 'dark');
  }

  function initLang() {
    var saved = null;
    try { saved = localStorage.getItem(LANG_KEY); } catch (e) {}
    var q = urlParam('lang');
    if (q === 'en' || q === 'ar') saved = q;
    applyLang(saved === 'en' ? 'en' : 'ar');
  }

  /* ---------- counters ---------- */
  function fmt(n) {
    try { return new Intl.NumberFormat('en-US').format(n); } catch (e) { return String(n); }
  }

  function paint(app, value) {
    var cfg = COUNTERS[app];
    if (!cfg) return;
    var total = cfg.base + (typeof value === 'number' ? value : 0);
    document.querySelectorAll('[data-count="' + app + '"]').forEach(function (el) {
      el.textContent = fmt(total);
    });
  }

  function cached(app) {
    try { var v = localStorage.getItem('tabgo-count-' + app); return v === null ? 0 : (parseInt(v, 10) || 0); } catch (e) { return 0; }
  }
  function store(app, v) {
    try { localStorage.setItem('tabgo-count-' + app, String(v)); } catch (e) {}
  }
  function loadCounts() {
    Object.keys(COUNTERS).forEach(function (app) {
      var cfg = COUNTERS[app];
      var last = cached(app);
      paint(app, last);
      fetch(API + '/get/' + COUNTER_NS + '/' + cfg.key, { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (j && typeof j.value === 'number') { store(app, j.value); paint(app, j.value); }
        })
        .catch(function () {});
    });
  }

  function hit(app) {
    var cfg = COUNTERS[app];
    if (!cfg) return;
    try {
      fetch(API + '/hit/' + COUNTER_NS + '/' + cfg.key, { cache: 'no-store', keepalive: true })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { if (j && typeof j.value === 'number') { store(app, j.value); paint(app, j.value); } })
        .catch(function () {});
    } catch (e) {}
  }

  function initDownloadLinks() {
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest ? ev.target.closest('a[data-dl]') : null;
      if (!a) return;
      var app = a.getAttribute('data-dl');
      if (!app) return;
      hit(app);
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#') return;
      // let the browser follow the link; counting runs in the background
    });
  }

  /* ---------- nav ---------- */
  function initNav() {
    var toggle = document.querySelector('[data-nav-toggle]');
    var nav = document.querySelector('[data-nav]');
    if (toggle && nav) {
      toggle.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
    var y = document.querySelector('[data-year]');
    if (y) y.textContent = String(new Date().getFullYear());
  }

  function boot() {
    initTheme();
    initLang();
    initNav();
    initDownloadLinks();
    loadCounts();

    document.addEventListener('click', function (ev) {
      var t = ev.target.closest ? ev.target.closest('[data-theme-toggle]') : null;
      if (t) {
        var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
        return;
      }
      var l = ev.target.closest ? ev.target.closest('[data-lang-toggle]') : null;
      if (l) {
        var nl = document.documentElement.lang === 'en' ? 'ar' : 'en';
        applyLang(nl);
        try { localStorage.setItem(LANG_KEY, nl); } catch (e) {}
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* ===== UI Moments components (inlined) ===== */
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
    /* numbers render as plain text: the odometer reels mis-measured their line
       height on some layouts and showed the wrong digits (e.g. 842 for 248). */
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
