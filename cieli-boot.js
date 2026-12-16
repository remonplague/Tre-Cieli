/* Tre Cieli - avvio. Codice di Skylark. Tutti i diritti riservati.
   Si carica per primo dal riquadro "in cima": nasconde la pagina grezza finche' la skin non e' pronta e chiude il velo a chi non ha un account. */
(function () {
  var h = document.documentElement;
  h.classList.add('tc-wait');
  setTimeout(function () { h.classList.remove('tc-wait'); }, 6000);
  var b = document.body;
  if (!b || !/(^|\s)guest(\s|$)/.test(b.className)) return;
  if (/[?&]act=(Login|Reg|Lost_?Pass|Activate|Privacy)/i.test(location.search)) return;
  h.classList.add('tc-locked');
  var g = document.createElement('div');
  g.id = 'tc-gate';
  g.innerHTML = '<div class="g-veil"><svg viewBox="0 0 120 1000" preserveAspectRatio="none"><path class="g-halo" vector-effect="non-scaling-stroke" d="M60 0 L64 120 L54 240 L65 360 L56 470 L62 600 L53 720 L61 840 L58 1000"/><path class="g-core" vector-effect="non-scaling-stroke" d="M60 0 L64 120 L54 240 L65 360 L56 470 L62 600 L53 720 L61 840 L58 1000 M54 240 L36 268 M62 600 L80 628"/></svg></div>' +
    '<div class="g-card"><div class="g-k">&#10022;&nbsp; Tre Cieli</div><h1>Il velo &egrave; chiuso</h1>' +
    '<p>Il velo si apre solo a chi ha un nome. Accedi con il tuo account ForumFree oppure registrati per attraversarlo.</p>' +
    '<div class="g-acts"><a class="g-btn g-main" href="/?act=Login">&#10022; Accedi</a><a class="g-btn" href="https://accounts.forumfree.it/?act=Reg&amp;cid=1089904">Registrati</a></div></div>';
  b.appendChild(g);
})();
