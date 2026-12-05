/* Grounded Word pop-up Bible for the website, like the app's: tap any Scripture reference and the chapter opens over the page
   at that verse (BSB), with the verse marked. References written as plain text in a page are linked automatically. */
(function () {
  // On the online Bible page the pop-up opens only from the lexicon card (GWPop.show), at the top, with the card left open under it, like the app.
  var onBible = /\/bible\//.test(location.pathname);
  var me = document.currentScript, base = (me && me.getAttribute('data-base')) || '';
  var BOOKS = ['Genesis','Exodus','Leviticus','Numbers','Deuteronomy','Joshua','Judges','Ruth','1 Samuel','2 Samuel','1 Kings','2 Kings','1 Chronicles','2 Chronicles','Ezra','Nehemiah','Esther','Job','Psalms','Proverbs','Ecclesiastes','Song of Solomon','Isaiah','Jeremiah','Lamentations','Ezekiel','Daniel','Hosea','Joel','Amos','Obadiah','Jonah','Micah','Nahum','Habakkuk','Zephaniah','Haggai','Zechariah','Malachi','Matthew','Mark','Luke','John','Acts','Romans','1 Corinthians','2 Corinthians','Galatians','Ephesians','Philippians','Colossians','1 Thessalonians','2 Thessalonians','1 Timothy','2 Timothy','Titus','Philemon','Hebrews','James','1 Peter','2 Peter','1 John','2 John','3 John','Jude','Revelation'];
  var ALIAS = { 'Psalm': 'Psalms', 'Song of Songs': 'Song of Solomon' };
  function bookNo(name) { name = ALIAS[name] || name; return BOOKS.indexOf(name) + 1; }

  /* ---------- styles: the app's four looks, a sheet you can size and dock on a phone, a side panel on a wide screen ---------- */
  var css = '' +
    '.vp-veil{position:fixed;inset:0;background:rgba(2,26,51,.45);z-index:900;opacity:0;transition:opacity .18s;display:none}' +
    '.vp-veil.on{opacity:1}' +
    '.vp:not(.onbible){--bg:#F3F7FC;--ink:#1B2430;--gold:#A8832F;--hl:#FFF3C4;--stroke:#D3DEEC;--card:#FFFFFF;--barA:#1B4F94;--barB:#123A70;--gray:#5F6B7A;--btn:#12325F}' +
    '.vp{position:fixed;z-index:901;left:0;right:0;bottom:0;height:72vh;background:var(--bg);color:var(--ink);display:none;flex-direction:column;' +
      'box-shadow:0 -8px 30px rgba(0,0,0,.25);border-radius:18px 18px 0 0;transform:translateY(100%);transition:transform .22s ease;' +
      'font-family:Roboto,-apple-system,"Segoe UI",Helvetica,Arial,sans-serif;padding-bottom:env(safe-area-inset-bottom)}' +
    '.vp.paper:not(.onbible){--bg:#E4D9BF;--ink:#2B2418;--gold:#8A6B1E;--hl:#F2E2A8;--stroke:#C6B994;--card:#F0E8D5;--barA:#6E5D41;--barB:#54452D;--gray:#65583F;--btn:#3A2E1A}' +
    '.vp.night:not(.onbible){--bg:#11151B;--ink:#EEF1F6;--gold:#D9B65C;--hl:#4A3F17;--stroke:#2B3C54;--card:#14202F;--barA:#12305A;--barB:#0B2142;--gray:#9AA3B2;--btn:#EAF1FB}' +
    '.vp.black:not(.onbible){--bg:#000;--ink:#E9EDF3;--gold:#D9B65C;--hl:#3A3214;--stroke:#26282C;--card:#0B0B0C;--barA:#14161A;--barB:#050607;--gray:#8E96A3;--btn:#EAF1FB}' +
    '.vp.on{transform:none}' +
    '.vp.top{bottom:auto;top:0;border-radius:0 0 18px 18px;transform:translateY(-100%);box-shadow:0 8px 30px rgba(0,0,0,.25);padding-bottom:0;padding-top:env(safe-area-inset-top)}' +
    '.vp.top.on{transform:none}' +
    '.vp.side{left:auto;right:0;top:0;bottom:0;height:auto!important;width:440px;border-radius:0;transform:translateX(100%);box-shadow:-8px 0 30px rgba(0,0,0,.22)}' +
    '.vp.side.on{transform:none}' +
    '.vp.drag{transition:none}' +
    '.vp-bar{position:relative;display:flex;align-items:center;gap:6px;padding:12px 10px 10px 12px;background:linear-gradient(180deg,var(--barA),var(--barB));color:#fff;border-radius:inherit;touch-action:none;cursor:ns-resize}' +
    '.vp.top .vp-bar{order:0}.vp.top .vp-grip{top:auto;bottom:4px}' +
    '.vp.side .vp-bar{cursor:default;border-radius:0}' +
    '.vp-grip{position:absolute;left:50%;top:4px;width:44px;height:5px;margin-left:-22px;border-radius:3px;background:rgba(255,255,255,.5)}' +
    '.vp.side .vp-grip{display:none}' +
    '.vp-edge{display:none;position:absolute;left:-6px;top:0;bottom:0;width:12px;cursor:ew-resize;touch-action:none}' +
    '.vp.side .vp-edge{display:block}' +
    '.vp-ttl{flex:1;min-width:0;font:700 17px/1.2 Roboto,Arial,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.vp-ttl small{font-weight:500;font-size:13px;color:#A9CCF2;margin-left:6px}' +
    '.vp-b{flex:none;border:0;background:rgba(255,255,255,.14);color:#fff;min-width:34px;height:34px;padding:0 8px;border-radius:17px;font:700 16px Roboto,Arial,sans-serif;cursor:pointer}' +
    '.vp-b:disabled{opacity:.35;cursor:default}' +
    '.vp.side .vp-dock,.vp.onbible .vp-dock{display:none}' +
    '.vp-tools{display:none;gap:8px;align-items:center;padding:8px 12px;background:var(--card);border-bottom:1px solid var(--stroke)}' +
    '.vp-tools.on{display:flex}' +
    '.vp-tools button{border:1.5px solid var(--stroke);background:var(--bg);color:var(--ink);border-radius:999px;padding:6px 14px;font:700 14px Roboto,Arial,sans-serif;cursor:pointer}' +
    '.vp-tools span{flex:1;color:var(--gray);font-size:13px;text-align:right}' +
    '.vp-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 18px 8px;font-family:Georgia,"Times New Roman",serif;font-size:19px;line-height:1.6}' +
    '.vp.top .vp-tools{order:-3}.vp.top .vp-body{order:-2}.vp.top .vp-foot{order:-1}' +
    '.vp.top .vp-bar{order:5}' +
    '.vp-v{margin:0 0 6px;padding:3px 6px;border-radius:6px}' +
    '.vp-v.hit{background:var(--hl)}' +
    '.vp-n{color:var(--gold);font:700 .68em Roboto,Arial,sans-serif;margin-right:5px;vertical-align:.15em}' +
    '.vp-load{color:var(--gray);font:15px Roboto,Arial,sans-serif;padding:20px 0}' +
    '.vp-foot{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 14px;border-top:1px solid var(--stroke);background:var(--card)}' +
    '.vp-foot a{font:700 14px Roboto,Arial,sans-serif;text-decoration:none;border-radius:999px;padding:8px 14px;border:1.5px solid var(--stroke);color:var(--btn)}' +
    '.vp-foot a.pri{background:#9DCA59;border-color:#9DCA59;color:#042C53}' +
    '.vp-foot span{flex:1;min-width:120px;color:var(--gray);font:12px Roboto,Arial,sans-serif;text-align:right}' +
    /* on the online Bible page: the twin of the lexicon card, along the top (same colors, border, corners and width), no veil, no buttons below */
    '.vp.onbible{top:0;bottom:auto;left:6px;right:6px;background:var(--card);color:var(--ink);border:2px solid var(--barB);border-top:0;' +
      'border-radius:0 0 18px 18px;box-shadow:0 8px 28px rgba(0,0,0,.3);transform:translateY(-110%);padding:env(safe-area-inset-top) 0 10px}' +
    '.vp.onbible.on{transform:none}' +
    '@media (min-width:900px){.vp.onbible{left:50%;right:auto;width:860px;transform:translate(-50%,-110%)}.vp.onbible.on{transform:translate(-50%,0)}}' +
    '.vp.onbible .vp-bar{background:none;color:var(--ink);border-radius:0;padding:14px 10px 8px 12px;gap:6px}' +
    '.vp.onbible .vp-grip{background:var(--stroke);top:5px}' +
    '.vp.onbible .vp-ttl{font:700 26px/1.15 Georgia,"Times New Roman",serif;color:var(--navy)}' +
    '.vp.onbible .vp-ttl small{font:15px Roboto,Arial,sans-serif;color:var(--gray);margin-left:8px}' +
    '.vp.onbible .vp-b{background:var(--card);border:1px solid var(--stroke);color:var(--ink);width:40px;height:40px;border-radius:20px;font:500 17px Roboto,Arial,sans-serif;padding:0}' +
    '.vp.onbible .vp-aa{width:auto;padding:0 12px}' +
    '.vp.onbible .vp-tools{background:none;border:0;padding:0 12px 8px}' +
    '.vp.onbible .vp-tools button{background:var(--card);border:1px solid var(--stroke);font-weight:500}' +
    '.vp.onbible .vp-body{margin:0 10px;padding:8px 12px;border:1px solid var(--stroke);border-radius:12px;background:var(--card);overscroll-behavior:contain}' +
    '.vp.onbible .vp-foot,.vp.onbible .vp-dock{display:none}' +
    'a.vp-ref{color:#185FA5;text-decoration:underline;text-decoration-color:rgba(24,95,165,.35);text-underline-offset:2px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* remembered on this device, shared with the online Bible page (gw-theme, gw-size) */
  function pref(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  var LOOKS = ['day', 'paper', 'night', 'black'];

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
  var cache = {}, veil, box, tools, cur = null;
  function load(b) {
    if (cache[b]) return Promise.resolve(cache[b]);
    return fetch(base + 'v/bsb/' + b + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) { cache[b] = d; return d; });
  }
  function esc(s) { return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function wide() { return !onBible && window.innerWidth >= 900; }
  function look() { var l = pref('gw-theme'); if (l === 'dark') l = 'night'; if (l === 'light') l = 'day'; return LOOKS.indexOf(l) < 0 ? 'day' : l; }
  function size() { return Math.max(15, Math.min(34, +pref('gw-size') || 19)); }
  function frac() { var f = +pref(popH); return f >= .3 && f <= .95 ? f : onBible ? .42 : .72; }
  function dockTop() { return onBible || pref('gw-pop-dock') === 'top'; }
  var popH = onBible ? 'gw-pop-h-bible' : 'gw-pop-h';          // the Bible page keeps its own height, sized to sit above the word card
  function sideW() { var w = +pref('gw-pop-w'); return Math.max(320, Math.min(window.innerWidth * .6, w || 440)); }

  // place the card: a side panel on a wide screen; on a phone a sheet at the top or bottom, as tall as it was left
  function layout() {
    if (!box) return;
    var side = wide(), top = !side && dockTop() && !onBible;
    box.classList.remove('day', 'paper', 'night', 'black'); box.classList.add(look());
    box.classList.toggle('side', side); box.classList.toggle('top', top);
    box.style.height = side ? '' : Math.round(window.innerHeight * frac()) + 'px';
    box.style.width = side ? sideW() + 'px' : '';
    box.querySelector('.vp-body').style.fontSize = size() + 'px';
    box.querySelector('.vp-dock').textContent = top ? '⇣' : '⇡';
    box.querySelector('.vp-dock').setAttribute('aria-label', top ? 'Move to the bottom' : 'Move to the top');
    var open = box.classList.contains('on');
    var dim = open && !side && !onBible;          // on the Bible page the word card under it stays in use
    veil.style.display = dim ? 'block' : 'none';
    document.documentElement.style.overflow = dim ? 'hidden' : '';
    document.body.style.marginRight = open && side ? box.offsetWidth + 'px' : '';  // the page moves over so it stays readable beside the panel
  }
  function build() {
    veil = document.createElement('div'); veil.className = 'vp-veil';
    box = document.createElement('div'); box.className = 'vp'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Bible passage');
    box.innerHTML = '<div class="vp-edge" title="Drag to resize"></div>' +
      '<div class="vp-bar"><span class="vp-grip"></span><button class="vp-b" data-go="-1" aria-label="Previous chapter">‹</button>' +
      '<div class="vp-ttl"></div><button class="vp-b" data-go="1" aria-label="Next chapter">›</button>' +
      '<button class="vp-b vp-aa" aria-label="Text size and look">Aa</button><button class="vp-b vp-dock" aria-label="Move to the top">⇡</button>' +
      '<button class="vp-b vp-x" aria-label="Close">✕</button></div>' +
      '<div class="vp-tools"><button class="vp-sm" aria-label="Smaller text">A−</button><button class="vp-lg" aria-label="Larger text">A+</button>' +
      '<button class="vp-look">Look</button><span class="vp-lk"></span></div>' +
      '<div class="vp-body"></div><div class="vp-foot"><a class="pri vp-open" href="#">Open in the Bible</a>' +
      '<a href="' + base + 'download.html">Get the app</a><span>Berean Standard Bible</span></div>';
    tools = box.querySelector('.vp-tools');
    if (onBible) box.classList.add('onbible');
    box.querySelector('.vp-open').addEventListener('click', function (e) {          // on the Bible page: go there in the reader itself
      if (!onBible || !window.GWPop.onOpen || !cur) return;
      e.preventDefault(); var go = cur; close(); window.GWPop.onOpen(go.b, go.c, go.v || 1);
    });
    veil.addEventListener('click', close);
    box.querySelector('.vp-x').addEventListener('click', close);
    box.querySelectorAll('[data-go]').forEach(function (bt) {
      bt.addEventListener('click', function () { if (cur) show(cur.b, cur.c + (+bt.getAttribute('data-go')), 0, 0); });
    });
    box.querySelector('.vp-aa').addEventListener('click', function () { tools.classList.toggle('on'); showLook(); });
    box.querySelector('.vp-sm').addEventListener('click', function () { pref('gw-size', size() - 2); layout(); });
    box.querySelector('.vp-lg').addEventListener('click', function () { pref('gw-size', size() + 2); layout(); });
    box.querySelector('.vp-look').addEventListener('click', function () { pref('gw-theme', LOOKS[(LOOKS.indexOf(look()) + 1) % 4]); layout(); showLook(); });
    box.querySelector('.vp-dock').addEventListener('click', function () { pref('gw-pop-dock', dockTop() ? 'bottom' : 'top'); slide(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('on')) close(); });
    window.addEventListener('resize', layout);

    // drag the bar to make the sheet taller or shorter (drag it most of the way off to close); drag the left edge to widen the side panel
    var bar = box.querySelector('.vp-bar'), drag = null;
    bar.addEventListener('pointerdown', function (e) {
      if (wide() || e.target.closest('button')) return;
      drag = { y: e.clientY, h: box.offsetHeight }; box.classList.add('drag'); bar.setPointerCapture(e.pointerId);
    });
    bar.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dy = e.clientY - drag.y, h = dockTop() ? drag.h + dy : drag.h - dy;
      box.style.height = Math.max(80, Math.min(window.innerHeight * .95, h)) + 'px';
    });
    function endDrag() {
      if (!drag) return;
      var f = box.offsetHeight / window.innerHeight; drag = null; box.classList.remove('drag');
      if (f < .25) { close(); return; }
      pref(popH, Math.min(.95, Math.max(.3, f)).toFixed(3)); layout();
    }
    bar.addEventListener('pointerup', endDrag); bar.addEventListener('pointercancel', endDrag);
    var edge = box.querySelector('.vp-edge'), ed = null;
    edge.addEventListener('pointerdown', function (e) { ed = { x: e.clientX, w: box.offsetWidth }; box.classList.add('drag'); edge.setPointerCapture(e.pointerId); });
    edge.addEventListener('pointermove', function (e) {
      if (!ed) return; box.style.width = Math.max(320, Math.min(window.innerWidth * .6, ed.w + ed.x - e.clientX)) + 'px';
    });
    function endEdge() { if (!ed) return; ed = null; box.classList.remove('drag'); pref('gw-pop-w', box.offsetWidth); layout(); }
    edge.addEventListener('pointerup', endEdge); edge.addEventListener('pointercancel', endEdge);
    document.body.appendChild(veil); document.body.appendChild(box);
  }
  function showLook() { box.querySelector('.vp-lk').textContent = { day: 'Day', paper: 'Paper', night: 'Night', black: 'Black' }[look()] + ' · ' + size() + ' pt'; }
  function slide() {  // move between top and bottom with a quick slide
    box.classList.remove('on');
    setTimeout(function () { layout(); requestAnimationFrame(function () { box.classList.add('on'); layout(); }); }, 160);
  }
  function show(b, c, v, v2) {
    if (!box) build();
    var body = box.querySelector('.vp-body');
    cur = { b: b, c: c, v: v };
    box.querySelector('.vp-ttl').innerHTML = onBible ? esc(BOOKS[b - 1] + ' ' + c + (v ? ':' + v + (v2 ? '–' + v2 : '') : '')) : esc(BOOKS[b - 1] + ' ' + c) + (v ? '<small>' + esc(BOOKS[b - 1] + ' ' + c + ':' + v + (v2 ? '–' + v2 : '')) + '</small>' : '');
    box.querySelector('.vp-open').href = href(b, c, v || 1);
    body.innerHTML = '<div class="vp-load">Loading…</div>';
    if (!box.classList.contains('on')) {
      box.style.display = 'flex'; layout();
      requestAnimationFrame(function () { veil.classList.add('on'); box.classList.add('on'); layout(); });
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
    veil.classList.remove('on'); box.classList.remove('on'); tools.classList.remove('on');
    document.documentElement.style.overflow = ''; document.body.style.marginRight = '';
    setTimeout(function () { if (!box.classList.contains('on')) { veil.style.display = 'none'; box.style.display = 'none'; } }, 230);
  }

  window.GWPop = { show: show, close: close, isOpen: function () { return !!box && box.classList.contains('on'); }, onOpen: null };
  if (onBible) return;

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
