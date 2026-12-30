/* Grounded Word site menu: the ☰ button at the top left opens a side panel with every page (like the app's side menu). */
(function () {
  var me = document.currentScript, base = (me && me.getAttribute('data-base')) || '';
  var here = location.pathname.replace(/\/index\.html$/, '/');
  var items = [
    ['', 'Home'], ['bible/', 'Read the Bible online'], ['bible/interlinear/', 'Hebrew & Greek interlinear'], ['strongs/', 'Strong’s lookup'], ['features.html', 'Features'], ['learn-greek.html', 'Learn Greek'], ['words.html', 'Word studies'], ['daily.html', 'Word of the day'], ['lexicon-guide.html', 'How the lexicons work'],
    ['espanol.html', 'Grounded Word en español'], ['teachers.html', 'For teachers and churches'], ['faq.html', 'Questions and answers'], ['download.html', 'Download'],
    ['about.html', 'About'], ['privacy.html', 'Privacy'],
    ['https://github.com/GroundedWord/grounded-word-app/discussions', 'Community ↗']
  ];
  var panel = document.createElement('div');
  panel.className = 'drawer';
  panel.setAttribute('aria-hidden', 'true');
  var html = '<div class="drawer-veil"></div><nav class="drawer-panel" aria-label="Site menu">' +
    '<div class="drawer-top"><a class="brand" href="' + (base || './') + '"><img src="' + base + 'logo.png" alt="">Grounded Word</a>' +
    '<button class="drawer-close" aria-label="Close menu">×</button></div><ul>';
  items.forEach(function (it) {
    var href = /^https?:/.test(it[0]) ? it[0] : (base + it[0]) || './';
    var path = /^https?:/.test(it[0]) ? '' : '/' + it[0];
    var on = path && (here === path || (it[0] === '' && here === '/'));
    html += '<li><a href="' + href + '"' + (on ? ' class="on"' : '') + '>' + it[1] + '</a></li>';
  });
  html += '</ul><a class="btn primary drawer-get" href="' + base + 'download.html">Get the app</a></nav>';
  panel.innerHTML = html;
  document.body.appendChild(panel);
  function open() { panel.classList.add('open'); panel.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; }
  function shut() { panel.classList.remove('open'); panel.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; }
  document.querySelectorAll('.menu-btn').forEach(function (b) { b.addEventListener('click', open); });
  panel.querySelector('.drawer-veil').addEventListener('click', shut);
  panel.querySelector('.drawer-close').addEventListener('click', shut);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
})();

/* the pop-up Bible: Scripture references open the chapter over the page, like the app */
(function () {
  if (/\/bible\//.test(location.pathname)) return;
  var me = document.querySelector('script[src$="menu.js"]'), base = (me && me.getAttribute('data-base')) || '';
  var s = document.createElement('script'); s.src = base + 'versepop.js'; s.setAttribute('data-base', base); s.defer = true;
  document.head.appendChild(s);
})();

/* Visit counter: GoatCounter (no cookies, no personal data kept, no tracking across sites; see privacy.html).
   Counts page views, and taps on any link to the app's APK as the event "download-apk". */
(function () {
  var GC = 'groundedword';   // the GoatCounter site code: dashboard at https://groundedword.goatcounter.com
  if (location.hostname !== 'groundedword.com' || navigator.doNotTrack === '1') return;
  document.querySelectorAll('a[href$=".apk"]').forEach(function (a) {
    if (!a.hasAttribute('data-goatcounter-click')) a.setAttribute('data-goatcounter-click', 'download-apk');
  });
  var s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', 'https://' + GC + '.goatcounter.com/count');
  document.head.appendChild(s);
})();
/* Report a problem on the Strong's pages (report.js holds the form) */
(function () {
  var me = document.querySelector('script[src*="menu.js"]'), base = (me && me.getAttribute('data-base')) || '';
  var p = location.pathname, onWord = /\/strong\/[GH]\d+\.html$/.test(p), onLookup = /\/strongs\/(index\.html)?$/.test(p);
  if (!onWord && !onLookup) return;
  function go() {
    var code = onWord ? (p.match(/([GH]\d+)\.html$/) || [])[1] : ((location.search + ' ' + document.title).match(/\b([GH]\d{1,4})\b/i) || [])[1];
    var h = document.querySelector('h1');
    var lang = /^es/i.test(document.documentElement.lang) ? 'es' : 'en';
    var open = function () {
      if (!window.gwReport) return;
      gwReport({ code: code ? code.toUpperCase() : '', word: onWord && h ? h.textContent.trim() : '', ref: onWord ? '' : 'Strong’s lookup', kind: 'strongs', lang: lang, page: location.href });
    };
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'gw-rep'; b.textContent = lang === 'es' ? '⚑ Reportar un problema' : '⚑ Report a problem';
    b.style.cssText = 'display:inline-block;margin:10px 0;border:2px solid currentColor;background:none;color:inherit;border-radius:999px;padding:6px 14px;font:600 14px Roboto,Arial,sans-serif;cursor:pointer;opacity:.85';
    b.onclick = function () {
      if (window.gwReport) return open();
      var s = document.createElement('script'); s.src = base + 'report.js?v=1'; s.onload = open; document.head.appendChild(s);
    };
    var spot = onWord ? (document.querySelector('.meta') || h) : document.querySelector('main');
    if (!spot) return;
    if (onWord) spot.parentNode.insertBefore(b, spot.nextSibling);
    else { var w = document.createElement('div'); w.style.cssText = 'text-align:center;padding:0 16px 16px'; w.appendChild(b); spot.parentNode.insertBefore(w, spot.nextSibling); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
