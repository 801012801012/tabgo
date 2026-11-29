var D={
ar:{home:"الرئيسية",sdl:"اقرأ الوصف كامل وانزل للأسفل لتحميل النسخة",ver:"النسخة {v}",
t1:"HTAB: ابنِ موقعك وتطبيقك من الموبايل",
l1:"تطبيق أندرويد يتيح لك إنشاء موقع إلكتروني وتطبيق APK من هاتفك مباشرة، بدون كتابة كود وبدون حاجة إلى كمبيوتر.",
h2a:"ما هو HTAB",p2a:"HTAB تطبيق مجاني لنظام أندرويد صُمم لمن يملك هاتفًا فقط. تختار قالبًا جاهزًا، تعدّل المحتوى، ثم تنشر موقعك أو تحوّله إلى تطبيق قابل للتثبيت. التطبيق لا يضيف أي علامة مائية على ما تنشئه.",
h2b:"المميزات",f:["إنشاء موقع: معالج نشر من 4 خطوات مع قوالب جاهزة.","صنع التطبيق: تحويل موقعك إلى ملف APK.","ملعب الأكواد: كتابة HTML وCSS وJavaScript وPython وتجربتها.","معاينة على محاكي هاتف داخل التطبيق.","واجهة بست لغات: العربية والإنجليزية والفارسية والإسبانية والبرتغالية والرومانية.","مجاني بالكامل وبدون علامة مائية."],
h2c:"خيارات النشر",p2c:"يمكن نشر الموقع برابط مؤقت لمدة 24 ساعة، أو على GitHub Pages، أو عبر Cloudflare Worker للحصول على رابط دائم.",
h2d:"النسخة التجريبية",p2d:"هذه نسخة بيتا، أي أنها قد تحتوي على أخطاء. نرحّب بأي ملاحظات.",
dl:"تحميل النسخة",dlh:"تحميل HTAB",dls:"الإصدار {v}، لأندرويد",
cnt:"عدد مرات التحميل: ",
w:"سيبدأ التحميل بعد انتهاء العدّ التنازلي.",wait:"ثانية",go:"تحميل الآن",started:"بدأ التحميل. افتح الملف من التنزيلات لتثبيته.",
h3:"طريقة التثبيت",st:["اضغط تحميل الآن وانتظر انتهاء التنزيل.","افتح الملف من إشعار التنزيل أو من مجلد التنزيلات.","إذا طلب الهاتف ذلك، اسمح بالتثبيت من هذا المصدر (مصادر غير معروفة).","اضغط تثبيت."],
back:"رجوع",lang:"English",c:"© 2026 TAB.GO"},
en:{home:"Home",sdl:"Read the full description and scroll down to download the version",ver:"Version {v}",
t1:"HTAB: build your website and app from your phone",
l1:"An Android app that lets you create a website and an APK app straight from your phone, with no coding and no computer.",
h2a:"What HTAB is",p2a:"HTAB is a free Android app made for people who only have a phone. You pick a ready template, edit the content, then publish your site or turn it into an installable app. It adds no watermark to what you create.",
h2b:"Features",f:["Create a site: a 4-step publish wizard with ready templates.","Make an app: turn your site into an APK file.","Code playground: write and run HTML, CSS, JavaScript and Python.","Preview on a phone emulator inside the app.","Interface in six languages: Arabic, English, Persian, Spanish, Portuguese and Romanian.","Completely free, no watermark."],
h2c:"Publishing options",p2c:"Publish your site with a temporary 24-hour link, on GitHub Pages, or through a Cloudflare Worker for a permanent link.",
h2d:"Beta release",p2d:"This is a beta, so it may contain bugs. Feedback is welcome.",
dl:"Download this version",dlh:"Download HTAB",dls:"Version {v}, for Android",
cnt:"Downloads: ",
w:"The download becomes available when the countdown ends.",wait:"seconds",go:"Download now",started:"Download started. Open the file from your downloads to install.",
h3:"How to install",st:["Press Download now and wait for the download to finish.","Open the file from the download notification or your Downloads folder.","If your phone asks, allow installing from this source (unknown sources).","Tap Install."],
back:"Back",lang:"العربية",c:"© 2026 TAB.GO"}};
var L=localStorage.getItem("lg")||"ar";
function apply(){var d=D[L];document.documentElement.lang=L;document.documentElement.dir=L=="ar"?"rtl":"ltr";
document.querySelectorAll("[data-k]").forEach(function(e){var v=d[e.dataset.k];if(typeof v=="string")e.textContent=v.replace("{v}",VER)});
document.querySelectorAll("[data-l]").forEach(function(e){var a=d[e.dataset.l];e.innerHTML="";a.forEach(function(x){var li=document.createElement("li");li.textContent=x;e.appendChild(li)})});
var b=document.getElementById("lb");if(b)b.textContent=d.lang;}
function tg(){L=L=="ar"?"en":"ar";localStorage.setItem("lg",L);apply()}
var VER="",APK="",LOG="",N=0;
var API="https://api.github.com/repos/801012801012/tabgo/releases/latest";
function loadRel(cb){fetch(API).then(function(r){return r.json()}).then(function(j){
VER=(j.name||j.tag_name||"").replace(/^HTAB\s*/i,"");LOG=(j.body||"").split("\n")[0];
(j.assets||[]).forEach(function(x){N+=x.download_count;if(!APK&&/\.apk$/i.test(x.name))APK=x.browser_download_url});
apply();var l=document.getElementById("lg");if(l)l.textContent=LOG;
var c=document.getElementById("cn");if(c)c.textContent=D[L].cnt+N;if(cb)cb()}).catch(function(){var c=document.getElementById("cn");if(c)c.style.display="none";if(cb)cb()})}
apply();
