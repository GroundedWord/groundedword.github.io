/* Grounded Word: "Report a problem" form, shared by the online Bible and the Strong's pages.
   gwReport({ ref, ver, code, word, lex, lang }) opens a sheet; Send posts it to the gw-report Worker,
   which emails it to the Grounded Word inbox. No account, and the reader's email is never shown. */
(function () {
  var URL = 'https://gw-report.groundedword777.workers.dev/report';
  var K = ['translation', 'typo', 'strongs', 'link', 'other'];
  var W = {
    en: { title: 'Report a problem', kinds: ['Translation', 'Spelling or typo', 'Strong’s number', 'Verse link', 'Something else'],
      ph: 'What is wrong? What should it say?', mail: 'Your email (only if you want an answer)',
      note: 'Sent to the Grounded Word team. No account needed. Your email is never shown.',
      cancel: 'Cancel', send: 'Send', sending: 'Sending…', thanks: 'Thank you! Your report was sent.', close: 'Close',
      empty: 'Please say what is wrong.', fail: 'It could not be sent. Check your connection and try again.', many: 'Too many reports from here for now. Please try again later.' },
    es: { title: 'Reportar un problema', kinds: ['Traducción', 'Ortografía', 'Número de Strong', 'Enlace de versículo', 'Otra cosa'],
      ph: '¿Qué está mal? ¿Qué debería decir?', mail: 'Tu correo (solo si quieres respuesta)',
      note: 'Se envía al equipo de Grounded Word. No necesitas cuenta. Tu correo nunca se muestra.',
      cancel: 'Cancelar', send: 'Enviar', sending: 'Enviando…', thanks: '¡Gracias! Tu reporte fue enviado.', close: 'Cerrar',
      empty: 'Por favor, di qué está mal.', fail: 'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.', many: 'Demasiados reportes desde aquí por ahora. Inténtalo más tarde.' }
  };
  var css = '.gwr-veil{position:fixed;inset:0;background:rgba(8,20,40,.55);z-index:1000;display:flex;align-items:flex-end;justify-content:center}' +
    '.gwr{background:#fff;color:#1d2433;width:min(560px,100%);max-height:92vh;overflow:auto;border-radius:22px 22px 0 0;padding:20px 20px 18px;box-shadow:0 -8px 30px rgba(0,0,0,.3);font:16px/1.4 Roboto,Arial,sans-serif}' +
    '@media(min-width:700px){.gwr-veil{align-items:center}.gwr{border-radius:22px}}' +
    '.gwr h2{margin:0 0 12px;color:#12325F;font:700 22px Roboto,Arial,sans-serif}' +
    '.gwr .gwr-c{background:#F7F1DF;border-radius:12px;padding:10px 12px;margin-bottom:12px;font-size:15px}.gwr .gwr-c b{display:block}' +
    '.gwr .kinds{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.gwr .kinds button{border:2px solid #12325F;background:none;color:#12325F;border-radius:999px;padding:6px 14px;font:15px Roboto,Arial,sans-serif;cursor:pointer}' +
    '.gwr .kinds button.on{background:#12325F;color:#fff}' +
    '.gwr textarea,.gwr input{box-sizing:border-box;width:100%;border:2px solid #12325F;border-radius:12px;padding:10px 12px;font:16px Roboto,Arial,sans-serif;color:inherit;background:#fff;margin-bottom:10px}' +
    '.gwr textarea{min-height:104px;resize:vertical}.gwr .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}' +
    '.gwr .gwr-n{color:#5b6475;font-size:13.5px;margin:0 0 12px}.gwr .gwr-m{font-size:14.5px;margin:0 0 10px;color:#b3261e}.gwr .gwr-m.ok{color:#1d7a38;font-size:16px;font-weight:700}' +
    '.gwr .row{display:flex;justify-content:flex-end;gap:10px}' +
    '.gwr .row button{border-radius:999px;padding:10px 22px;font:700 16px Roboto,Arial,sans-serif;cursor:pointer}' +
    '.gwr .no{border:2px solid #12325F;background:none;color:#12325F}.gwr .go{border:2px solid #1d7a38;background:#1d7a38;color:#fff}.gwr .go:disabled{opacity:.6}' +
    'html.dark .gwr,body.night .gwr{background:#16233a;color:#e8edf6}html.dark .gwr h2,body.night .gwr h2{color:#F2C45A}' +
    'html.dark .gwr .gwr-c,body.night .gwr .gwr-c{background:#24324d}html.dark .gwr textarea,html.dark .gwr input,body.night .gwr textarea,body.night .gwr input{background:#0f1a2c;border-color:#8fa6cc}' +
    'html.dark .gwr .kinds button,html.dark .gwr .no,body.night .gwr .kinds button,body.night .gwr .no{border-color:#8fa6cc;color:#dbe4f3}html.dark .gwr .kinds button.on,body.night .gwr .kinds button.on{background:#8fa6cc;color:#0f1a2c}' +
    'html.dark .gwr .gwr-n,body.night .gwr .gwr-n{color:#a9b4c7}';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  window.gwReport = function (c) {
    c = c || {};
    var lang = c.lang === 'es' ? 'es' : 'en', t = W[lang];
    if (!document.getElementById('gwr-css')) { var st = document.createElement('style'); st.id = 'gwr-css'; st.textContent = css; document.head.appendChild(st); }
    var kind = c.kind || (c.code ? (c.lex ? 'translation' : 'strongs') : 'translation');
    var veil = document.createElement('div'); veil.className = 'gwr-veil';
    var l1 = [c.ref, c.ver].filter(Boolean).join(' · '), l2 = [[c.word, c.code].filter(Boolean).join(' '), c.lex].filter(Boolean).join(' · ');
    veil.innerHTML = '<form class="gwr" role="dialog" aria-modal="true" aria-labelledby="gwr-h" lang="' + lang + '">' +
      '<h2 id="gwr-h">' + esc(t.title) + '</h2>' +
      (l1 || l2 ? '<div class="gwr-c">' + (l1 ? '<b>' + esc(l1) + '</b>' : '') + (l2 ? '<span>' + esc(l2) + '</span>' : '') + '</div>' : '') +
      '<div class="kinds" role="radiogroup">' + K.map(function (k, i) { return '<button type="button" role="radio" data-k="' + k + '" class="' + (k === kind ? 'on' : '') + '" aria-checked="' + (k === kind) + '">' + esc(t.kinds[i]) + '</button>'; }).join('') + '</div>' +
      '<textarea name="text" maxlength="3000" placeholder="' + esc(t.ph) + '" aria-label="' + esc(t.ph) + '"></textarea>' +
      '<input name="email" type="email" maxlength="120" autocomplete="email" placeholder="' + esc(t.mail) + '" aria-label="' + esc(t.mail) + '">' +
      '<input name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<p class="gwr-n">' + esc(t.note) + '</p><p class="gwr-m" hidden></p>' +
      '<div class="row"><button type="button" class="no">' + esc(t.cancel) + '</button><button type="submit" class="go">' + esc(t.send) + '</button></div></form>';
    document.body.appendChild(veil);
    var f = veil.firstChild, msg = f.querySelector('.gwr-m'), go = f.querySelector('.go'), no = f.querySelector('.no');
    var prevOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    function close() { document.body.style.overflow = prevOverflow; veil.remove(); document.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', key);
    veil.addEventListener('click', function (e) { if (e.target === veil) close(); });
    no.onclick = close;
    f.querySelector('.kinds').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; kind = b.getAttribute('data-k');
      [].forEach.call(this.children, function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
    });
    function say(s, ok) { msg.textContent = s; msg.className = 'gwr-m' + (ok ? ' ok' : ''); msg.hidden = false; }
    f.onsubmit = function (e) {
      e.preventDefault();
      var text = f.text.value.trim();
      if (text.length < 3) { say(t.empty); f.text.focus(); return; }
      go.disabled = true; go.textContent = t.sending; msg.hidden = true;
      fetch(URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        kind: kind, text: text, email: f.email.value.trim(), website: f.website.value,
        ref: c.ref || '', ver: c.ver || '', code: c.code || '', word: c.word || '', lex: c.lex || '', page: c.page || location.href, lang: lang
      }) }).then(function (r) {
        if (r.ok) {
          [].forEach.call(f.querySelectorAll('.kinds,textarea,input,.gwr-n'), function (x) { x.hidden = true; x.style.display = 'none'; });
          say(t.thanks, true); go.hidden = true; no.textContent = t.close; no.focus();
        } else { go.disabled = false; go.textContent = t.send; say(r.status === 429 ? t.many : t.fail); }
      }).catch(function () { go.disabled = false; go.textContent = t.send; say(t.fail); });
    };
    setTimeout(function () { f.text.focus(); }, 50);
  };
})();
