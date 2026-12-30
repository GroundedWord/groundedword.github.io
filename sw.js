/* Grounded Word: the service worker that lets the online Bible install as an app.
   Online first: every page and data file comes fresh from the site when there is a signal. A saved copy is used only when the
   network fails or is too slow, so the app still opens and shows what was read before on a weak signal.
   Change VERSION whenever bible/index.html or menu.js changes, so installed copies pick up the new page. */
var VERSION = 'gw-2026-12-30a';
var SHELL = 'shell-' + VERSION;
var DATA = 'data-v1';          // Bible books and word files already read (kept between versions, trimmed to the newest)
var SHELL_FILES = ['/bible/', '/menu.js', '/versepop.js', '/report.js', '/logo.png', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];
var DATA_MAX = 160;

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SHELL).then(function (c) { return c.addAll(SHELL_FILES.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('shell-') === 0 && k !== SHELL; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// the network, but give up after a few seconds on a weak signal and use the saved copy if there is one
function fresh(req, cacheName, wait) {
  return caches.open(cacheName).then(function (c) {
    var saved = c.match(req, { ignoreSearch: req.mode === 'navigate' });
    // ask the site whether the page changed (not the browser's 10-minute copy), so a new version shows on the next visit
    var net = fetch(cacheName === SHELL ? new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : req).then(function (r) {
      if (r && r.ok && r.type === 'basic') { c.put(req, r.clone()); if (cacheName === DATA) trim(c); }
      return r;
    });
    var slow = new Promise(function (ok) { setTimeout(ok, wait); }).then(function () { return saved; });
    return Promise.race([net, slow]).then(function (r) { return r || net; }).catch(function () {
      return saved.then(function (s) { return s || net; });
    });
  });
}

function trim(c) {
  c.keys().then(function (keys) { if (keys.length > DATA_MAX) keys.slice(0, keys.length - DATA_MAX).forEach(function (k) { c.delete(k); }); });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;          // other sites go straight to the network
  if (req.mode === 'navigate') { e.respondWith(fresh(req, SHELL, 4000)); return; }
  if (/^\/(v\/(bsb|bgw|w|f|fes|l|le|int)|strongs\/nt)\//.test(url.pathname)) { e.respondWith(fresh(req, DATA, 6000)); return; }
  if (SHELL_FILES.indexOf(url.pathname) >= 0 || /^\/icons\//.test(url.pathname)) { e.respondWith(fresh(req, SHELL, 4000)); return; }
});
