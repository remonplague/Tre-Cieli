/* TRE CIELI - script (acotarproject.forumfree.it). Codice di Skylark.
   Costruisce: barra laterale, schede dei luoghi in homepage, testata delle sezioni,
   post di gioco con ritratto ad arco e fascia della corte, tema Notte/Giorno. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, B = D.body;
  if (!B || H.classList.contains('tc-ready')) return;
  H.classList.add('tc-on', 'tc-ready');

  /* ---------- configurazione ---------- */
  function U(id, w) { return 'https://images.unsplash.com/photo-' + id + '?w=' + (w || 700) + '&q=55&sat=-100&auto=format&fit=crop'; }
  var N = ['#6d6873', '#c9c3cf'];            /* neutro, sezioni fuori gioco */
  var S = ['#8b6f9c', '#d1b9d9'];            /* schedario */
  /* id sezione: [foto, colore 1, colore 2, mondo] */
  var F = {
    '65116514': ['1500412830877-c77d92c33203', N[0], N[1], 'benvenuto'],
    '65116515': ['1643970118347-e11ad4d48a51', N[0], N[1], 'benvenuto'],
    '65116516': ['1617800161096-81981e027982', N[0], N[1], 'benvenuto'],
    '65116527': ['1603032966995-00c987a1eb0c', S[0], S[1], 'schedario'],
    '65116528': ['1689710214853-c65cf042345e', S[0], S[1], 'schedario'],
    '65116529': ['1610489740082-8e71e9e1d9ff', S[0], S[1], 'schedario'],
    '65123165': ['1678624351417-2bd583ac87e2', '#b56a8a', '#e9b8c6', 'schedario'],
    '65123166': ['1698678518432-bac8d6ef5746', '#2e2766', '#8d80dc', 'prythian'],
    '65123167': ['1571834870678-24294e1ecf72', '#c79a3a', '#e8bd92', 'prythian'],
    '65123168': ['1722521090736-a2dc3d250252', '#b0477e', '#e07b5a', 'prythian'],
    '65123169': ['1704642039606-4c19b14b7149', '#5f7fa8', '#d7e4f2', 'prythian'],
    '65123170': ['1656835272616-0837a9e56f61', '#6b1f20', '#b4542f', 'prythian'],
    '65123171': ['1760159201329-521cd85a5bf9', '#a9c4bd', '#167a73', 'prythian'],
    '65123172': ['1501059520966-c59141726d6c', '#d697ad', '#6f8b45', 'prythian'],
    '65123173': ['1761693011559-81861e97688e', '#7d7262', '#c8bda7', 'prythian'],
    '65123174': ['1593193260007-9b6f5083b9e4', '#2f6f8f', '#9ad0d8', 'midgard'],
    '65123175': ['1597913201593-522ed9bc1731', '#b56a8a', '#e9b8c6', 'midgard'],
    '65123176': ['1446052377488-d40ee7263458', '#6b1e2a', '#c2443c', 'midgard'],
    '65123177': ['1544008009-d2389e57b0e1', '#3d4a7a', '#a8b6e8', 'midgard'],
    '65123178': ['1617154219393-1a84be367f57', '#4a4f5c', '#a7adb8', 'midgard'],
    '65123179': ['1643447727844-1e2e31544237', '#2b2b30', '#b9b9c6', 'erilea'],
    '65123180': ['1446729444801-31245ddba81a', '#1f4d33', '#8fbf8a', 'erilea'],
    '65123181': ['1601037140588-3137faf39d52', '#2c5f86', '#a9cde8', 'erilea'],
    '65123182': ['1782773397230-57a253d0e227', '#7a4b16', '#d8a55a', 'erilea'],
    '65123183': ['1605470881237-8688cdfa7e38', '#3a2340', '#9a6ca8', 'erilea'],
    '65123184': ['1559833656-6c2256504176', '#7b6fd0', '#d39a5c', 'soglia'],
    '65123185': ['1471279242033-069fff896a57', '#9c7fb0', '#d4a5b8', 'soglia'],
    '65123186': ['1629596596897-5be5b7445d1b', N[0], N[1], 'ooc'],
    '65123187': ['1630415011135-217fc996f1ed', N[0], N[1], 'ooc'],
    '65123188': ['1759731501981-bfbb0f7797dd', N[0], N[1], 'ooc']
  };
  /* mondi e gruppi: [nome, sottotitolo, colore, sezioni di gioco] */
  var W = {
    benvenuto: ['benvenuto', 'primi passi', '#c9c3cf', 0],
    schedario: ['schedario', 'personaggi, volti e legami', '#d1b9d9', 0],
    prythian: ['prythian', 'le sette corti e le terre mortali', '#8f84d8', 1],
    midgard: ['midgard', 'lunathion, la città della luna crescente', '#78b9c4', 1],
    erilea: ['erilea', 'regni di ferro, vetro e fuoco', '#d39a5c', 1],
    soglia: ['la soglia', 'dove i mondi si toccano', '#c99ab0', 1],
    ooc: ['fuori dal gioco', 'chiacchiere e archivio', '#c9c3cf', 0]
  };
  /* gruppo di sezioni (id del gruppo) -> mondo */
  var CAT = { '65116514': 'benvenuto', '65116527': 'schedario', '65123166': 'prythian', '65123174': 'midgard', '65123179': 'erilea', '65123184': 'soglia', '65123186': 'ooc' };

  /* ---------- utilita' ---------- */
  function txt(e) { return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function grad(node, c) { node.style.setProperty('--g1', c[1]); node.style.setProperty('--g2', c[2]); }
  function forumId() { var m = B.className.match(/(?:^|\s)f(\d+)(?:\s|$)/); return m ? m[1] : ''; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('tc-' + k) || 'null'); localStorage.setItem('tc-' + k, JSON.stringify(v)); } catch (e) { return null; } }
  function initial(s) { s = String(s || '').trim(); return s ? esc(s.charAt(0)) : '✦'; }
  function splitDesc(d) {
    var k = d.indexOf('✦');
    return k < 0 ? [d, []] : [d.slice(0, k).trim(), d.slice(k + 1).split(',').map(function (x) { return x.trim(); }).filter(Boolean)];
  }
  var ORN = '<svg class="tc-orn" viewBox="0 0 170 44" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">' +
    '<path d="M85 8 91 22 85 36 79 22Z"/><path d="M76 22H8M94 22h68"/>' +
    '<path d="M70 22c-9-13-28-13-32-4-3 7 5 12 10 7 4-4-1-8-4-6"/><path d="M100 22c9-13 28-13 32-4 3 7-5 12-10 7-4-4 1-8 4-6"/>' +
    '<path d="M70 22c-9 13-28 13-32 4M100 22c9 13 28 13 32 4"/><circle cx="85" cy="22" r="1.8" fill="currentColor"/></svg>';
  var ICON = {
    home: '<path d="M3 11l9-7 9 7M5 10v10h14V10"/>',
    bacheca: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    scheda: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
    varco: '<path d="M6 21V10a6 6 0 0 1 12 0v11M3 21h18M12 8v3"/>',
    cerca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    su: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    giu: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    luna: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    sole: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'
  };
  function svg(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + '</svg>'; }

  /* ---------- tema Notte / Giorno ---------- */
  function isDay() { return H.classList.contains('tc-day'); }
  function toggleTheme() {
    H.classList.toggle('tc-day');
    try { localStorage.setItem('tc-theme', isDay() ? 'day' : 'night'); } catch (e) {}
    var b = D.getElementById('tc-theme');
    if (b) { b.innerHTML = svg(isDay() ? 'luna' : 'sole'); b.setAttribute('data-tip', isDay() ? 'Tema notte' : 'Tema giorno'); b.setAttribute('aria-label', b.getAttribute('data-tip')); }
  }

  /* ---------- barra laterale ---------- */
  function rail() {
    if (D.getElementById('tc-rail')) return;
    var me = $('.menuwrap .left > li:first-child > a'), img = $('.menuwrap .avatar img');
    var r = el('nav'); r.id = 'tc-rail'; r.setAttribute('aria-label', 'Navigazione rapida');
    var h = '';
    if (me && img) h += '<a class="tc-r-me" href="' + esc(me.getAttribute('href') || '#') + '" data-tip="Il tuo profilo" aria-label="Il tuo profilo" style="background-image:url(\'' + esc(img.src) + '\')"></a>';
    else h += '<a class="tc-r-me" href="/?act=Login" data-tip="Accedi" aria-label="Accedi"></a>';
    h += '<a href="/" data-tip="Home" aria-label="Home">' + svg('home') + '</a>';
    h += '<a href="/?f=65116515" data-tip="Bacheca" aria-label="Bacheca">' + svg('bacheca') + '</a>';
    h += '<a href="/?f=65116527" data-tip="Schedario" aria-label="Schedario">' + svg('scheda') + '</a>';
    h += '<a href="/?f=65123184" data-tip="I Varchi" aria-label="I Varchi">' + svg('varco') + '</a>';
    h += '<a href="/?act=Search" data-tip="Cerca" aria-label="Cerca">' + svg('cerca') + '</a>';
    h += '<span class="tc-r-sp"></span>';
    h += '<button type="button" id="tc-up" data-tip="Torna su" aria-label="Torna su">' + svg('su') + '</button>';
    h += '<button type="button" id="tc-theme" data-tip="' + (isDay() ? 'Tema notte' : 'Tema giorno') + '" aria-label="' + (isDay() ? 'Tema notte' : 'Tema giorno') + '">' + svg(isDay() ? 'luna' : 'sole') + '</button>';
    h += '<button type="button" id="tc-down" data-tip="Vai in fondo" aria-label="Vai in fondo">' + svg('giu') + '</button>';
    r.innerHTML = h;
    B.appendChild(r);
    D.getElementById('tc-theme').addEventListener('click', toggleTheme);
    D.getElementById('tc-up').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    D.getElementById('tc-down').addEventListener('click', function () { window.scrollTo({ top: D.documentElement.scrollHeight, behavior: 'smooth' }); });
  }

  /* ---------- homepage: gruppi e schede dei luoghi ---------- */
  function lastOf(li) {
    var z = $('.zz', li); if (!z) return null;
    var wa = $('.where a', z); if (!wa) return null;
    var wh = $('.who a', z);
    return { href: wa.getAttribute('href'), title: txt(wa), who: txt(wh), whoHref: wh ? wh.getAttribute('href') : '', when: txt($('.when', z)) };
  }
  function card(li) {
    if (li.classList.contains('tc-done')) return;
    var id = li.id.replace(/^f/, ''), c = F[id] || [null, N[0], N[1], ''];
    var a = $('h3.web a', li); if (!a) return;
    var d = splitDesc(txt($('h4.desc', li)));
    var tp = txt($('.topics em', li)) || '0', rp = txt($('.replies em', li)) || '0';
    var last = lastOf(li);
    var subs = $$('.bb a', li).filter(function (x) { return x !== a && !x.closest('h3'); });
    var h = '<div class="tc-card-img">' + (c[0] ? '<i style="background-image:url(\'' + U(c[0], 640) + '\')"></i>' : '') + '</div>';
    h += '<div class="tc-card-body"><a class="tc-card-name" href="' + esc(a.getAttribute('href')) + '">' + esc(txt(a)) + '</a>';
    h += '<div class="tc-chips"><span class="tc-chip">' + esc(tp) + (tp === '1' ? ' discussione' : ' discussioni') + '</span><span class="tc-chip">' + esc(rp) + (rp === '1' ? ' risposta' : ' risposte') + '</span></div>';
    if (d[0]) h += '<p class="tc-card-desc">' + esc(d[0]) + '</p>';
    if (d[1].length) h += '<p class="tc-card-cities">' + d[1].map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</p>';
    if (subs.length) h += '<div class="tc-sub">' + subs.map(function (x) { return '<a href="' + esc(x.getAttribute('href')) + '">' + esc(txt(x)) + '</a>'; }).join('') + '</div>';
    h += '</div>';
    if (last) h += '<a class="tc-card-last" href="' + esc(last.href) + '"><span class="tc-ava">' + initial(last.who) + '</span><span class="tc-lt"><b>' + esc(last.title) + '</b><i>✦</i>' + esc(last.who) + '<i>✦</i>' + esc(last.when) + '</span></a>';
    else h += '<div class="tc-card-last is-empty"><span class="tc-ava">✦</span><span class="tc-lt">Nessuna giocata, per ora</span></div>';
    var cd = el('div', 'tc-card', h); grad(cd, c);
    li.appendChild(cd); li.classList.add('tc-done');
  }
  function board() {
    var descs = {};
    $$('.board > li.skin_tbl').forEach(function (cat) {
      if (cat.classList.contains('tc-cat')) return;
      var cid = cat.id.replace(/^c/, ''), w = W[CAT[cid]] || [txt($('.mtitle', cat)).toLowerCase(), '', '#c9c3cf', 0];
      cat.classList.add('tc-cat'); if (w[3]) cat.classList.add('is-game');
      var dv = el('div', 'tc-div' + (w[3] ? '' : ' is-small'), ORN + '<b>' + esc(w[0]) + '</b>' + (w[1] ? '<small>' + esc(w[1]) + '</small>' : ''));
      dv.style.setProperty('--wc', w[2]);
      cat.parentNode.insertBefore(dv, cat);
      $$('.big_list > li[id^="f"]', cat).forEach(function (li) {
        descs[li.id.slice(1)] = txt($('h4.desc', li));
        card(li);
      });
    });
    store('desc', descs);
    /* riquadri della homepage che mostrano l'ultimo messaggio di una sezione */
    $$('.tc-feed[data-f]').forEach(function (box) {
      var li = D.getElementById('f' + box.getAttribute('data-f')), last = li && lastOf(li);
      var w = $('.tc-when', box), t = $('.tc-fs', box), ch = $('.tc-chip', box);
      if (!last) { if (t) t.textContent = 'Ancora nessun messaggio'; if (ch) ch.style.display = 'none'; return; }
      if (w) w.textContent = last.when;
      if (t) t.innerHTML = '<a href="' + esc(last.href) + '">' + esc(last.title) + '</a>';
      if (ch) { ch.textContent = last.who; if (last.whoHref) { var a = el('a', 'tc-chip', esc(last.who)); a.href = last.whoHref; ch.parentNode.replaceChild(a, ch); } }
      var c = F[box.getAttribute('data-f')]; if (c) grad(box, c);
    });
  }

  /* ---------- pagina di una sezione ---------- */
  function section() {
    var id = forumId(), c = F[id], list = $('.forum');
    if (!c || !list || $('.tc-sec')) return;
    var crumbs = $$('ul.nav li'), name = txt(crumbs[crumbs.length - 1]) || txt($('.forum .mtitle'));
    var d = splitDesc((store('desc') || {})[id] || ''), w = W[c[3]] || ['', '', '', 0];
    var h = '<div class="tc-sec-img"><i style="background-image:url(\'' + U(c[0], 760) + '\')"></i></div><div class="tc-sec-body">';
    h += '<span class="tc-kick">' + esc(w[0]) + '</span><h1>' + esc(name) + '</h1>';
    if (d[0]) h += '<p>' + esc(d[0]) + '</p>';
    if (d[1].length) h += '<p class="tc-card-cities">' + d[1].map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</p>';
    h += '</div><div class="tc-sec-band"></div>';
    var s = el('section', 'tc-sec', h); grad(s, c);
    var at = $('.navsub.top') || list;
    at.parentNode.insertBefore(s, at);
  }

  /* ---------- discussioni: post ---------- */
  function post(li, c, game) {
    if (li.classList.contains('tc-p')) return;
    var t = li.querySelector(':scope > table'); if (!t) return;
    var nickA = $('.nick a', t), nick = txt(nickA);
    var av = $('.details .avatar img', t);
    var epithet = txt($('.u_title', t));
    var group = txt($('.u_group dd', t)), posts = txt($('.u_posts dd', t));
    var when = txt($('.title2.top .when', t)).replace(/inviato il/i, '').trim();
    var body = $('table.color', t);
    var tools = $$('.title2.top .mini_buttons, .title2.bottom .mini_buttons, .title2.bottom .rt', t);
    if (!body) return;
    var w = el('div', 'tc-post');
    var h = '<div class="tc-ps"><div class="tc-arch-p"><i' + (av ? ' style="background-image:url(\'' + esc(av.src) + '\')"' : '') + '></i></div>';
    h += nickA ? '<a class="tc-pn" href="' + esc(nickA.getAttribute('href')) + '">' + esc(nick) + '</a>' : '<span class="tc-pn">' + esc(nick || 'ospite') + '</span>';
    if (group) h += '<small>' + esc(group) + '</small>';
    h += '</div><div class="tc-pm">';
    if (game) h += '<div class="tc-band"><b>' + esc(epithet || nick) + '</b></div>';
    h += '<div class="tc-pt"></div></div>';
    if (game && c[0]) h += '<div class="tc-mood" aria-hidden="true"><i style="background-image:url(\'' + U(c[0], 160) + '\');background-position:20% 50%"></i><i style="background-image:url(\'' + U(c[0], 160) + '\');background-position:55% 30%"></i><i style="background-image:url(\'' + U(c[0], 160) + '\');background-position:85% 70%"></i></div>';
    h += '<div class="tc-pf">' + (when ? '<span>' + esc(when) + '</span>' : '') + (group ? '<span class="tc-chip">' + esc(group) + '</span>' : '') + (posts ? '<span>' + esc(posts) + ' messaggi</span>' : '') + '<span class="tc-tools"></span></div>';
    w.innerHTML = h; grad(w, c);
    $('.tc-pt', w).appendChild(body);
    var box = $('.tc-tools', w);
    tools.forEach(function (x) { box.appendChild(x); });
    li.appendChild(w); li.classList.add('tc-p');
  }
  function topic() {
    var id = forumId(), c = F[id] || [null, N[0], N[1], ''], w = W[c[3]] || ['', '', '', 0], game = !!w[3];
    /* anteprima: con #tc-game nell'indirizzo un post fuori gioco si vede come una giocata della Corte della Notte */
    if (!game && location.hash === '#tc-game') { c = F['65123166']; w = W.prythian; game = true; }
    B.classList.add(game ? 'tc-game' : 'tc-ooc');
    var mt = $('.topic .mtitle');
    if (mt && !$('.tc-tkick', mt)) {
      var crumbs = $$('ul.nav li'), sec = txt(crumbs[crumbs.length - 1]);
      mt.insertBefore(el('span', 'tc-kick tc-tkick', esc((w[0] ? w[0] + ' ✦ ' : '') + sec)), mt.firstChild);
    }
    $$('.topic li.post').forEach(function (li) { post(li, c, game); });
  }

  /* ---------- piede ---------- */
  function foot() {
    var box = $('.container'); if (!box || $('.tc-foot')) return;
    box.appendChild(el('div', 'tc-foot', '<b>tre cieli</b>gdr play by forum nel maasverse ✦ storia e personaggi originali<br>skin e codice di skylark ✦ foto in bianco e nero da <a href="https://unsplash.com" target="_blank" rel="noopener">unsplash</a>'));
  }

  function run() {
    rail();
    if (B.id === 'board') board();
    if (B.id === 'forum') section();
    if (B.id === 'topic') topic();
    foot();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', run); else run();
})();
