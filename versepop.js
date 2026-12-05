/* Grounded Word pop-up Bible for the website, like the app's: tap any Scripture reference and the chapter opens over the page
   at that verse (BSB), with the verse marked. References written as plain text in a page are linked automatically. */
(function () {
  if (/\/bible\//.test(location.pathname)) return;                     // the Bible page has its own reader
  var me = document.currentScript, base = (me && me.getAttribute('data-base')) || '';
  var BOOKS = ['Genesis','Exodus','Leviticus','Numbers','Deuteronomy','Joshua','Judges','Ruth','1 Samuel','2 Samuel','1 Kings','2 Kings','1 Chronicles','2 Chronicles','Ezra','Nehemiah','Esther','Job','Psalms','Proverbs','Ecclesiastes','Song of Solomon','Isaiah','Jeremiah','Lamentations','Ezekiel','Daniel','Hosea','Joel','Amos','Obadiah','Jonah','Micah','Nahum','Habakkuk','Zephaniah','Haggai','Zechariah','Malachi','Matthew','Mark','Luke','John','Acts','Romans','1 Corinthians','2 Corinthians','Galatians','Ephesians','Philippians','Colossians','1 Thessalonians','2 Thessalonians','1 Timothy','2 Timothy','Titus','Philemon','Hebrews','James','1 Peter','2 Peter','1 John','2 John','3 John','Jude','Revelation'];
  var ALIAS = { 'Psalm': 'Psalms', 'Song of Songs': 'Song of Solomon' };
  function bookNo(name) { name = ALIAS[name] || name; return BOOKS.indexOf(name) + 1; }

  /* ---------- styles ---------- */
  var css = '' +
    '.vp-veil{position:fixed;inset:0;background:rgba(2,26,51,.45);z-index:900;opacity:0;transition:opacity .18s}' +
    '.vp-veil.on{opacity:1}' +
    '.vp{position:fixed;z-index:901;left:0;right:0;bottom:0;height:72vh;max-height:72vh;background:#F3F7FC;color:#1B2430;border-radius:18px 18px 0 0;' +
      'box-shadow:0 -8px 30px rgba(0,0,0,.25);display:flex;flex-direction:column;transform:translateY(100%);transition:transform .22s ease;' +
      'font-family:Roboto,-apple-system,"Segoe UI",Helvetica,Arial,sans-serif;padding-bottom:env(safe-area-inset-bottom)}' +
    '.vp.on{transform:none}' +
    '@media (min-width:760px){.vp{left:50%;right:auto;bottom:auto;top:50%;width:600px;height:auto;max-height:78vh;border-radius:16px;transform:translate(-50%,-46%);opacity:0;transition:opacity .18s,transform .18s}' +
      '.vp.on{transform:translate(-50%,-50%);opacity:1}}' +
    '.vp-bar{display:flex;align-items:center;gap:6px;padding:10px 10px 10px 16px;background:linear-gradient(180deg,#1B4F94,#123A70);color:#fff;border-radius:inherit;border-bottom-left-radius:0;border-bottom-right-radius:0}' +
    '.vp-grip{position:absolute;left:50%;top:5px;width:40px;height:4px;margin-left:-20px;border-radius:2px;background:rgba(255,255,255,.45)}' +
    '@media (min-width:760px){.vp-grip{display:none}}' +
    '.vp-ttl{flex:1;font:700 18px/1.2 Roboto,Arial,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.vp-ttl small{font-weight:500;font-size:13px;color:#A9CCF2;margin-left:6px}' +
    '.vp-b{border:0;background:rgba(255,255,255,.14);color:#fff;width:36px;height:36px;border-radius:50%;font:700 18px Arial,sans-serif;cursor:pointer}' +
    '.vp-b:disabled{opacity:.35;cursor:default}' +
    '.vp-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 18px 8px;font:19px/1.6 Georgia,"Times New Roman",serif}' +
    '.vp-v{margin:0 0 6px;padding:3px 6px;border-radius:6px}' +
    '.vp-v.hit{background:#FFF3C4}' +
    '.vp-n{color:#A8832F;font:700 13px Roboto,Arial,sans-serif;margin-right:5px;vertical-align:2px}' +
    '.vp-load{color:#5F6B7A;font:15px Roboto,Arial,sans-serif;padding:20px 0}' +
    '.vp-foot{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 14px;border-top:1px solid #D3DEEC;background:#fff}' +
    '.vp-foot a{font:700 14px Roboto,Arial,sans-serif;text-decoration:none;border-radius:999px;padding:8px 14px;border:1.5px solid #D3DEEC;color:#12325F}' +
    '.vp-foot a.pri{background:#9DCA59;border-color:#9DCA59;color:#042C53}' +
    '.vp-foot span{flex:1;min-width:120px;color:#5F6B7A;font:12px Roboto,Arial,sans-serif;text-align:right}' +
    'a.vp-ref{color:#185FA5;text-decoration:underline;text-decoration-color:rgba(24,95,165,.35);text-underline-offset:2px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- link plain-text references in the page ---------- */
  var names = BOOKS.concat(Object.keys(ALIAS)).sort(function (a, b) { return b.length - a.length; })
    .map(function (n) { return n.replace(/ /g, '\\s'); }).join('|');
  var RX = new RegExp('\\b(' + names + ')\\s(\\d{1,3}):(\\d{1,3})(?:[–-](\\d{1,3}))?((?:;\\s?\\d{1,3}:\\d{1,3}(?:[–-]\\d{1,3})?)*)', 'g');
  function href(b, c, v) { return base + 'bible/#' + BOOKS[b - 1].replace(/ /g, '+') + '.' + c + '.' + v; }
  function linkText(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        for (var p = n.parentNode; p && p !== root; p = p.parentNode) {
          if (/^(A|SCRIPT|STYLE|H1|H2|H3|BUTTON|TEXTAREA|INPUT|SUMMARY|NAV|HEADER)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT;
        }
        RX.lastIndex = 0;
        return RX.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var list = []; while (walker.nextNode()) list.push(walker.currentNode);
    list.forEach(function (n) {
      var s = n.nodeValue, frag = document.createDocumentFragment(), last = 0, m;
      RX.lastIndex = 0;
      while ((m = RX.exec(s))) {
        var b = bookNo(m[1].replace(/\s/g, ' '));
        if (!b) continue;
        frag.appendChild(document.createTextNode(s.slice(last, m.index)));
        var main = m[1] + ' ' + m[2] + ':' + m[3] + (m[4] ? '–' + m[4] : '');
        frag.appendChild(mk(main, b, m[2], m[3], m[4]));
        var rest = m[5] || '', rx2 = /(;\s?)(\d{1,3}):(\d{1,3})(?:[–-](\d{1,3}))?/g, k;
        while ((k = rx2.exec(rest))) {
          frag.appendChild(document.createTextNode(k[1]));
          frag.appendChild(mk(k[2] + ':' + k[3] + (k[4] ? '–' + k[4] : ''), b, k[2], k[3], k[4]));
        }
        last = m.index + m[0].length;
      }
      if (!last) return;
      frag.appendChild(document.createTextNode(s.slice(last)));
      n.parentNode.replaceChild(frag, n);
    });
  }
  function mk(text, b, c, v, v2) {
    var a = document.createElement('a');
    a.className = 'vp-ref'; a.textContent = text; a.href = href(b, c, v);
    if (v2) a.setAttribute('data-to', v2);
    return a;
  }

  /* ---------- the pop-up ---------- */
  var cache = {}, veil, box, cur = null;
  function load(b) {
    if (cache[b]) return Promise.resolve(cache[b]);
    return fetch(base + 'v/bsb/' + b + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) { cache[b] = d; return d; });
  }
  function esc(s) { return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function build() {
    veil = document.createElement('div'); veil.className = 'vp-veil';
    box = document.createElement('div'); box.className = 'vp'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<div class="vp-bar"><span class="vp-grip"></span><button class="vp-b" data-go="-1" aria-label="Previous chapter">‹</button>' +
      '<div class="vp-ttl"></div><button class="vp-b" data-go="1" aria-label="Next chapter">›</button><button class="vp-b vp-x" aria-label="Close">✕</button></div>' +
      '<div class="vp-body"></div><div class="vp-foot"><a class="pri vp-open" href="#">Open in the Bible</a>' +
      '<a href="' + base + 'download.html">Get the app</a><span>Berean Standard Bible</span></div>';
    veil.addEventListener('click', close);
    box.querySelector('.vp-x').addEventListener('click', close);
    box.querySelectorAll('[data-go]').forEach(function (bt) {
      bt.addEventListener('click', function () { if (cur) show(cur.b, cur.c + (+bt.getAttribute('data-go')), 0, 0); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('on')) close(); });
    // drag the sheet down to close it (phone)
    var y0 = null;
    box.querySelector('.vp-bar').addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
    box.querySelector('.vp-bar').addEventListener('touchend', function (e) {
      if (y0 != null && e.changedTouches[0].clientY - y0 > 60) close(); y0 = null;
    });
    document.body.appendChild(veil); document.body.appendChild(box);
  }
  function show(b, c, v, v2) {
    if (!box) build();
    var body = box.querySelector('.vp-body');
    cur = { b: b, c: c };
    box.querySelector('.vp-ttl').innerHTML = esc(BOOKS[b - 1] + ' ' + c) + (v ? '<small>' + esc(BOOKS[b - 1] + ' ' + c + ':' + v + (v2 ? '–' + v2 : '')) + '</small>' : '');
    box.querySelector('.vp-open').href = href(b, c, v || 1);
    body.innerHTML = '<div class="vp-load">Loading…</div>';
    if (!box.classList.contains('on')) {
      veil.style.display = 'block'; box.style.display = 'flex';
      requestAnimationFrame(function () { veil.classList.add('on'); box.classList.add('on'); });
      document.documentElement.style.overflow = 'hidden';
    }
    load(b).then(function (d) {
      var ch = d[String(c)];
      box.querySelector('[data-go="-1"]').disabled = !d[String(c - 1)];
      box.querySelector('[data-go="1"]').disabled = !d[String(c + 1)];
      if (!ch) { body.innerHTML = '<div class="vp-load">This chapter could not be found.</div>'; return; }
      var hi = v ? [+v, +(v2 || v)] : [0, -1], html = '';
      Object.keys(ch).map(Number).sort(function (a, z) { return a - z; }).forEach(function (n) {
        var t = esc(String(ch[n]).replace(/\{\d+\}/g, '').replace(/\s+([,.;:?!’”])/g, '$1'));
        html += '<p class="vp-v' + (n >= hi[0] && n <= hi[1] ? ' hit' : '') + '" id="vp' + n + '"><span class="vp-n">' + n + '</span>' + t + '</p>';
      });
      body.innerHTML = html;
      body.scrollTop = 0;
      if (v) { var el = body.querySelector('#vp' + v); if (el) body.scrollTop = Math.max(0, el.offsetTop - body.offsetTop - 10); }
    }).catch(function () { body.innerHTML = '<div class="vp-load">Could not load the passage. Check your connection.</div>'; });
  }
  function close() {
    if (!box) return;
    veil.classList.remove('on'); box.classList.remove('on');
    document.documentElement.style.overflow = '';
    setTimeout(function () { if (!box.classList.contains('on')) { veil.style.display = 'none'; box.style.display = 'none'; } }, 230);
  }

  /* any link into the online Bible at a verse opens the pop-up instead */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href*="bible/#"]');
    if (!a || (box && box.contains(a))) return;
    var m = decodeURIComponent(a.getAttribute('href').split('#')[1] || '').replace(/\+/g, ' ').match(/^(.+)\.(\d+)\.(\d+)$/);
    if (!m) return;
    var b = bookNo(m[1]); if (!b) return;
    e.preventDefault();
    show(b, +m[2], +m[3], a.getAttribute('data-to'));
  });

  function start() {
    document.querySelectorAll('main, section, .prose, article').forEach(function (el) {
      if (!el.closest('nav') && !el.parentNode.closest('main, section, .prose, article')) linkText(el);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
