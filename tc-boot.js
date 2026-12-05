/* Tre Cieli - avvio (acotarproject.forumfree.it). Codice di Skylark. Tutti i diritti riservati.
   Si carica per primo dal riquadro "in cima": prepara i dati salvati, il tema e l'ingresso riservato. */
(function () {
  /* I dati salvati nel browser prendono il prefisso "tcl:", cosi' non si mescolano con quelli
     di altri forum sulle pagine condivise di msg.forumfree.it */
  try {
    var P = /^(wg|al)[-_]/, S = Storage.prototype;
    ['getItem', 'setItem', 'removeItem'].forEach(function (m) {
      var o = S[m];
      S[m] = function (k) {
        var a = [].slice.call(arguments);
        if (typeof k === 'string' && P.test(k)) a[0] = 'tcl:' + k;
        return o.apply(this, a);
      };
    });
  } catch (e) {}
  /* segnale per la base di emergenza in "Colori e stili": la grafica completa e' arrivata */
  document.documentElement.classList.add('tc-skin');
  /* tema: notte (predefinito) o giorno */
  try { if (localStorage.getItem('wg-theme') === 'light') document.documentElement.classList.add('wg-light'); } catch (e) {}
  /* ingresso riservato: chi non ha un account vede solo questa schermata */
  var b = document.body;
  if (!b || !/(^|\s)guest(\s|$)/.test(b.className)) return;
  if (/[?&]act=(Login|Reg|Lost_?Pass|Activate|Privacy)/i.test(location.search)) return;
  document.documentElement.classList.add('al-locked');
  var g = document.createElement('div');
  g.id = 'al-gate';
  g.innerHTML = '<div class="al-box"><div class="al-mark"><svg viewBox="0 0 40 40" width="52" height="52" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M9 36V19a11 11 0 0 1 22 0v17"/><path d="M5 36h30"/><path fill="currentColor" stroke="none" d="M20 11l1.2 4.3 4.3 1.2-4.3 1.2L20 22l-1.2-4.3-4.3-1.2 4.3-1.2z"/><path fill="currentColor" stroke="none" d="M13.5 22.5l.7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7z"/><path fill="currentColor" stroke="none" d="M26.5 22.5l.7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7z"/></svg></div><h1>tre cieli</h1>' +
    '<div class="al-sub">Ataraxia &middot; Midgard &middot; Iphraxia</div>' +
    '<p>Il velo si apre solo a chi ha un nome. Accedi con il tuo account ForumFree oppure registrati per attraversarlo.</p>' +
    '<div class="al-actions"><a class="al-btn is-main" href="/?act=Login">Accedi</a>' +
    '<a class="al-btn" href="https://accounts.forumfree.it/?act=Reg&amp;cid=1089904">Registrati</a></div></div>';
  b.appendChild(g);
})();
