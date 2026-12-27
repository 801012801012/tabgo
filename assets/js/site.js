/* TAB.GO — theme, language, mobile nav, real download counters */
(function () {
  'use strict';

  var THEME_KEY = 'tabgo.theme';
  var LANG_KEY = 'tabgo.lang';
  var COUNTER_NS = 'tabgo-site-v2';
  var COUNTERS = {
    htab: { base: 261, key: 'htab' },
    ht5: { base: 200, key: 'ht5' },
    nobeasy: { base: 200, key: 'nobeasy' }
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

  function loadCounts() {
    Object.keys(COUNTERS).forEach(function (app) {
      var cfg = COUNTERS[app];
      paint(app, 0);
      fetch(API + '/get/' + COUNTER_NS + '/' + cfg.key, { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (j && typeof j.value === 'number') paint(app, j.value);
          else paint(app, 0);
        })
        .catch(function () { paint(app, 0); });
    });
  }

  function hit(app) {
    var cfg = COUNTERS[app];
    if (!cfg) return;
    try {
      fetch(API + '/hit/' + COUNTER_NS + '/' + cfg.key, { cache: 'no-store', keepalive: true })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { if (j && typeof j.value === 'number') paint(app, j.value); })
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
