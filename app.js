/* TAB.GO site: version, release note and the real download counter come straight from GitHub Releases */
var VER = "", APK = "", NOTE = "", N = 0;
/* عداد التحميلات: أساس 200 + كل تحميل حقيقي، تراكمي على التطبيق كله ومبيتصفرش مع أي إصدار */
var BASE = 200;
var API = "https://api.github.com/repos/801012801012/tabgo/releases?per_page=100";

function setText(sel, val) {
  document.querySelectorAll(sel).forEach(function (e) { e.textContent = val; });
}
function arNum(n) {
  try { return Number(n).toLocaleString("en-US"); } catch (e) { return String(n); }
}
function hideCounter() {
  document.querySelectorAll("[data-count-wrap]").forEach(function (e) { e.style.display = "none"; });
}
function loadRel(cb) {
  fetch(API).then(function (r) { return r.json(); }).then(function (list) {
    if (!Array.isArray(list)) list = [];
    var live = list.filter(function (x) { return x && !x.draft && !x.prerelease; });
    var cur = live[0] || {};
    VER = (cur.name || cur.tag_name || "").replace(/^HTAB\s*/i, "").trim();
    NOTE = (cur.body || "").split("\n")[0].replace(/^[-*#\s]+/, "").trim();
    var total = 0;
    live.forEach(function (rel) {
      (rel.assets || []).forEach(function (x) {
        total += x.download_count || 0;
        if (!APK && rel === cur && /\.apk$/i.test(x.name)) APK = x.browser_download_url;
      });
    });
    if (VER) { setText("[data-ver]", VER);  /* الرقم مكتوب في الصفحة؛ ده تحديث أمان بس ومش بيفضي حاجة */
      var t = document.querySelector("title[data-ver-title]");
      if (t) document.title = t.getAttribute("data-ver-title").replace("{ver}", VER); }
    if (NOTE) setText("[data-note]", NOTE);
    setText("[data-count]", arNum(BASE + total));
    if (cb) cb();
  }).catch(function () { hideCounter(); if (cb) cb(); });
}
if (!window.__tgLoaded) { window.__tgLoaded = 1; loadRel(); }
