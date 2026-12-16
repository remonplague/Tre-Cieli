/* Tre Cieli - motore della skin (dal prototipo "Atlante dei tre cieli"). Codice di Skylark. Tutti i diritti riservati.
   Legge i dati veri di ForumFree (sezioni, ultimi messaggi, discussioni, post, profili) e li impagina come nel prototipo.
   I contenuti scritti dallo staff (stanotte, notizie, velo, varchi, stelle, legami) arrivano dal riquadro homepage. */
(function () {
'use strict';
if (window.__tcCieli) return; window.__tcCieli = 1;
const D = window.TC_DATA; if (!D) return;
const { U, CL, W, S, ICON, INCR, BOND_LBL } = D;
const d = document, html = d.documentElement;
const $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const tx = e => e ? e.textContent.replace(/[\u00ad\u200b]/g, '').replace(/\s+/g, ' ').trim() : '';
const WORLDS = ['ataraxia', 'midgard', 'iphraxia'];
const store = {
 get(k, ttl) { try { const v = JSON.parse(localStorage.getItem('tc2:' + k)); if (!v) return null; if (ttl && Date.now() - v.t > ttl) return null; return v.v; } catch (e) { return null; } },
 set(k, v) { try { localStorage.setItem('tc2:' + k, JSON.stringify({ t: Date.now(), v })); } catch (e) {} }
};
const sp = '<span class="sp l">✦</span><span class="sp r">✦</span>';
let curW = 'soglia';
const setW = w => { html.dataset.w = w; };

/* ---------- configurazione dello staff (riquadro homepage, ricordata per le altre pagine) ---------- */
function readCfg() {
 const box = $('#tc-cfg'); let cfg = null;
 if (box) {
  /* ForumFree a volte infila trattini morbidi (&shy;) o spazi invisibili nei valori: si tolgono prima di leggerli */
  const A = (el, k) => (el.getAttribute('data-' + k) || '').replace(/[\u00ad\u200b\u200c\u200d\ufeff]/g, '').trim();
  cfg = { tonight: {}, news: [], velo: 3, incr: [], varchi: [], stars: {}, bonds: [], feed: [], banners: [], staff: [] };
  $$('[data-stanotte]', box).forEach(e => { cfg.tonight[A(e, 'stanotte')] = [A(e, 'titolo'), e.innerHTML.trim()]; });
  $$('[data-notizia]', box).forEach(e => cfg.news.push([A(e, 'notizia'), e.innerHTML.trim()]));
  const v = $('[data-velo]', box); if (v) cfg.velo = Math.max(0, Math.min(7, +A(v, 'velo') || 0));
  $$('[data-incrinatura]', box).forEach(e => cfg.incr.push(e.innerHTML.trim()));
  $$('[data-varco]', box).forEach(e => cfg.varchi.push({ pos: A(e, 'varco'), t: A(e, 'titolo'), d: e.innerHTML.trim(), who: A(e, 'chi').split(',').map(x => x.trim()).filter(Boolean), go: A(e, 'href') }));
  $$('[data-stella]', box).forEach(e => { const k = A(e, 'stella'); cfg.stars[k] = { n: A(e, 'nome'), ep: A(e, 'epiteto'), w: A(e, 'mondo') || 'ataraxia', s: A(e, 'sezione'), r: A(e, 'razza'), img: A(e, 'img'), p: A(e, 'giocatore'), x: +A(e, 'x') || 500, y: +A(e, 'y') || 300, m: +A(e, 'grandezza') || 5, msg: +A(e, 'messaggi') || 0, href: A(e, 'href'), bio: e.innerHTML.trim() }; });
  $$('[data-legame]', box).forEach(e => { const p = A(e, 'legame').split(',').map(x => x.trim()); cfg.bonds.push([p[0], p[1], A(e, 'tipo') || 'alleati', e.textContent.trim()]); });
  $$('[data-esempio]', box).forEach(e => cfg.feed.push([A(e, 'esempio'), e.textContent.trim(), A(e, 'dove'), A(e, 'quando'), A(e, 'href')]));
  $$('[data-banner]', box).forEach(e => cfg.banners.push([A(e, 'banner'), A(e, 'href'), A(e, 'titolo')]));
  $$('[data-staff]', box).forEach(e => cfg.staff.push([A(e, 'staff'), A(e, 'ruolo'), A(e, 'img'), A(e, 'href')]));
  store.set('cfg', { velo: cfg.velo, varchi: cfg.varchi.filter(x => x.pos !== 'C').length, stars: cfg.stars });
 }
 const mem = store.get('cfg') || {};
 if (!cfg) cfg = { velo: mem.velo != null ? mem.velo : 3, varchiN: mem.varchi != null ? mem.varchi : 3, stars: mem.stars || null, tonight: {}, news: [], incr: [], varchi: [], bonds: [], feed: [], banners: [], staff: [] };
 if (!cfg.stars || !Object.keys(cfg.stars).length) cfg.stars = D.CH;
 if (!cfg.bonds.length) cfg.bonds = D.BONDS;
 if (!cfg.varchi.length) cfg.varchi = D.VARCHI.map(v => ({ pos: v.c ? 'C' : '', at: v.at, t: v.t, d: v.d, who: v.who, go: v.go }));
 if (!cfg.incr.length) cfg.incr = INCR;
 if (!Object.keys(cfg.tonight).length) cfg.tonight = D.TONIGHT;
 if (!cfg.news.length) cfg.news = [['16 dicembre', 'Il velo si incrina ancora: è aperto l’evento <i>La notte dell’Incrinatura</i>, in tutti e tre i cieli.'], ['12 dicembre', 'Aperte le prenotazioni dei volti. Una stella per cielo: al massimo un personaggio per mondo.']];
 if (cfg.varchiN == null) cfg.varchiN = cfg.varchi.filter(x => x.pos !== 'C').length;
 return cfg;
}
let CFG = null;
const CH = () => CFG.stars;

/* ---------- utenti e avatar (API di ForumFree, tenuti un giorno) ---------- */
const users = {};
function userCache(id) { if (users[id]) return users[id]; const u = store.get('u' + id, 864e5); if (u) users[id] = u; return u; }
function loadUsers(ids) {
 ids = [...new Set(ids.filter(Boolean).map(String))].filter(id => !userCache(id));
 if (!ids.length) return Promise.resolve();
 const chunks = []; for (let i = 0; i < ids.length; i += 40) chunks.push(ids.slice(i, i + 40));
 return Promise.all(chunks.map(ch => fetch('/api.php?mid=' + ch.join(','), { credentials: 'same-origin' }).then(r => r.json()).catch(() => ({})))).then(res => {
  res.forEach(o => Object.keys(o || {}).forEach(k => { const u = o[k]; if (/^m\d+/.test(k) && u && u.id) { const v = { id: String(u.id), n: u.nickname || '', a: u.avatar || '', g: (u.group && (u.group.name || u.group.class)) || '', gc: (u.group && u.group.class) || '' }; users[v.id] = v; store.set('u' + v.id, v); } }));
 });
}
const midOf = a => { const m = a && ((a.className || '').match(/user(\d+)/) || (a.getAttribute('href') || '').match(/MID=(\d+)/)); return m ? m[1] : ''; };
function ava(id, name, w, cls = '', world = 'soglia') {
 const u = userCache(id), src = u && u.a;
 if (src) return `<span class="pt ${CL[world] || 'cS'} ${cls}"><img src="${esc(src)}" alt="${esc(name || u.n)}" loading="lazy"></span>`;
 return `<span class="pt ${CL[world] || 'cS'} ${cls} noimg" title="${esc(name || '')}"><b>${esc((name || (u && u.n) || '✦').trim().charAt(0).toUpperCase())}</b></span>`;
}

/* ---------- date e tempi di ForumFree ---------- */
function parseWhen(s) {
 s = String(s || '').trim(); if (!s) return null; const now = new Date();
 let m = s.match(/(oggi|ieri)[^\d]*(\d{1,2}):(\d{2})/i);
 if (m) { const t = new Date(now); if (/ieri/i.test(m[1])) t.setDate(t.getDate() - 1); t.setHours(+m[2], +m[3], 0, 0); return t; }
 m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})(?:[^\d]+(\d{1,2}):(\d{2}))?/);
 if (m) { const y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; return new Date(y, +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)); }
 const t = Date.parse(s); return isNaN(t) ? null : new Date(t);
}
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
function ago(t) {
 if (!t) return ''; const s = (Date.now() - t) / 1000;
 if (s < 90) return 'adesso'; if (s < 3600) return Math.round(s / 60) + ' min'; if (s < 86400) return Math.round(s / 3600) + (Math.round(s / 3600) === 1 ? ' ora' : ' ore');
 if (s < 172800) return 'ieri'; if (s < 604800) return Math.round(s / 86400) + ' giorni'; if (s < 1209600) return 'la scorsa settimana';
 return t.getDate() + ' ' + MESI[t.getMonth()].slice(0, 3) + (t.getFullYear() !== new Date().getFullYear() ? ' ' + t.getFullYear() : '');
}
const agoFa = t => { const a = ago(t); return /^(adesso|ieri|la scorsa)/.test(a) || /\d{4}$/.test(a) || /^\d+ [a-z]{3}$/.test(a) ? a : a + ' fa'; };

/* ---------- mondo di una sezione ---------- */
const CAT_W = {};
function worldOf(fid) { const s = S[fid]; if (s) return s.w; return CAT_W[fid] || 'soglia'; }
function secInfo(fid, live) {
 const s = S[fid] || {}; live = live || {};
 return { id: fid, n: live.n || s.n || '', d: s.d || live.d || '', pl: s.pl || live.pl || '', img: s.img || W[worldOf(fid)] && W[worldOf(fid)].img || '1471279242033-069fff896a57', q: s.q || '', w: worldOf(fid) };
}

/* ---------- foto e ritratti ---------- */
const ph = (id, w = 900, cls = '') => `<span class="ph ${cls}"><img src="${/^https?:/.test(id) ? esc(id) : U(id, w)}" alt="" loading="lazy"></span>`;
const ptc = (k, w = 200, cls = '') => { const c = CH()[k]; if (!c) return ''; return `<span class="pt ${CL[c.w]} ${cls}"><img src="${/^https?:/.test(c.img) ? esc(c.img) : U(c.img, w)}" alt="${esc(c.n)}" loading="lazy"></span>`; };
const ic = (k, s = 30) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">${ICON[k] || ''}</svg>`;

/* ---------- radice della skin ---------- */
const root = d.createElement('div'); root.id = 'tc';
const toast = (() => { const t = d.createElement('div'); t.className = 'toast'; root.appendChild(t); let h; return m => { t.innerHTML = m; t.classList.add('show'); clearTimeout(h); h = setTimeout(() => t.classList.remove('show'), 3800); }; })();

/* ===================== CORNICE: cielo, barra, finestre, almanacco ===================== */
let Sky = { launch() {} };
function skyLayers() {
 root.insertAdjacentHTML('afterbegin', '<canvas id="sky" aria-hidden="true"></canvas><div class="aura" aria-hidden="true"></div><div class="aura b" aria-hidden="true"></div><svg class="engr" viewBox="-500 -500 1000 1000" aria-hidden="true" id="engr"></svg><div class="grain" aria-hidden="true"></div>');
 let s = '<g fill="none" stroke="#dcc28a" stroke-width=".8">';
 [110, 190, 260, 330, 400, 470].forEach((r, i) => s += `<circle r="${r}"${i % 2 ? ' stroke-dasharray="2 6"' : ''}/>`);
 for (let a = 0; a < 360; a += 15) { const t = a * Math.PI / 180; s += `<line x1="${Math.cos(t) * 110}" y1="${Math.sin(t) * 110}" x2="${Math.cos(t) * (a % 45 ? 400 : 470)}" y2="${Math.sin(t) * (a % 45 ? 400 : 470)}"/>`; }
 for (let a = 0; a < 360; a += 3) { const t = a * Math.PI / 180, l = a % 15 ? 462 : 452; s += `<line x1="${Math.cos(t) * l}" y1="${Math.sin(t) * l}" x2="${Math.cos(t) * 470}" y2="${Math.sin(t) * 470}"/>`; }
 s += '<ellipse rx="400" ry="150" transform="rotate(-23)"/><ellipse rx="330" ry="330" cx="40" cy="-30" stroke-dasharray="1 5"/></g>';
 $('#engr', root).innerHTML = s;
 const c = $('#sky', root), x = c.getContext('2d'); let w, h, dpr, stars = [], rain = [], emb = [], shoot = [], mix = { a: 0, m: 0, i: 0 }, last = 0, next = 3000;
 function size() {
  dpr = Math.min(1.6, devicePixelRatio || 1); w = innerWidth; h = innerHeight; c.width = w * dpr; c.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = Math.round(w * h / 4600);
  stars = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() ** 3 * 1.5 + .25, a: Math.random() * .55 + .15, s: Math.random() * 1.8 + .4, p: Math.random() * 6.3 }));
  rain = Array.from({ length: Math.round(w / 9) }, () => ({ x: Math.random() * w * 1.2, y: Math.random() * h, l: 10 + Math.random() * 22, v: 9 + Math.random() * 8 }));
  emb = Array.from({ length: Math.round(w / 16) }, () => newEmb(true));
 }
 function newEmb(any) { return { x: Math.random() * w, y: any ? Math.random() * h : h + 10, v: .3 + Math.random() * .8, d: Math.random() * 6.3, r: .6 + Math.random() * 1.8, g: Math.random() < .55 }; }
 function launch(big) { const sx = Math.random() * w * .7 + w * .15, sy = Math.random() * h * .3; shoot.push({ x: sx, y: sy, vx: (Math.random() < .5 ? -1 : 1) * (6 + Math.random() * 4) * (big ? 1.4 : 1), vy: 3 + Math.random() * 2, life: 1, big }); }
 function frame(t) {
  const dt = Math.min(50, t - last || 16); last = t;
  const W0 = html.dataset.w; const tg = { a: W0 === 'ataraxia' ? 1 : 0, m: W0 === 'midgard' ? 1 : 0, i: W0 === 'iphraxia' ? 1 : 0 };
  for (const k in mix) mix[k] += (tg[k] - mix[k]) * .025;
  x.clearRect(0, 0, w, h);
  const sy = scrollY * .04, starA = 1 - mix.m * .45;
  for (const s of stars) { const tw = .55 + .45 * Math.sin(t / 1000 * s.s + s.p); let y = (s.y - sy * s.r) % h; if (y < 0) y += h; x.globalAlpha = s.a * tw * starA * (1 + mix.a * .5); x.fillStyle = '#eee7da'; x.beginPath(); x.arc(s.x, y, s.r * (1 + mix.a * .25), 0, 6.3); x.fill(); }
  if (mix.m > .02) { x.strokeStyle = '#ff5a6c'; x.lineWidth = 1; for (const q of rain) { q.y += q.v * dt / 16; q.x -= q.v * .18 * dt / 16; if (q.y > h) { q.y = -q.l; q.x = Math.random() * w * 1.2; } x.globalAlpha = mix.m * .22; x.beginPath(); x.moveTo(q.x, q.y); x.lineTo(q.x + q.l * .18, q.y - q.l); x.stroke(); } }
  if (mix.i > .02) { for (const e of emb) { e.y -= e.v * dt / 16; e.d += .02; e.x += Math.sin(e.d) * .35; if (e.y < -10) Object.assign(e, newEmb(false)); const f = .5 + .5 * Math.sin(t / 180 + e.d * 3); x.globalAlpha = mix.i * (.25 + .55 * f) * Math.min(1, e.y / h * 1.6); x.fillStyle = e.g ? '#7ee0a8' : '#ffc76e'; x.shadowColor = x.fillStyle; x.shadowBlur = 8; x.beginPath(); x.arc(e.x, e.y, e.r, 0, 6.3); x.fill(); } x.shadowBlur = 0; }
  next -= dt; if (next < 0) { launch(false); next = (2500 + Math.random() * 5000) / (.35 + mix.a * 1.4); }
  for (let i = shoot.length - 1; i >= 0; i--) { const s = shoot[i]; s.x += s.vx * dt / 16; s.y += s.vy * dt / 16; s.life -= (s.big ? .007 : .014) * dt / 16; if (s.life <= 0) { shoot.splice(i, 1); continue; } const L = s.big ? 22 : 14; const g = x.createLinearGradient(s.x, s.y, s.x - s.vx * L, s.y - s.vy * L); g.addColorStop(0, 'rgba(255,248,232,' + s.life + ')'); g.addColorStop(1, 'rgba(255,248,232,0)'); x.globalAlpha = 1; x.strokeStyle = g; x.lineWidth = s.big ? 2.2 : 1.3; x.beginPath(); x.moveTo(s.x, s.y); x.lineTo(s.x - s.vx * L, s.y - s.vy * L); x.stroke(); }
  x.globalAlpha = 1; if (!RM) requestAnimationFrame(frame);
 }
 size(); addEventListener('resize', size); requestAnimationFrame(frame);
 Sky = { launch };
}

/* ---------- menu di ForumFree letti dalla barra originale ---------- */
function ffMenu() {
 const mw = $('.Fixed .menuwrap') || $('.menuwrap:not(.Ghost)') || $('.menuwrap');
 const out = { me: null, account: [], msg: null, msgs: [], disc: [], notif: null, admin: [], mod: [], users: [] };
 if (!mw) return out;
 $$(':scope > ul > li', mw).forEach((li, i) => {
  const a = $(':scope > a', li), t = tx(a).toLowerCase();
  const sub = $$(':scope > ul a', li).map(x => ({ t: tx(x), h: x.getAttribute('href') || '#', el: x, tg: x.getAttribute('target') }));
  if (a && /\buser\d+/.test(a.className) && !out.me) { out.me = { id: midOf(a), n: tx($('.nick', a)) || tx(a), a: ($('.avatar img', a) || {}).src || '', h: a.getAttribute('href') }; out.account = sub; return; }
  if (/messenger/.test(t)) { out.msg = a; out.msgs = sub; return; }
  if (/^discussioni/.test(t)) { out.disc = sub; return; }
  if (/notific/.test(t)) { out.notif = a; return; }
  if (/amministraz/.test(t)) { out.admin = sub; return; }
  if (/moderaz/.test(t)) { out.mod = sub; return; }
  if ($('a[href*="act=Members"]', li)) out.users = sub;
 });
 return out;
}
let ME = null, MENU = null;
const num = a => { const m = tx(a).match(/\d+/); return m ? +m[0] : 0; };

function bar() {
 const msgN = MENU.msg ? num(MENU.msg) : 0, notN = MENU.notif ? num(MENU.notif) : 0;
 const b = d.createElement('header'); b.className = 'cbar';
 b.innerHTML = `<a class="brand" href="/" aria-label="Tre Cieli, home"><svg viewBox="0 0 34 30" aria-hidden="true"><g fill="none" stroke-width="1"><circle cx="11" cy="18.5" r="9" style="stroke:var(--A)"/><circle cx="17" cy="10.5" r="9" style="stroke:var(--M)"/><circle cx="23" cy="18.5" r="9" style="stroke:var(--I)"/></g><path d="M17 1 L17.6 8 L16.4 14 L17.5 21 L16.6 29" stroke="#fff6e8" stroke-width=".9" fill="none" style="filter:drop-shadow(0 0 2px #fff)"/></svg><span><b>Tre Cieli</b><i>un velo che si incrina</i></span></a>
 <nav class="mn" aria-label="Navigazione"><a href="/" data-nav="home">Il velo</a><a href="/#cielo/ataraxia" data-nav="ataraxia" class="cA"><span class="wd"></span>Ataraxia</a><a href="/#cielo/midgard" data-nav="midgard" class="cM"><span class="wd"></span>Midgard</a><a href="/#cielo/iphraxia" data-nav="iphraxia" class="cI"><span class="wd"></span>Iphraxia</a><a href="/#guida" data-nav="guida">Guida</a></nav>
 <div class="icons">
  <button class="ib" type="button" data-pop="cerca" aria-label="Cerca (Ctrl K)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/></svg></button>
  <button class="ib" type="button" data-pop="sussurri" aria-label="Sussurri (tagboard)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M4 5h16v11h-9l-5 4v-4H4z"/><path d="M12 8.2l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="currentColor" stroke="none"/></svg></button>
  <button class="ib" type="button" data-pop="messaggi" aria-label="Messaggi privati"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="1.5"/><path d="M3.5 7 12 13l8.5-6"/></svg>${msgN ? `<span class="n">${msgN}</span>` : ''}</button>
  <button class="ib" type="button" data-pop="notifiche" aria-label="Notifiche"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 21h4"/></svg><span class="n" id="tc-notn"${notN ? '' : ' hidden'}>${notN || ''}</span></button>
  <span class="sep"></span>
  <button class="ib acc" type="button" data-pop="account" aria-label="Il tuo account"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="9" r="3.6"/><path d="M5 20c1.2-3.6 4-5.4 7-5.4s5.8 1.8 7 5.4"/></svg></button>
 </div>`;
 root.appendChild(b);
 ['cerca', 'sussurri', 'messaggi', 'notifiche', 'account'].forEach(k => { const p = d.createElement('div'); p.className = 'cpop'; p.id = 'pop-' + k; p.setAttribute('role', 'dialog'); root.appendChild(p); });
}
const DOT = { attive: '✦', popolari: '✧', iscrizion: '◈', notific: '◉', lette: '✓', discussioni: '✦', messaggi: '✉' };
function linkRows(list, cls = 'cS') {
 return list.filter(l => l.t).map((l, i) => { const k = Object.keys(DOT).find(x => l.t.toLowerCase().includes(x)); return `<a class="crow ${cls}" href="${/^javascript:/i.test(l.h) ? '#' : esc(l.h)}"${l.tg ? ' target="_blank" rel="noopener"' : ''} data-ff="${i}"><span class="dot">${k ? DOT[k] : '✦'}</span><div><b>${esc(l.t)}</b></div></a>`; }).join('');
}
function menuLinks(list) { return list.filter(l => l.t).map((l, i) => `<a href="${/^javascript:/i.test(l.h) ? '#' : esc(l.h)}"${l.tg ? ' target="_blank" rel="noopener"' : ''} data-ff="${i}">${esc(l.t)} <span>→</span></a>`).join(''); }
function wireFF(box, list) { $$('[data-ff]', box).forEach(a => { const l = list[+a.dataset.ff]; if (l && /^javascript:/i.test(l.h)) a.addEventListener('click', e => { e.preventDefault(); l.el.click(); }); }); }
let SEARCH_IDX = [];
function pops() {
 /* cerca */
 const pc = $('#pop-cerca', root);
 pc.innerHTML = `<h4>Cerca tra i tre cieli <small>Ctrl K</small></h4><form id="tc-sf"><input name="q" placeholder="Un nome, un luogo, una giocata…" autocomplete="off"></form><div class="hint">Suggeriti</div><div id="tc-sres"></div>`;
 const res = $('#tc-sres', pc), inp = $('input', pc);
 /* oltre a luoghi, stelle e guida, cerca tra i titoli delle discussioni (dall'API di ForumFree, tenuti 10 minuti) */
 let TIDX = null;
 const dec = x => { const t = d.createElement('textarea'); t.innerHTML = x || ''; return t.value; };
 const loadT = () => { if (TIDX) return Promise.resolve(TIDX); const hit = store.get('tidx', 6e5); if (hit) return Promise.resolve(TIDX = hit);
  return Promise.all(Object.keys(S).map(f => fetch('/api.php?f=' + f + '&cookie=1', { credentials: 'same-origin' }).then(r => r.json()).then(j => (j.threads || []).map(x => ({ t: dec(x.title), s: (worldOf(f) === 'soglia' ? 'discussione · ' : 'giocata · ') + S[f].n, h: '/?t=' + x.id, cls: CL[worldOf(f)] }))).catch(() => [])))
   .then(all => { TIDX = [].concat(...all); store.set('tidx', TIDX); return TIDX; }); };
 const draw = q => {
  q = (q || '').toLowerCase().trim();
  const pool = q ? SEARCH_IDX.concat(TIDX || []) : SEARCH_IDX;
  const items = pool.filter(it => !q || it.t.toLowerCase().includes(q) || (it.s || '').toLowerCase().includes(q)).slice(0, 7);
  res.innerHTML = items.map(it => `<a class="crow ${it.cls}" href="${esc(it.h)}">${it.pt || '<span class="dot">✦</span>'}<div><b>${esc(it.t)}</b><span>${esc(it.s)}</span></div></a>`).join('') || `<p class="hint" style="margin:6px 4px">Nessun nome, luogo o giocata con queste parole.</p>`;
 };
 inp.addEventListener('input', () => draw(inp.value));
 $('#tc-sf', pc).addEventListener('submit', e => { e.preventDefault(); const a = $('a', res); if (a) location.href = a.href; });
 pc.addEventListener('tc-open', () => { draw(inp.value); loadT().then(() => draw(inp.value)); });
 /* sussurri: la tagboard di ForumFree, se attiva */
 const tag = $('#tagboard') || $('.tag');
 const ps = $('#pop-sussurri', root);
 ps.innerHTML = `<h4>Sussurri <small>la tagboard</small></h4>`;
 if (tag) { const w = d.createElement('div'); w.className = 'tc-tag'; ps.appendChild(w); w.appendChild(tag); }
 else ps.insertAdjacentHTML('beforeend', `<div class="wh"><p><b>Il velo</b>La tagboard non è ancora attiva. Quando lo staff la accende in ForumFree, i sussurri compaiono qui.</p></div>${$('body.admin') ? '<div class="cmenu"><a href="https://www.forumfree.it/?act=modforum&cid=1089904">Attivala dal pannello <span>→</span></a></div>' : ''}`);
 /* messaggi */
 const pm = $('#pop-messaggi', root), msgN = MENU.msg ? num(MENU.msg) : 0;
 pm.innerHTML = `<h4>Messaggi <small>${msgN ? msgN + ' non letti' : 'il Messenger'}</small></h4>${linkRows(MENU.msgs.length ? MENU.msgs : [{ t: 'Visualizza messaggi', h: MENU.msg ? MENU.msg.getAttribute('href') : '#' }])}`;
 wireFF(pm, MENU.msgs);
 /* notifiche */
 const pn = $('#pop-notifiche', root);
 pn.innerHTML = `<h4>Notifiche <small>stanotte</small></h4><div id="tc-turns"></div>${MENU.notif ? '<a class="crow cS" href="#" id="tc-ffnot"><span class="dot">◉</span><div><b>Le notifiche di ForumFree</b><span>risposte, citazioni, iscrizioni</span></div></a>' : ''}${MENU.disc.length ? '<div class="hint">Discussioni</div>' + linkRows(MENU.disc) : ''}`;
 wireFF(pn, MENU.disc);
 const fn = $('#tc-ffnot', pn); if (fn) fn.addEventListener('click', e => { e.preventDefault(); closePops(); MENU.notif.click(); });
 /* account */
 const pa = $('#pop-account', root);
 if (ME) {
  pa.innerHTML = `<h4>Il tuo account <small>${esc(ME.n)}</small></h4><div class="chars"><a href="${esc(ME.h)}" class="cS on"><span class="pt cS"><img src="${esc(ME.a)}" alt=""></span>${esc(ME.n)}</a></div>
   <div class="cmenu"><a href="${esc(ME.h)}">Il mio profilo <span>→</span></a>${menuLinks(MENU.account)}</div>
   ${MENU.users.length ? '<div class="hint">Utenti</div><div class="cmenu">' + menuLinks(MENU.users.map(x => x)) + '<a href="/?act=Online">Chi è online <span>→</span></a></div>' : ''}
   ${MENU.mod.length ? '<div class="hint">Moderazione</div><div class="cmenu tc-mod">' + menuLinks(MENU.mod) + '</div>' : ''}
   ${MENU.admin.length ? '<div class="hint">Amministrazione</div><div class="cmenu tc-adm">' + menuLinks(MENU.admin) + '</div>' : ''}`;
  wireFF($('.cmenu', pa), MENU.account);
 } else pa.innerHTML = `<h4>Benvenuto <small>ospite</small></h4><div class="cmenu"><a href="/?act=Login">Accedi <span>→</span></a><a href="https://accounts.forumfree.it/?act=Reg&cid=1089904">Registrati <span>→</span></a></div>`;
 /* apertura e chiusura */
 $$('.ib', root).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const p = $('#pop-' + b.dataset.pop, root), was = p.classList.contains('show'); closePops(); if (!was) { p.classList.add('show'); b.classList.add('open'); p.dispatchEvent(new Event('tc-open')); const i = $('input', p); if (i) setTimeout(() => i.focus(), 60); } }));
 d.addEventListener('click', e => { if (!e.target.closest('.cpop')) closePops(); });
 addEventListener('keydown', e => { if (e.key === 'Escape') closePops(); if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('[data-pop=cerca]', root).click(); } });
}
function closePops() { $$('.cpop', root).forEach(p => p.classList.remove('show')); $$('.ib', root).forEach(b => b.classList.remove('open')); }

/* ---------- almanacco, turno, ingresso ---------- */
function moonPhase(dt = new Date()) { const syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14); const p = (((dt - ref) / 864e5) / syn) % 1; return (p + 1) % 1; }
function moonSVG(p, sz = 44) {
 const k = Math.cos(2 * Math.PI * p), rx = Math.abs(k) * 50, wax = p < .5;
 const lit = wax ? `M50 0 A50 50 0 0 1 50 100 A${rx} 50 0 0 ${k > 0 ? 0 : 1} 50 0` : `M50 0 A50 50 0 0 0 50 100 A${rx} 50 0 0 ${k > 0 ? 1 : 0} 50 0`;
 return `<svg class="moon" viewBox="-4 -4 108 108" width="${sz}" height="${sz}"><circle cx="50" cy="50" r="50" fill="rgba(238,231,218,.08)" stroke="rgba(238,231,218,.3)" stroke-width="2"/><path d="${lit}" fill="#efe6d2" style="filter:drop-shadow(0 0 6px rgba(255,240,210,.6))"/></svg>`;
}
const moonTxt = p => { const il = Math.round((1 - Math.cos(2 * Math.PI * p)) / 2 * 100); return il < 3 ? 'luna nuova' : il > 97 ? 'luna piena' : `luna ${il}% ${p < .5 ? 'crescente' : 'calante'}`; };
const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
function almanac() {
 const a = d.createElement('div'); a.className = 'alm'; a.id = 'alm'; root.appendChild(a);
 const draw = () => { const t = new Date(), p = moonPhase(t); a.innerHTML = `${moonSVG(p, 16)}<b>${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}</b><i>✦</i><span>${moonTxt(p)}</span><i class="x">✦</i><span class="x">velo ${ROMAN[CFG.velo] || CFG.velo} di VII</span><i class="x">✦</i><span class="x">${CFG.varchiN} ${CFG.varchiN === 1 ? 'varco aperto' : 'varchi aperti'}</span>`; };
 draw(); setInterval(draw, 20000);
}
/* tocca a te: discussioni di gioco aperte da te dove l'ultimo messaggio non è tuo (tenuto 10 minuti) */
function turns() {
 if (!ME || !ME.id) return;
 const show = list => {
  const box = $('#tc-turns', root); if (box) box.innerHTML = list.slice(0, 4).map(t => `<a class="crow ${CL[t.w]}" href="/?t=${t.id}#lastpost"><span class="dot">✦</span><div><b>Tocca a te</b><span><em>${esc(t.t)}</em> · ${esc(t.ln)} ha risposto</span></div></a>`).join('');
  const n = $('#tc-notn', root); if (n && list.length) { n.hidden = false; n.textContent = (+n.textContent || 0) + list.length; }
  if (!list.length) return; const t = list[0];
  const c = d.createElement('a'); c.className = 'turn'; c.href = '/?t=' + t.id + '#lastpost'; c.style.setProperty('--A', `var(--${CL[t.w][1]})`);
  c.innerHTML = `${ava(ME.id, ME.n, 80, '', t.w)}<span>Tocca a te ✦ <em>${esc(t.t)}</em></span>`; root.appendChild(c);
 };
 const hit = store.get('turns' + ME.id, 6e5); if (hit) return show(hit);
 const ids = Object.keys(S).filter(k => S[k].w !== 'soglia' || k === '65123184' || k === '65123185');
 Promise.all(ids.map(f => fetch('/api.php?f=' + f + '&cookie=1', { credentials: 'same-origin' }).then(r => r.json()).then(j => (j.threads || []).map(x => ({ f, x }))).catch(() => []))).then(all => {
  const list = [].concat(...all).filter(o => { const i = o.x.info || {}; return String((i.start || {}).id) === ME.id && String((i.last || {}).id) !== ME.id && (i.status || 'open') !== 'closed'; })
   .map(o => ({ id: o.x.id, t: (o.x.title || '').replace(/&#(\d+);/g, (m, n) => String.fromCharCode(n)).replace(/&amp;/g, '&'), ln: (o.x.info.last || {}).name || '', w: worldOf(o.f), when: Date.parse((o.x.info.last || {}).date) || 0 }))
   .sort((a, b) => b.when - a.when);
  store.set('turns' + ME.id, list); show(list);
 });
}
function intro() {
 let seen = false; try { seen = sessionStorage.getItem('tc-velo') === '1'; } catch (e) {}
 if (seen || location.hash.length > 2) return;
 /* il velo si apre sempre dall'inizio della pagina, anche dopo un ricaricamento */
 try { history.scrollRestoration = 'manual'; } catch (e) {} scrollTo(0, 0);
 const v = d.createElement('div'); v.className = 'intro';
 v.innerHTML = `<div class="half l"></div><div class="half r"></div><div class="veil"><svg viewBox="0 0 120 1000" preserveAspectRatio="none"><path class="halo" vector-effect="non-scaling-stroke" d="M60 0 L63 110 L55 220 L66 330 L57 450 L62 560 L53 680 L63 800 L58 1000"/><path class="core" vector-effect="non-scaling-stroke" d="M60 0 L63 110 L55 220 L66 330 L57 450 L62 560 L53 680 L63 800 L58 1000 M55 220 L38 250 M62 560 L80 590"/></svg></div><div class="it"><div class="k">Tre Cieli</div><h2>Tre mondi.<br><em>Un velo.</em></h2><p>Tocca il velo per attraversarlo</p></div><div class="skip">o premi un tasto qualsiasi</div>`;
 root.appendChild(v);
 const open = () => { if (v.classList.contains('open')) return; v.classList.add('open'); try { sessionStorage.setItem('tc-velo', '1'); } catch (e) {} setTimeout(() => Sky.launch(true), 900); setTimeout(() => v.remove(), 2600); };
 v.addEventListener('click', open); addEventListener('keydown', open, { once: true }); addEventListener('wheel', open, { once: true, passive: true });
}

/* ===================== DATI DELLA PRIMA PAGINA (lista delle sezioni di ForumFree) ===================== */
const CAT2W = { c65123166: 'ataraxia', c65123174: 'midgard', c65123179: 'iphraxia' };
let B = {};
function readBoard(doc = d) {
 const out = {};
 $$('.board > li.skin_tbl[id^=c]', doc).forEach(cat => {
  $$('.big_list > li[id^=f]', cat).forEach(li => {
   const fid = li.id.slice(1), a = $('.bb h3.web a', li), z = $('.zz', li);
   const ems = $$('.yy em', li).map(e => +tx(e).replace(/\D/g, '') || 0);
   const where = z && $('.where a', z), who = z && $('.who a', z), when = z && $('.when', z);
   const ds = tx($('.bb h4.desc', li)).split('✦');
   out[fid] = { id: fid, cat: cat.id, n: tx(a), h: a ? a.getAttribute('href') : '/?f=' + fid, d: (ds[0] || '').trim(), pl: (ds[1] || '').trim(), topics: ems[0] || 0, replies: ems[1] || 0,
    last: where && tx(where) ? { t: where.getAttribute('title') || tx(where), h: where.getAttribute('href'), who: tx(who), mid: midOf(who), when: parseWhen(tx(when)) } : null };
   if (!S[fid]) CAT_W[fid] = CAT2W[cat.id] || 'soglia';
  });
 });
 return out;
}
const worldSecs = w => [...(W[w].secs || []).filter(id => B[id]), ...Object.keys(B).filter(id => !S[id] && CAT_W[id] === w)];
function SI(fid) { const b = B[fid] || {}; const s = secInfo(fid, b); s.live = b; return s; }

/* ===================== HOME ===================== */
function homeHTML() {
 return `<section class="view" data-view="home">
 <header class="hero" data-world="soglia" id="h-hero">
  <div class="bg">${ph('1726711340790-ccaa3ae7e0c9', 1800)}</div>
  <div class="veil" aria-hidden="true"><svg viewBox="0 0 120 1000" preserveAspectRatio="none"><path class="halo" vector-effect="non-scaling-stroke" d="M60 0 L63 90 L55 170 L66 260 L58 330 L61 420 L52 500 L64 580 L57 660 L62 760 L54 850 L60 1000"/><path class="core" vector-effect="non-scaling-stroke" d="M60 0 L63 90 L55 170 L66 260 L58 330 L61 420 L52 500 L64 580 L57 660 L62 760 L54 850 L60 1000 M55 170 L38 205 M58 330 L72 352 M64 580 L84 606 M57 660 L41 690"/></svg></div>
  <div class="hk">GDR play by forum &nbsp;·&nbsp; Maasverse</div>
  <div class="arches" id="arches"></div>
  <h1 class="ttl"><i>tre</i>Cieli</h1>
  <p class="csub">Tre mondi, un velo che si incrina.</p>
  <div class="cmeta"><span>Ataraxia</span><span>✦</span><span>Midgard</span><span>✦</span><span>Iphraxia</span></div>
  <div class="ctas"><a class="btn" href="#" data-goto="p-ataraxia"><span class="st">✦</span> Attraversa il velo</a><a class="btn gh" href="/#guida">Leggi la guida</a></div>
  <div class="cue">scorri</div>
 </header>
 <div class="tonight" id="tonight" data-world="soglia"></div>
 <section class="plate" id="p-forum" data-world="soglia"><div class="wrap ofg"><div class="rv"><div class="k">La soglia del forum</div><h2 class="h2">Prima di <em>attraversare</em></h2><p class="lede">Otto porte per tutto ciò che non è gioco: presentarsi, prenotare un volto, cercare un legame, chiacchierare davanti al fuoco.</p><div class="doors" id="doors"></div></div>
  <aside class="cside rv"><h4>Ultime dal velo <small>in tempo reale</small></h4><ul class="feed" id="feed"></ul><div class="news" id="news"></div></aside></div></section>
 <section class="plate cA" id="p-ataraxia" data-world="ataraxia"><div class="wrap world" id="w-ataraxia"></div></section>
 <section class="plate cM" id="p-midgard" data-world="midgard"><div class="wrap world rev" id="w-midgard"></div></section>
 <section class="plate cI" id="p-iphraxia" data-world="iphraxia"><div class="wrap world" id="w-iphraxia"></div></section>
 <section class="plate cS" id="p-varchi" data-world="soglia"><div class="wrap soglia"><div class="rv"><div class="k">La Soglia</div><h2 class="h2">Dove i cieli<br>si <em>toccano</em></h2><p class="lede">Ogni punto acceso è un Varco aperto: una giocata in cui due mondi si sfiorano. Al centro, dove si toccano tutti e tre, lo staff accende gli eventi di trama.</p><div class="secs mini" id="soglia-secs"></div><div class="meter"><div class="tiny">Lo stato del velo</div><div class="shards" id="shards"></div><p id="shardtxt"></p></div></div><div class="venn rv" id="venn"><div class="ctip" id="vtip"></div></div></div></section>
 <section class="plate" id="p-stelle" data-world="soglia"><div class="wrap rv"><div class="k">Le stelle</div><h2 class="h2">Ogni personaggio è una <em>stella</em>.<br>Ogni legame, una costellazione.</h2><p class="lede">Passa sopra una stella per conoscerla, cliccala per aprire la sua scheda. Le linee dorate attraversano il velo.</p><div class="starmap" id="starmap"></div></div></section>
 <section class="plate" id="p-stato" data-world="soglia" style="min-height:auto"><div class="wrap rv"><div class="k">Il registro</div><h2 class="h2">Lo stato dei <em>tre cieli</em></h2><div class="state" id="state"></div></div></section>
 <footer class="ft"><b>Tre Cieli</b><br>GDR play by forum ispirato al Maasverse · personaggi originali · grafica e codice di Skylark</footer>
 </section>
 <section class="view" data-view="cielo" id="v-cielo"></section><section class="view" data-view="stella" id="v-stella"></section><section class="view" data-view="guida" id="v-guida"></section>`;
}
function arches(box) {
 const a = (k, main) => `<a class="arch ${CL[k]}${main ? ' cmain' : ''}" href="#" data-goto="p-${k}" data-hw="${k}"><span class="fr"></span>${ph(W[k].img, 520)}<b>${W[k].n}</b><small>${W[k].tag}</small>${sp}</a>`;
 $('#arches', box).innerHTML = a('ataraxia') + a('midgard', 1) + a('iphraxia');
 const hero = $('.hero', box); const wish = d.createElement('button'); wish.className = 'wish'; wish.type = 'button'; wish.textContent = '✦ esprimi un desiderio'; hero.appendChild(wish);
 const lines = ['Il tuo desiderio è passato oltre il velo.', 'Una stella ha sentito. Forse risponderà.', 'Desiderio custodito. Non dirlo a nessuno.', 'Stanotte ne sono stati espressi <b>{n}</b>. Il tuo era il più bello.'];
 let n = 11; wish.addEventListener('click', () => { Sky.launch(true); n++; toast(lines[n % lines.length].replace('{n}', n)); });
}
function tonight(box) {
 const p = moonPhase(), t = new Date();
 let s = `<div>${moonSVG(p)}<div><b>Notte del ${t.getDate()} ${MESI[t.getMonth()]}</b><span>Anno I dopo l’Incrinatura · ${moonTxt(p)}</span></div></div>`;
 for (const k of WORLDS) { const v = CFG.tonight[k] || ['', '']; s += `<div class="${CL[k]}"><div class="wk">${W[k].n} · ${esc(v[0])}</div><span>${v[1]}</span></div>`; }
 $('#tonight', box).innerHTML = s;
}
function lastHTML(fid) {
 const l = (B[fid] || {}).last; if (!l) return '<div class="clast none">Nessuna giocata, per ora.</div>';
 return `<div class="clast ${CL[worldOf(fid)]}">${ava(l.mid, l.who, 90, '', worldOf(fid))}<div><b>${esc(l.t)}</b><span>${esc((l.who || '').split(' ')[0])} · ${esc(ago(l.when))}</span></div></div>`;
}
function secRow(fid) { const s = SI(fid), b = B[fid] || {}; return `<a class="sec ${CL[s.w]}" href="${esc(b.h || '/?f=' + fid)}"><span class="ph cth"><img src="${U(s.img, 300)}" alt="" loading="lazy"></span><div><h3>${esc(s.n)}</h3><p>${esc(s.d)}</p><div class="pl">${s.pl ? esc(s.pl) : `${b.topics || 0} giocate · ${(b.topics || 0) + (b.replies || 0)} messaggi`}</div></div>${lastHTML(fid)}</a>`; }
function doors(box) {
 $('#doors', box).innerHTML = D.DOORS.filter(x => B[x[0]]).map(x => { const b = B[x[0]], sub = x[5] ? B[{ '65116527': '65116528', '65123186': '65123187' }[x[0]]] : null; const m = (b.topics || 0) + (b.replies || 0) + (sub ? sub.topics + sub.replies : 0), l = b.last && b.last.when; return `<a class="door" href="${esc(b.h)}">${ic(x[3])}<h3>${esc(x[1])}</h3><p>${esc(x[2])}</p>${x[5] ? `<div class="sub2">${esc(x[5])}</div>` : ''}<div class="tiny">${m ? m + (m === 1 ? ' messaggio' : ' messaggi') + (l ? ' · ' + agoFa(l) : '') : 'ancora in silenzio'}</div></a>`; }).join('');
}
function feed(box) {
 const real = Object.values(B).filter(b => b.last && b.last.when).sort((a, b) => b.last.when - a.last.when).slice(0, 6).map(b => { const w = worldOf(b.id); return `<li class="${CL[w]}"><a href="${esc(b.last.h)}">${ava(b.last.mid, b.last.who, 120, '', w)}<div><b>${esc(b.last.t)}</b><span>${esc((b.last.who || '').split(' ')[0])} · <em>${esc(SI(b.id).n)}</em> · ${esc(ago(b.last.when))}</span></div></a></li>`; });
 if (real.length < 3) { const ex = (CFG.feed.length ? CFG.feed : D.FEED); ex.slice(0, 6 - real.length).forEach(f => { const c = CH()[f[0]]; if (!c) return; real.push(`<li class="${CL[c.w]}" title="esempio"><a href="${esc(f[4] && f[4] !== '#giocata' ? f[4] : (B[c.s] ? B[c.s].h : '#'))}">${ptc(f[0], 120)}<div><b>${esc(f[1])}</b><span>${esc(c.n.split(' ')[0])} · <em>${esc(f[2])}</em> · ${esc(f[3])}</span></div></a></li>`); }); }
 $('#feed', box).innerHTML = real.join('');
 $('#news', box).innerHTML = CFG.news.map(n => `<p><time>${esc(n[0])}</time>${n[1]}</p>`).join('');
}
function worldPlates(box) {
 for (const k of WORLDS) {
  const w = W[k], ids = worldSecs(k), stars = Object.values(CH()).filter(c => c.w === k).length, games = ids.reduce((a, id) => a + (B[id].topics || 0), 0);
  $('#w-' + k, box).innerHTML = `<div class="win rv"><div class="cbig">${ph(w.img, 700)}${sp}</div><h2>${w.n}</h2><div class="land">${w.land}</div><p class="clo">${w.lo}</p>
   <div class="cstats"><div><b>${stars}</b><span>${stars === 1 ? 'stella' : 'stelle'}</span></div><div><b>${games}</b><span>${games === 1 ? 'giocata' : 'giocate'}</span></div><div><b>${ids.length}</b><span>luoghi</span></div></div>
   <a class="lk" href="/#cielo/${k}">Entra nel cielo di ${w.n} →</a></div><div class="secs rv">${ids.map(secRow).join('')}</div>`;
 }
 $('#soglia-secs', box).innerHTML = ['65123184', '65123185'].filter(id => B[id]).map(secRow).join('');
}
function shards(box) {
 const el = $('#shards', box), p = $('#shardtxt', box), n = CFG.velo;
 const def = `Incrinatura <b style="color:var(--txt);font-style:normal">${ROMAN[n] || n} di VII</b>. Quando il velo arriverà a sette, qualcosa attraverserà per sempre.`;
 p.innerHTML = def; el.innerHTML = Array.from({ length: 7 }, (_, i) => `<i class="${i < n ? 'on' : ''}" data-i="${i}"></i>`).join('');
 el.addEventListener('mouseover', e => { const i = e.target.dataset.i; if (i != null) p.innerHTML = CFG.incr[i] || (ROMAN[+i + 1] + ' · Non ancora.'); });
 el.addEventListener('mouseleave', () => p.innerHTML = def);
}
const VPOS = { AM: [218, 252], MA: [218, 252], MI: [382, 252], IM: [382, 252], AI: [300, 398], IA: [300, 398], C: [300, 300] };
function venn(box) {
 const C = { midgard: [300, 190], ataraxia: [205, 355], iphraxia: [395, 355] }, r = 165;
 const V = CFG.varchi.map((v, i) => { const at = v.at || VPOS[(v.pos || '').toUpperCase()] || [300, 300]; const same = CFG.varchi.slice(0, i).filter(o => (o.pos || '') === (v.pos || '')).length; return Object.assign({}, v, { at: [at[0] + same * 14, at[1] + same * 12], c: (v.pos || '').toUpperCase() === 'C' || v.c }); });
 let s = `<svg viewBox="0 -14 600 574"><defs>${WORLDS.map(k => `<radialGradient id="vg-${k}"><stop offset="0" style="stop-color:var(--${k[0].toUpperCase()});stop-opacity:.2"/><stop offset="1" style="stop-color:var(--${k[0].toUpperCase()});stop-opacity:.02"/></radialGradient>`).join('')}</defs>`;
 for (const k in C) s += `<circle class="cring" cx="${C[k][0]}" cy="${C[k][1]}" r="${r}" fill="url(#vg-${k})" style="stroke:var(--${k[0].toUpperCase()})" stroke-opacity=".75"/><circle cx="${C[k][0]}" cy="${C[k][1]}" r="${r - 6}" fill="none" style="stroke:var(--${k[0].toUpperCase()})" stroke-opacity=".18" stroke-dasharray="1 5"/>`;
 s += `<text class="vt" x="300" y="2" text-anchor="middle">Midgard</text><text class="vs" x="300" y="18" text-anchor="middle">la luna crescente</text><text class="vt" x="70" y="540" text-anchor="middle">Ataraxia</text><text class="vs" x="70" y="556" text-anchor="middle">le sette corti</text><text class="vt" x="530" y="540" text-anchor="middle">Iphraxia</text><text class="vs" x="530" y="556" text-anchor="middle">ferro, vetro e fuoco</text>`;
 V.forEach((v, i) => { const big = v.c; s += `<g class="vp" data-i="${i}" transform="translate(${v.at[0]} ${v.at[1]})"><circle class="pulse" r="${big ? 14 : 9}" fill="none" stroke="#fff4dc" stroke-width="1"/><circle r="${big ? 18 : 12}" fill="rgba(255,236,200,.12)"/>${big ? '<text y="7" text-anchor="middle" style="font-size:22px;fill:#fff6e4;filter:drop-shadow(0 0 6px #ffd98a)">✦</text>' : '<circle r="4.2" fill="#fff6e4" style="filter:drop-shadow(0 0 5px #ffd98a) drop-shadow(0 0 12px #ffd98a)"/>'}</g>`; });
 s += '</svg>';
 const vb = $('#venn', box); vb.insertAdjacentHTML('afterbegin', s); const tip = $('#vtip', box);
 $$('.vp', vb).forEach(g => { const v = V[g.dataset.i];
  g.addEventListener('mouseenter', () => { const b = vb.getBoundingClientRect(), sv = $('svg', vb).getBoundingClientRect(), X = v.at[0] / 600 * sv.width + sv.left - b.left, Y = (v.at[1] + 14) / 574 * sv.height + sv.top - b.top;
   tip.innerHTML = `<div class="tiny">${v.c ? 'Evento di trama' : 'Varco aperto'}</div><b>${esc(v.t)}</b><p>${v.d}</p>${v.who && v.who.length ? `<div class="cwho" style="margin-top:10px">${v.who.map(k => ptc(k, 80)).join('')}</div>` : ''}`;
   tip.style.left = Math.min(b.width - 260, X + 18) + 'px'; tip.style.top = (Y - 30) + 'px'; tip.classList.add('show'); });
  g.addEventListener('mouseleave', () => tip.classList.remove('show'));
  g.addEventListener('click', () => { const go = v.go || (v.c ? '/?f=65123185' : '/?f=65123184'); location.href = go === '#giocata' ? '/?f=65123184' : go.replace(/^#sezione\//, '/?f='); });
 });
}
function starmap(box) {
 const sm = $('#starmap', box), stars = CH(), bonds = CFG.bonds.filter(b => stars[b[0]] && stars[b[1]]);
 const sgr = ['A', 'M', 'I'].map(k => `<radialGradient id="sg${k}"><stop offset="0" style="stop-color:var(--${k});stop-opacity:.55"/><stop offset=".35" style="stop-color:var(--${k});stop-opacity:.16"/><stop offset="1" style="stop-color:var(--${k});stop-opacity:0"/></radialGradient>`).join('');
 let s = `<svg class="smap" viewBox="0 0 1000 600"><defs>${sgr}</defs><text class="zone" x="185" y="560" text-anchor="middle">Ataraxia</text><text class="zone" x="500" y="560" text-anchor="middle">Midgard</text><text class="zone" x="815" y="560" text-anchor="middle">Iphraxia</text><path class="veilline" d="M340 0 L344 90 L336 190 L345 300 L338 410 L343 520 L340 600"/><path class="veilline" d="M660 0 L656 100 L664 210 L655 320 L662 430 L657 520 L660 600"/>`;
 bonds.forEach(b => { const a = stars[b[0]], c = stars[b[1]], mx = (a.x + c.x) / 2, my = (a.y + c.y) / 2 - Math.abs(a.x - c.x) * .12 - 18; s += `<path class="bond ${b[2]}" data-a="${b[0]}" data-b="${b[1]}" d="M${a.x} ${a.y} Q${mx} ${my} ${c.x} ${c.y}"/>`; });
 for (const k in stars) { const c = stars[k], L = CL[c.w][1]; s += `<g class="star ${CL[c.w]}" data-id="${k}" data-w="${c.w}" transform="translate(${c.x} ${c.y})"><circle r="${c.m * 5}" fill="url(#sg${L})"/><path d="M${-c.m * 2.4} 0H${c.m * 2.4}M0 ${-c.m * 2.4}V${c.m * 2.4}" stroke="#fff" stroke-width=".7" opacity=".6"/><circle class="cr" r="${c.m * .45 + 1.7}" fill="#fffaf0" style="filter:drop-shadow(0 0 4px var(--c))"/><text y="${c.m * 2.6 + 16}" text-anchor="middle">${esc(c.n.split(' ')[0])}</text></g>`; }
 s += '</svg>';
 const leg = ['amore', 'alleati', 'rivali', 'debito', 'varco'].map(t => `<span><svg viewBox="0 0 28 6"><path class="bond ${t}" d="M1 3H27" style="opacity:1"/></svg>${BOND_LBL[t]}</span>`).join('');
 sm.innerHTML = `<div class="mapbar"><span class="tiny">${Object.keys(stars).length} stelle · ${bonds.length} legami · ${bonds.filter(b => b[2] === 'varco').length} oltre il velo</span><div class="filters"><button class="on" data-f="" type="button">Tutti</button><button data-f="ataraxia" type="button">Ataraxia</button><button data-f="midgard" type="button">Midgard</button><button data-f="iphraxia" type="button">Iphraxia</button></div><button class="btn" type="button" id="light" style="padding:10px 16px"><span class="st">✦</span> Accendi la tua stella</button></div>${s}<div class="legend">${leg}</div><div class="scard" id="scard"></div>`;
 const svg = $('svg.smap', sm), card = $('#scard', sm);
 const pos = (cx, cy) => { const b = sm.getBoundingClientRect(), r = svg.getBoundingClientRect(); return [cx / 1000 * r.width + r.left - b.left, cy / 600 * r.height + r.top - b.top]; };
 $$('.star', svg).forEach(g => { const k = g.dataset.id, c = stars[k];
  g.addEventListener('mouseenter', () => { sm.classList.add('focus'); g.classList.add('hl'); $$('.bond', svg).forEach(b => { if (b.dataset.a === k || b.dataset.b === k) { b.classList.add('hl'); const o = $(`.star[data-id="${b.dataset.a === k ? b.dataset.b : b.dataset.a}"]`, svg); o && o.classList.add('hl'); } });
   const [X, Y] = pos(c.x, c.y); const bw = sm.getBoundingClientRect().width; const sn = B[c.s] ? SI(c.s).n : (S[c.s] || {}).n || '';
   card.className = 'scard ' + CL[c.w]; card.innerHTML = `${ptc(k, 200)}<div><b>${esc(c.n)}</b><i>${esc(c.ep)}</i><div class="tiny">${W[c.w].n}${sn ? ' · ' + esc(sn) : ''}</div><p>${c.bio}</p><div class="tiny" style="color:var(--mute)">${esc(c.r)} · giocata da ${esc(c.p)}</div></div>`;
   card.style.left = (X > bw * .6 ? X - 350 : X + 26) + 'px'; card.style.top = Math.max(10, Y - 70) + 'px'; requestAnimationFrame(() => card.classList.add('show')); });
  g.addEventListener('mouseleave', () => { sm.classList.remove('focus'); $$('.hl', svg).forEach(e => e.classList.remove('hl')); card.classList.remove('show'); });
  g.addEventListener('click', () => { location.hash = c.href && !/^#/.test(c.href) ? '' : '#stella/' + k; if (c.href && !/^#/.test(c.href)) location.href = c.href; });
 });
 $$('.filters button', sm).forEach(b => b.addEventListener('click', () => { $$('.filters button', sm).forEach(x => x.classList.toggle('on', x === b)); const f = b.dataset.f; $$('.star', svg).forEach(g => g.classList.toggle('off', !!f && g.dataset.w !== f)); $$('.bond', svg).forEach(p => p.classList.toggle('off', !!f && stars[p.dataset.a].w !== f && stars[p.dataset.b].w !== f)); setW(f || curW); }));
 const light = $('#light', sm); let placing = false;
 light.addEventListener('click', () => { placing = !placing; sm.classList.toggle('placing', placing); toast(placing ? 'Scegli un punto del cielo: dove cade, lì vivrà.' : 'Va bene, la stella può aspettare.'); });
 svg.addEventListener('click', e => {
  if (!placing || e.target.closest('.star')) return; placing = false; sm.classList.remove('placing');
  const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse());
  const w = q.x < 340 ? 'ataraxia' : q.x < 660 ? 'midgard' : 'iphraxia', L = CL[w];
  let near = null, nd = 1e9; for (const k in stars) { const c = stars[k], dd = (c.x - q.x) ** 2 + (c.y - q.y) ** 2; if (dd < nd) { nd = dd; near = c; } }
  const ns = 'http://www.w3.org/2000/svg', g = d.createElementNS(ns, 'g'); g.setAttribute('class', 'star cnew ' + L); g.setAttribute('transform', `translate(${q.x} ${q.y})`);
  g.innerHTML = `<circle r="30" fill="url(#sg${L[1]})"/><circle class="cr" r="4.6" fill="#fffaf0" style="filter:drop-shadow(0 0 5px var(--c))"/><text y="30" text-anchor="middle">?</text>`;
  if (near) { const path = d.createElementNS(ns, 'path'); path.setAttribute('class', 'bond debito'); path.setAttribute('d', `M${q.x} ${q.y} L${near.x} ${near.y}`); path.style.opacity = '.5'; svg.insertBefore(path, svg.querySelector('.star')); }
  svg.appendChild(g); setW(w);
  const [X, Y] = pos(q.x, q.y); const nb = d.createElement('div'); nb.className = 'namebox'; nb.style.left = Math.max(8, X - 140) + 'px'; nb.style.top = (Y + 44) + 'px';
  nb.innerHTML = '<input placeholder="Il nome della tua stella" maxlength="24"><button type="button">Accendi</button>'; sm.appendChild(nb); const inp = $('input', nb); inp.focus();
  const done = () => { const v = inp.value.trim() || 'Senza nome'; $('text', g).textContent = v; nb.remove(); toast(`<b>${esc(v)}</b> si accende sopra ${W[w].n}.${near ? ' Un filo la lega già a ' + esc(near.n.split(' ')[0]) + '.' : ''} <a href="/?act=Post&CODE=00&f=65116528" style="color:var(--w)">Scrivi la scheda →</a>`); };
  $('button', nb).addEventListener('click', done); inp.addEventListener('keydown', e2 => { if (e2.key === 'Enter') done(); });
 });
}
function stato(box) {
 const st = $('ul.stats'), txt = st ? tx(st) : '';
 const m = txt.match(/ha ([\d.]+) messaggi, ([\d.]+) discussioni, ([\d.]+) utenti/i) || [];
 const guests = +((txt.match(/(\d+) visitator/i) || [])[1] || 0);
 const on = st ? $$('ol.users li a', st).map(a => ({ id: midOf(a), n: tx(a) })).filter(x => x.id) : [];
 const newest = st ? $$('a', st).filter(a => /utente/i.test(tx(a.parentElement)) && midOf(a)).pop() : null;
 const games = Object.keys(B).filter(id => worldOf(id) !== 'soglia').reduce((a, id) => a + (B[id].topics || 0), 0);
 const by = k => Object.values(CH()).filter(c => c.w === k).length;
 const staff = CFG.staff.length ? CFG.staff : [['13171140', 'Amministrazione', '', '/?act=Profile&MID=13171140']];
 const draw = () => {
  $('#state', box).innerHTML = `<div class="ccard"><h4>Stelle per cielo</h4><div class="moons">${WORLDS.map(k => `<div class="${CL[k]}"><span class="pt"><img src="${U(W[k].img, 160)}" alt=""></span><b>${by(k)}</b><span>${W[k].n}</span></div>`).join('')}</div>
   <div class="nums"><div><b>${m[3] || '—'}</b><span>viandanti</span></div><div><b>${games}</b><span>giocate</span></div><div><b>${m[1] || '—'}</b><span>messaggi</span></div></div>
   <div class="tiny" style="margin-top:18px">Sotto i tre cieli adesso</div><div class="conline">${on.map(u => `<a href="/?act=Profile&MID=${u.id}" title="${esc(u.n)}">${ava(u.id, u.n, 90)}</a>`).join('')}<span class="tiny" style="align-self:center;margin-left:6px">${guests ? 'e ' + guests + (guests === 1 ? ' ospite' : ' ospiti') : on.length ? '' : 'nessuno, per ora'}</span></div></div>
   <div class="ccard"><h4>Chi veglia sul velo</h4><div class="staff">${staff.map(s => { const u = /^\d+$/.test(s[0]) ? userCache(s[0]) : null; return `<a href="${esc(s[3] || (u ? '/?act=Profile&MID=' + u.id : '#'))}">${s[2] ? `<span class="pt cS"><img src="${esc(/^https?:/.test(s[2]) ? s[2] : U(s[2], 160))}" alt=""></span>` : ava(u ? u.id : '', u ? u.n : s[0], 160)}<div><b>${esc(u ? u.n : s[0])}</b><span>${esc(s[1])}</span></div></a>`; }).join('')}<a href="/?f=65116515"><span class="pt cS noimg"><b>✦</b></span><div><b style="color:var(--mute)">Posto vacante</b><span>Moderazione · candidati in bacheca</span></div></a></div>
   <h4 style="margin-top:26px">Ultimo arrivato</h4><div class="conline">${newest ? `<a href="/?act=Profile&MID=${midOf(newest)}" title="${esc(tx(newest))}">${ava(midOf(newest), tx(newest), 90)}</a><span class="tiny" style="align-self:center;margin-left:6px">${esc(tx(newest))}</span>` : ''}</div></div>
   <div class="ccard"><h4>Alleanze</h4><div class="banners">${(CFG.banners.length ? CFG.banners.map(b => `<a href="${esc(b[1] || '#')}" title="${esc(b[2] || '')}" target="_blank" rel="noopener"><img src="${esc(b[0])}" alt="${esc(b[2] || '')}" width="88" height="31"></a>`) : ['<span>il tuo banner</span>']).join('').repeat(CFG.banners.length ? 1 : 6)}</div><p class="tiny" style="margin:18px 0 0">88×31 · affiliazioni nella sezione dedicata</p><a class="lk" style="display:inline-block;margin-top:22px" href="/?f=65116516">Richiedi l’affiliazione →</a></div>`;
 };
 draw();
 loadUsers([...on.map(u => u.id), newest && midOf(newest), ...staff.map(s => s[0]).filter(x => /^\d+$/.test(x))]).then(draw);
}
function rail() {
 const items = [['h-hero', 'Il velo'], ['p-forum', 'Le porte'], ['p-ataraxia', 'Ataraxia'], ['p-midgard', 'Midgard'], ['p-iphraxia', 'Iphraxia'], ['p-varchi', 'I Varchi'], ['p-stelle', 'Le stelle'], ['p-stato', 'Il registro']];
 const r = d.createElement('nav'); r.className = 'rail'; r.innerHTML = items.map(i => `<a href="#" data-goto="${i[0]}">${i[1]}<i></i></a>`).join(''); root.appendChild(r);
}
function homeObserver(box) {
 const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; curW = e.target.dataset.world || 'soglia'; if (!$('.arch:hover', box) && box.querySelector('.view.on[data-view=home]')) setW(curW); $$('.rail a', root).forEach(a => a.classList.toggle('on', a.dataset.goto === e.target.id)); }), { rootMargin: '-45% 0px -45% 0px' });
 $$('[data-view=home] [data-world]', box).forEach(el => io.observe(el));
 $$('.arch', box).forEach(a => { a.addEventListener('mouseenter', () => setW(a.dataset.hw)); a.addEventListener('mouseleave', () => setW(curW)); });
}
const rvIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rvIO.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
const reveal = r => r && $$('.rv', r).forEach(el => rvIO.observe(el));

/* ===================== VISTE DELLA PRIMA PAGINA: un cielo, una stella, la guida ===================== */
function renderCielo(k) {
 const w = W[k]; if (!w) return false; const L = CL[k], ids = worldSecs(k), stars = CH();
 const people = Object.keys(stars).filter(c => stars[c].w === k);
 const open = ids.filter(id => B[id].last).sort((a, b) => (B[b].last.when || 0) - (B[a].last.when || 0)).map(id => { const l = B[id].last; return `<a class="ctopic ${L}" href="${esc(l.h)}"><span class="ic">✦</span><div><h3>${esc(l.t)}</h3><p>${esc(SI(id).n)} · ultimo messaggio di ${esc((l.who || '').split(' ')[0])}, ${esc(agoFa(l.when))}</p></div><div class="cwho">${ava(l.mid, l.who, 80, '', k)}</div><div class="tn"><b>${B[id].replies || 0}</b>risposte</div><div class="tn">${esc(agoFa(l.when))}</div></a>`; }).join('');
 $('#v-cielo', root).innerHTML = `<header class="whero ${L}">${ph(w.img, 1800)}<div class="wrap" style="margin:0"><div class="crumbs"><a href="/">Tre Cieli</a><i>✦</i><span>${w.n}</span></div><h1>${w.n}</h1><div class="land">${w.land}</div><p>${w.lo}</p>
  <div class="ctas" style="justify-content:flex-start;margin-top:30px"><a class="btn" href="${ids[0] ? esc(B[ids[0]].h) : '/'}"><span class="st">✦</span> Apri una giocata</a><a class="btn gh" href="/#guida">Leggi il cielo nella guida</a></div></div></header>
  <div class="facts ${L}"><div><b>Il cielo</b><p>${w.sky}</p></div><div><b>Chi ci vive</b><p>${w.who}</p></div><div><b>Cosa si cerca</b><p>${w.seek}</p></div></div>
  <section class="plate ${L}" style="min-height:auto"><div class="wrap"><div class="k">I luoghi</div><h2 class="h2">Dove si gioca, sotto il cielo di <em>${w.n}</em></h2>
  <div class="wcards">${ids.map(id => { const s = SI(id), b = B[id]; return `<a class="wcard ${L}" href="${esc(b.h)}">${ph(s.img, 900)}<div class="ttl2">${esc(s.n)}</div><div class="cbody"><p>${esc(s.d)}</p><div class="pl">${esc(s.pl)}</div><div class="foot">${lastHTML(id)}<span class="wcount">${b.topics || 0} ${b.topics === 1 ? 'giocata' : 'giocate'}</span></div></div></a>`; }).join('')}</div>
  <div class="k" style="margin-top:70px">Le stelle di ${w.n}</div><div class="people">${people.map(c => `<a class="${L}" href="#stella/${c}">${ptc(c, 260)}<b>${esc(stars[c].n)}</b><span>${esc(stars[c].r)}</span></a>`).join('')}<a href="#" data-goto="p-stelle" style="opacity:.6"><span class="pt cS" style="display:grid;place-items:center;background:rgba(255,255,255,.03);border:1px dashed var(--line2);color:var(--gold);font-size:22px">✦</span><b>La tua</b><span style="color:var(--mute)">accendila</span></a></div>
  ${open ? `<div class="k" style="margin-top:70px">Le ultime giocate</div><div class="ctopics">${open}</div>` : ''}</div></section>`;
 setW(k); return true;
}

/* sigillo e costellazione, dal prototipo */
function seal(c) {
 let pts = ''; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r = 56 + (i % 2 ? 2.6 : -1.2) + Math.sin(i * 1.7) * 1.4; pts += `${60 + Math.cos(a) * r},${60 + Math.sin(a) * r} `; }
 return `<svg class="seal" viewBox="0 0 120 120"><defs><radialGradient id="wax" cx=".38" cy=".32"><stop offset="0" style="stop-color:color-mix(in srgb, var(--c) 70%, #fff)"/><stop offset=".55" style="stop-color:var(--c2)"/><stop offset="1" style="stop-color:color-mix(in srgb, var(--c2) 55%, #000)"/></radialGradient><path id="sealp" d="M60 60 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0"/></defs>
  <polygon points="${pts}" fill="url(#wax)"/><circle cx="60" cy="60" r="44" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/><circle cx="60" cy="60" r="43" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".8"/>
  <text style="font:600 7.4px var(--fu);letter-spacing:2.6px;fill:rgba(255,255,255,.75);text-transform:uppercase"><textPath href="#sealp">approvata dal velo ✦ approvata dal velo ✦</textPath></text>
  <g fill="none" stroke="rgba(255,255,255,.8)" stroke-width="1.2"><circle cx="54" cy="64" r="11"/><circle cx="60" cy="54" r="11"/><circle cx="66" cy="64" r="11"/></g></svg>`;
}
function constellation(k) {
 let h = 0; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const rnd = () => (h = (h * 1103515245 + 12345) >>> 0) / 4294967296;
 const P = Array.from({ length: 7 }, (_, i) => [30 + i * 40 + rnd() * 20, 30 + rnd() * 110]);
 const d = 'M' + P.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L') + ` M${P[2][0].toFixed(1)} ${P[2][1].toFixed(1)} L${P[5][0].toFixed(1)} ${(P[5][1] * .6 + 20).toFixed(1)}`;
 return `<svg viewBox="0 0 330 170"><path d="${d}" fill="none" stroke-width="1" opacity=".7" style="stroke:var(--c);filter:drop-shadow(0 0 3px var(--c))"/>${P.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i % 3 ? 2 : 3.3}" fill="#fffaf0" style="filter:drop-shadow(0 0 4px var(--c))"/>`).join('')}<circle cx="${P[5][0]}" cy="${P[5][1] * .6 + 20}" r="1.8" fill="#fffaf0"/></svg>`;
}

const DETAIL = {
 elowen: {
  q: 'Mi hanno rifatta immortale senza chiedermelo. Il minimo che possa fare è vivere come voglio.',
  facts: [['Mondo', 'Ataraxia'], ['Corte', 'della Notte'], ['Razza', 'Fae Suprema, Fatta'], ['Età', '24 anni, 2 da fae'], ['Dono', 'Fili di stelle'], ['Temperamento', 'Ribelle']],
  aspetto: ['Capelli scuri che non riesce mai a tenere legati, occhi grigi che alla luce delle stelle diventano quasi argento. Le orecchie a punta sono ancora una novità: le tocca quando è nervosa, come a controllare che siano davvero sue.', 'Veste di nero perché a Velaris lo fanno tutti, ma tiene in tasca un nastro azzurro della sua vita di prima.'],
  carattere: ['Testarda, gentile con chi non lo merita, pessima a obbedire. Ha imparato a sopravvivere prima di imparare a vivere, e si vede: conta le uscite di ogni stanza, non spreca mai il cibo, non si fida delle promesse dette ad alta voce.', 'Ma quando ride lo fa con tutta se stessa, e a Velaris ha scoperto di saperlo ancora fare.'],
  storia: ['Era una cacciatrice nelle terre mortali, oltre il Muro, quando una magia che non aveva chiesto l’ha strappata alla morte e l’ha rifatta immortale. Nessuno le ha mai spiegato il perché.', 'La Corte della Notte l’ha accolta come si accoglie una lama trovata per strada: con gratitudine e con sospetto. Da quando il velo si è incrinato, Elowen sente le crepe come si sente un temporale in arrivo.', 'E la notte in cui una stella è caduta nel fiume di Velaris, è stata la prima ad arrivare sulla riva.'],
  doni: [['Fili di stelle', 'Vede i legami tra le persone come fili di luce. Non sempre vorrebbe.'], ['Orecchio del velo', 'Sente le crepe del velo prima che si aprano, come un ronzio dietro i denti.'], ['Cuore mortale', 'Ricorda la fame, il freddo e la paura. I fae nati tali non lo capiscono, e la sottovalutano.']],
  tratti: [['Ama', 'le notti limpide, il pane caldo, chi non le chiede scusa'], ['Odia', 'le promesse, le gabbie, il suono dei patti'], ['Teme', 'di svegliarsi di nuovo umana']],
  mood: ['1698678518432-bac8d6ef5746', '1770718537227-f52ca0b26919', '1722244811564-8dccdd934b89', '1559833656-6c2256504176', '1783545379923-27a7c9093454', '1726711340790-ccaa3ae7e0c9']
 }
};
function tabsWire(box) { $$('.ctabs button', box).forEach(b => b.addEventListener('click', () => { $$('.ctabs button', box).forEach(x => x.classList.toggle('on', x === b)); $$('.tabp', box).forEach((p, i) => p.classList.toggle('on', i == b.dataset.t)); })); }
function renderStella(k) {
 const stars = CH(), c = stars[k]; if (!c) return false; const L = CL[c.w], Dt = DETAIL[k] || {}, sn = B[c.s] ? SI(c.s).n : (S[c.s] || {}).n || '';
 const facts = Dt.facts || [['Mondo', W[c.w].n], ['Luogo', sn || '—'], ['Razza', c.r], ['Età', 'da scrivere'], ['Dono', 'in arrivo col sistema'], ['Giocata da', c.p]];
 const bonds = CFG.bonds.filter(b => (b[0] === k || b[1] === k) && stars[b[0]] && stars[b[1]]).map(b => { const o = b[0] === k ? b[1] : b[0]; return `<a class="bond-c ${CL[stars[o].w]}" href="#stella/${o}">${ptc(o, 140)}<div><b>${esc(stars[o].n)}</b><span>${BOND_LBL[b[2]] || b[2]} · ${esc(b[3])}</span><p>${esc(stars[o].ep)}</p></div></a>`; }).join('');
 const P = a => (a || [c.bio, 'Il resto della scheda verrà scritto dal suo giocatore.']).map(x => `<p>${x}</p>`).join('');
 const gifts = (Dt.doni || [['In arrivo', 'Doni e poteri saranno definiti con il sistema di gioco.']]).map(g => `<div class="gift"><b>${g[0]}</b><span>${g[1]}</span></div>`).join('');
 const mood = (Dt.mood || [S[c.s] ? S[c.s].img : W[c.w].img, W[c.w].img, c.img, S[c.s] ? S[c.s].img : W[c.w].img, W[c.w].img, c.img]).map(id => ph(id, 600)).join('');
 $('#v-stella', root).innerHTML = `<div class="sheet ${L}"><div class="crumbs"><a href="/">Tre Cieli</a><i>✦</i><a href="/#p-stelle" data-goto="p-stelle">Le stelle</a><i>✦</i><span>${esc(c.n)}</span></div>
  <div class="shero"><div class="frame">${ptc(k, 700)}${sp}</div>
   <div><div class="k">${W[c.w].n}${sn ? ' · ' + esc(sn) : ''}</div><h1>${esc(c.n)}</h1><div class="ep">${esc(c.ep)}</div><div class="chips"><span class="cc">${W[c.w].n}</span><span>${esc(c.r)}</span><span>giocata da ${esc(c.p)}</span>${c.msg ? `<span>${c.msg} messaggi</span>` : ''}</div>
    <div class="cquote">${Dt.q || c.bio}</div><div class="ctas" style="justify-content:flex-start;margin-top:26px"><a class="btn" href="/?f=65123165"><span class="st">✦</span> Proponi un legame</a><a class="btn gh" href="/?act=Members">Messaggio a ${esc(c.p)}</a></div></div>
   <div><dl class="dl2">${facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl><div class="constel">${constellation(k)}<div class="tiny">La costellazione di ${esc(c.n.split(' ')[0])}</div></div>${seal(c)}</div></div>
  <div class="ctabs" role="tablist">${['Aspetto', 'Carattere', 'Storia', 'Doni', 'Legami', 'Moodboard'].map((t, i) => `<button class="${i ? '' : 'on'}" data-t="${i}" type="button">${t}</button>`).join('')}</div>
  <div class="tabp on"><div class="cols"><div>${P(Dt.aspetto)}</div><div class="ph" style="height:360px;border-radius:999px 999px 18px 18px"><img src="${/^https?:/.test(c.img) ? esc(c.img) : U(c.img, 600)}" alt="" loading="lazy"></div></div></div>
  <div class="tabp"><div class="cols"><div>${P(Dt.carattere)}</div><div class="gifts">${(Dt.tratti || [['Ama', '—'], ['Odia', '—'], ['Teme', '—']]).map(g => `<div class="gift"><b>${g[0]}</b><span>${g[1]}</span></div>`).join('')}</div></div></div>
  <div class="tabp"><div class="cols"><div>${P(Dt.storia)}</div><div></div></div></div>
  <div class="tabp"><div class="gifts" style="max-width:760px">${gifts}<p class="tiny" style="margin-top:8px">Statistiche e tiri arriveranno con il sistema di gioco.</p></div></div>
  <div class="tabp"><div class="bonds">${bonds || '<p class="tiny">Nessun legame, per ora.</p>'}</div></div>
  <div class="tabp"><div class="mood">${mood}</div></div></div>`;
 tabsWire($('#v-stella', root));
 setTimeout(() => { const s = $('#v-stella .seal', root); s && s.classList.add('in'); }, 50);
 setW(c.w); return true;
}
function renderGuida() {
 const CHs = [
  ['g-velo', 'I', 'Il velo', 'cS', `<h2>Il <em>velo</em></h2><p>Per millenni i tre mondi hanno girato ciascuno sotto il proprio cielo, ignari l’uno dell’altro: le stelle sopra le corti di Ataraxia, la luna crescente sopra Lunathion, i fuochi di veglia sui regni di Iphraxia. Tra loro c’era il velo, sottile come seta e più antico di qualsiasi re.</p><p>Un anno fa, in una notte che ogni mondo ricorda in modo diverso, il velo si è incrinato. Da allora si aprono i Varchi: fessure di luce che uniscono per un’ora, o per una vita, due cieli che non avrebbero mai dovuto toccarsi. C’è chi attraversa per scelta, chi per sbaglio, e chi viene trascinato dall’altra parte.</p>${ph('1770718537227-f52ca0b26919', 1200)}<p>Tre Cieli è un GDR play by forum ispirato al Maasverse. I mondi sono riconoscibili, ma l’era è nostra: nessun personaggio canon, nessuna trama già scritta. Solo i mondi, le loro regole e le storie che porterete voi.</p><div class="box3"><div><b>Si gioca</b><p>Personaggi originali, in uno dei tre mondi o tra di essi.</p></div><div><b>Il tono</b><p>Romantico, misterioso, a tratti crudele. Come le fiabe vere.</p></div><div><b>Il ritmo</b><p>Nessun obbligo di frequenza: si scrive a turno, con calma.</p></div></div>`],
  ...['ataraxia', 'midgard', 'iphraxia'].map((k, i) => ['g-' + k, ['II', 'III', 'IV'][i], W[k].n, CL[k], `<h2><em>${W[k].n}</em></h2><div class="tiny" style="color:var(--c);margin:-10px 0 22px">${W[k].land}</div><p>${W[k].lo}</p>${ph(W[k].img, 1200)}<div class="box3"><div><b>Il cielo</b><p>${W[k].sky}</p></div><div><b>Chi ci vive</b><p>${W[k].who}</p></div><div><b>Cosa si cerca</b><p>${W[k].seek}</p></div></div><p style="margin-top:28px"><a class="lk" href="/#cielo/${k}">Vai al cielo di ${W[k].n} →</a></p>`]),
  ['g-soglia', 'V', 'La Soglia e i Varchi', 'cS', `<h2>La Soglia e i <em>Varchi</em></h2><p>Un personaggio può lasciare il proprio cielo solo attraverso un Varco: aperto in gioco, da una giocata nella sezione dedicata, oppure dallo staff durante un evento. Nessuno sceglie dove porta un Varco. Si sceglie solo se attraversarlo.</p><p>Sotto un cielo straniero i poteri rispondono in modo diverso: più deboli, più forti, a volte sbagliati. E chi resta troppo a lungo dall’altra parte torna cambiato, con qualcosa addosso che il suo mondo non riconosce.</p><div class="box3"><div><b>Lo stato del velo</b><p>Un contatore di sette incrinature, segnato dallo staff man mano che la trama avanza.</p></div><div><b>Gli eventi</b><p>Le notti in cui il velo si assottiglia: aperte a tutti e tre i cieli.</p></div><div><b>I legami</b><p>Le linee dorate sulla mappa delle stelle: legami nati oltre il velo.</p></div></div>`],
  ['g-gioco', 'VI', 'Come si gioca', 'cS', `<h2>Come si <em>gioca</em></h2><p>Sei passi, dalla prima parola alla prima giocata.</p><ol class="steps"><li><div><b>Presentati</b><span>Due righe su chi c’è dietro alla stella, nella sezione Presentazioni.</span></div></li><li><div><b>Prenota un volto</b><span>Nei Prestavolti, prima di scrivere la scheda.</span></div></li><li><div><b>Scrivi la scheda</b><span>Aspetto, carattere, storia, doni e legami. La moodboard è facoltativa ma fa sempre piacere.</span></div></li><li><div><b>Aspetta il sigillo</b><span>Lo staff legge, chiede, approva. La scheda riceve il sigillo e la tua stella si accende sulla mappa.</span></div></li><li><div><b>Apri o raggiungi una giocata</b><span>In uno dei luoghi del tuo cielo, oppure in un Varco.</span></div></li><li><div><b>Rispetta il turno</b><span>Si scrive nell’ordine dei turni. Quando tocca a te, in basso a destra si accende il tuo turno.</span></div></li></ol>`],
  ['g-regole', 'VII', 'Regole in breve', 'cS', `<h2>Regole in <em>breve</em></h2><ol class="steps"><li><div><b>Una stella per cielo</b><span>Fino a tre personaggi per account, al massimo uno per mondo.</span></div></li><li><div><b>Rating 16+</b><span>Violenza e romanticismo sì, con giudizio e con gli avvisi giusti.</span></div></li><li><div><b>Niente powerplay</b><span>I personaggi degli altri si muovono solo con il permesso di chi li gioca.</span></div></li><li><div><b>Il sistema di gioco</b><span>In arrivo: statistiche, doni e tiri avranno la loro pagina.</span></div></li></ol>`]
 ];
 $('#v-guida', root).innerHTML = `<div class="guide"><nav class="toc"><div class="k">La guida</div>${CHs.map(c => `<a href="#" data-ch="${c[0]}"><i>${c[1]}</i>${c[2]}</a>`).join('')}</nav><div>${CHs.map(c => `<section class="ch ${c[3]}" id="${c[0]}" data-w="${c[0] === 'g-ataraxia' ? 'ataraxia' : c[0] === 'g-midgard' ? 'midgard' : c[0] === 'g-iphraxia' ? 'iphraxia' : 'soglia'}">${c[4]}</section>`).join('')}</div></div>`;
 const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { setW(e.target.dataset.w); $$('#v-guida .toc a', root).forEach(a => a.classList.toggle('on', a.dataset.ch === e.target.id)); } }), { rootMargin: '-40% 0px -55% 0px' });
 $$('#v-guida .ch', root).forEach(s => io.observe(s));
 $$('#v-guida .toc a', root).forEach(a => a.addEventListener('click', e => { e.preventDefault(); d.getElementById(a.dataset.ch).scrollIntoView({ behavior: 'smooth' }); }));
 setW('soglia'); return true;
}


/* ===================== PAGINA DI SEZIONE (lista delle discussioni) ===================== */
const crumbsFF = () => $$('ul.nav a, .nav a').filter(a => tx(a));
function hideFF(...els) { els.forEach(e => e && e.classList.add('tc-hide')); }
function staffToggle(view, raw, label) {
 if (!raw || !$('body.admin, body.mod, body.moderatore')) return;
 const t = d.createElement('div'); t.className = 'tc-mod-tog';
 t.innerHTML = `<button class="btn gh" type="button">${label}</button>`; view.appendChild(t);
 $('button', t).addEventListener('click', () => { raw.classList.toggle('tc-hide'); raw.classList.toggle('tc-raw'); if (!raw.classList.contains('tc-hide')) raw.scrollIntoView({ behavior: 'smooth' }); });
}
function linkBy(re, scope = d) { return $$('a', scope).find(a => re.test(tx(a)) || re.test(a.getAttribute('title') || '')); }
function sectionPage(view) {
 const fid = (d.body.className.match(/\bf(\d+)/) || [])[1]; if (!fid) return false;
 const forum = $('.forum'); if (!forum) return false;
 const s = secInfo(fid, { n: tx($('.mback .mtitle h1', forum)) || tx($('.mback .mtitle', forum)) || tx(crumbsFF().pop()) }), L = CL[s.w];
 const cr = crumbsFF(); const nameFF = tx($('.mback .mtitle h1', forum)) || tx($('.mback .mtitle', forum)) || (cr.length ? tx(cr[cr.length - 1]) : '');
 const name = nameFF || s.n;
 const rows = $$('.big_list > li', forum).filter(li => /\bt\d+/.test(li.className)).map(li => {
  const a = $('.bb h3.web a', li) || $('h3 a', li), au = $('.xx a', li), z = $('.zz', li);
  const ems = $$('.yy em', li).map(e => +tx(e).replace(/\D/g, '') || 0), status = ($('.aa', li) || {}).title || '';
  const lw = z && $('.when a', z), lu = z && $('.who a', z);
  return { tid: (li.className.match(/\bt(\d+)/) || [])[1], t: tx(a), h: a ? a.getAttribute('href') : '#', dsc: tx($('.bb h4', li)), au: tx(au), amid: midOf(au), r: ems[0] || 0, v: ems[1] || 0,
   lh: lw ? lw.getAttribute('href') : (a ? a.getAttribute('href') : '#'), lwhen: parseWhen(tx(lw)), lu: tx(lu), lmid: midOf(lu), unread: /\bon\b/.test(li.className) || /nuov/i.test(status), closed: /chius|bloccat|locked/i.test(status),
   pin: !!li.closest('.annuncio, .importante') || /annuncio|importante|rilievo/i.test(status), mine: ME && (midOf(au) === ME.id) };
 });
 const nt = linkBy(/nuova disc/i, $('.navsub.top') || d), mr = linkBy(/gi[aà] lette/i, forum);
 const pager = $$('.forum .title, .navsub').map(x => x).find(x => $$('a', x).some(a => /[?&]st=\d+/.test(a.getAttribute('href') || '')));
 const crumbW = s.w !== 'soglia' ? `<a href="/#cielo/${s.w}">${W[s.w].n}</a><i>✦</i>` : '';
 view.innerHTML = `<header class="shead ${L}">${ph(s.img, 1800)}<div><div class="crumbs"><a href="/">Tre Cieli</a><i>✦</i>${crumbW}<span>${esc(name)}</span></div><h1>${esc(name)}</h1><p>${esc(s.d)}</p>${s.pl ? `<div class="pl">${esc(s.pl)}</div>` : ''}${s.q ? `<p style="font-size:16px;color:var(--mute);margin-top:10px">“${esc(s.q)}”</p>` : ''}</div></header>
  <section class="${L}" style="padding:0 6vw 120px"><div class="wrap"><div class="tools"><span class="tiny"><b>${rows.length}</b> ${s.w === 'soglia' ? (rows.length === 1 ? 'discussione' : 'discussioni') : (rows.length === 1 ? 'giocata' : 'giocate')} · ✦ acceso = nuovi messaggi</span><div class="ctas">${mr ? `<a class="btn gh" href="${esc(mr.getAttribute('href'))}" id="tc-mr">Segna come letta</a>` : ''}${nt ? `<a class="btn" href="${esc(nt.getAttribute('href'))}"><span class="st">✦</span> ${s.w === 'soglia' ? 'Nuova discussione' : 'Nuova giocata'}</a>` : ''}</div></div>
  <div class="ctopics">${rows.map(r => `<a class="ctopic ${L}${r.unread ? ' tme' : ''}${r.closed ? ' cclosed' : ''}" href="${esc(r.unread ? r.lh : r.h)}"><span class="ic">${r.closed ? '◦' : '✦'}</span><div><h3>${esc(r.t)}${r.pin ? '<span class="tg tg2">In rilievo</span>' : ''}${r.closed ? '<span class="tg">Chiusa</span>' : ''}</h3><p>${esc(r.dsc || 'aperta da ' + r.au)}</p></div><div class="cwho">${ava(r.amid, r.au, 80, '', s.w)}${r.lmid && r.lmid !== r.amid ? ava(r.lmid, r.lu, 80, '', s.w) : ''}</div><div class="tn"><b>${r.r}</b>${r.r === 1 ? 'risposta' : 'risposte'}</div><div class="tn">${r.lu ? 'ultimo di ' + esc(r.lu.split(' ')[0]) + '<br>' : ''}${esc(agoFa(r.lwhen))}</div></a>`).join('') || `<div class="ctopic ${L} tc-empty"><span class="ic">✦</span><div><h3>Ancora nessuna ${s.w === 'soglia' ? 'discussione' : 'giocata'}</h3><p>Il primo passo è sempre il più bello: apri tu la prima.</p></div></div>`}</div><div class="tc-pager" id="tc-pager"></div></div></section>`;
 if (pager) $('#tc-pager', view).appendChild(pager.cloneNode(true));
 const mra = $('#tc-mr', view); if (mra && mr && /^javascript:/i.test(mr.getAttribute('href') || '')) mra.addEventListener('click', e => { e.preventDefault(); mr.click(); });
 loadUsers(rows.flatMap(r => [r.amid, r.lmid])).then(() => $$('.cwho', view).forEach((w, i) => { const r = rows[i]; if (r) w.innerHTML = ava(r.amid, r.au, 80, '', s.w) + (r.lmid && r.lmid !== r.amid ? ava(r.lmid, r.lu, 80, '', s.w) : ''); }));
 hideFF($('ul.nav'), ...$$('.navsub'), forum);
 staffToggle(view.querySelector('.wrap'), forum, 'Strumenti di moderazione');
 setW(s.w); NAVW = s.w; return true;
}

/* ===================== LA GIOCATA (discussione) ===================== */
function topicPage(view) {
 const tp = $('.topic'); if (!tp) return false;
 const fid = (d.body.className.match(/\bf(\d+)/) || [])[1], s = secInfo(fid, {}), L = CL[s.w];
 const cr = crumbsFF(); const secName = cr.length > 1 ? tx(cr[cr.length - 1]) : s.n;
 /* ForumFree mette titolo e descrizione nello stesso .mtitle: <h1>titolo</h1><h2 class="mdesc">descrizione</h2> */
 const titleEl = $('.mback .mtitle', tp), descEl = $('.mback .mdesc, .mback .desc', tp);
 let title = tx($('h1', titleEl || d.createElement('i'))) || (titleEl ? tx(titleEl).replace(tx(descEl), '').trim() : '') || d.title.split(' - ')[0];
 const desc = tx(descEl);
 const st = +((location.search.match(/[?&]st=(\d+)/) || [])[1] || 0);
 const lis = $$('ol.List > li.post, .List > li.post', tp);
 const posts = lis.map((li, i) => {
  const nick = $('.nick a', li) || $('.nick', li), det = $('.details', li), mid = (li.className.match(/box_m(\d+)/) || [])[1] || midOf(nick);
  const dd = sel => tx($(sel + ' dd', det)) || tx($(sel, det)).replace(/^[^:]*:/, '').trim();
  const rows = $$(':scope > table > tbody > tr', li); const center = rows.find(r => r.classList.contains('center')) || rows[1];
  const bodyTd = center ? center.children[center.children.length - 1] : null;
  const sig = rows.slice(rows.indexOf(center) + 1).find(r => !r.classList.contains('title2') && tx(r));
  return { li, id: li.id, mid, n: tx(nick), h: nick && nick.getAttribute ? nick.getAttribute('href') : '#', av: (($('.avatar img', det) || {}).src) || '', ti: tx($('.u_title', det)), rank: tx($('.u_rank', det)), grp: dd('.u_group'), np: dd('.u_posts'),
   when: tx($('.title2.top .when', li)), top: $$('.title2.top .mini_buttons', li), bot: $$('.title2.bottom .mini_buttons', li), body: bodyTd, sig, num: st + i + 1 };
 });
 /* ordine dei turni: chi ha scritto, nell'ordine in cui è entrato; tocca a chi viene dopo l'ultimo */
 const order = [...new Map(posts.map(p => [p.mid, p])).values()];
 const lastP = posts[posts.length - 1]; let now = null;
 if (order.length > 1 && lastP) { const i = order.findIndex(p => p.mid === lastP.mid); now = order[(i + 1) % order.length]; } else if (order.length === 1) now = order[0];
 const nowMe = now && ME && now.mid === ME.id;
 const reply = linkBy(/^rispondi$/i, $('.navsub.top') || tp), newT = linkBy(/nuova disc/i, $('.navsub.top') || tp), track = document.querySelector('a.track[href*="act=Track"]') || document.querySelector('a[href*="act=Track"][href*="t="]'), trackOff = track && /disiscri/i.test(track.textContent);
 const form = $('#newReply'); const pager = $$('.title.top, .title.bottom', tp).find(x => $$('a', x).some(a => /[?&]st=\d+/.test(a.getAttribute('href') || '')));
 const first = posts.find(p => p.num === 1);
 const words = title.split(' '); const lastWord = words.length > 2 ? words.pop() : ''; const tHTML = esc(words.join(' ')) + (lastWord ? ' <em>' + esc(lastWord) + '</em>' : '');
 const crumbW = s.w !== 'soglia' ? `<a href="/#cielo/${s.w}">${W[s.w].n}</a><i>✦</i>` : '';
 view.innerHTML = `<header class="thead ${L}"><div class="crumbs" style="justify-content:center"><a href="/">Tre Cieli</a><i>✦</i>${crumbW}<a href="/?f=${fid}">${esc(secName)}</a></div><div class="k">${esc(secName)}${s.w !== 'soglia' ? ' · ' + W[s.w].n : ''}</div><h1>${tHTML}</h1>${desc ? `<p class="lede">${esc(desc)}</p>` : ''}
  <div class="tmeta"><div><b>Luogo</b><span>${esc(secName)}</span></div><div><b>${first ? 'Aperta' : 'Pagina'}</b><span>${esc(first ? first.when : String(Math.floor(st / 30) + 1))}</span></div>${order.length ? `<div><b>Ordine dei turni</b><span class="corder" id="tc-order"></span></div>` : ''}${now ? `<div><b>Tocca a</b><span style="color:var(--c)">${esc(now.n.split(' ')[0])}${nowMe ? ' · a te' : ''}</span></div>` : ''}</div>
  <div class="ctas" style="margin-top:26px"><button class="btn gh cbtn" type="button" id="cbtn">🕯 Lume di candela</button>${track ? `<a class="btn gh" href="${esc(track.getAttribute('href'))}" id="tc-track">${trackOff ? 'Smetti di seguire' : 'Segui la giocata'}</a>` : ''}${form || reply ? `<a class="btn" href="${esc(reply ? reply.getAttribute('href') : '#')}" ${form ? 'data-goto="rispondi"' : ''}><span class="st">✦</span> Rispondi</a>` : ''}</div></header>
  <div class="posts" id="tc-posts"></div><div class="tc-pager posts" id="tc-pager"></div><div style="height:120px"></div>`;
 const box = $('#tc-posts', view);
 const draw = () => { const o = $('#tc-order', view); if (o) o.innerHTML = order.map(p => ava(p.mid, p.n, 80, now && p.mid === now.mid ? 'now' : '', s.w)).join('<i>›</i>'); };
 posts.forEach(p => {
  const a = d.createElement('article'); a.className = 'cpost ' + L; a.id = 'tc-' + p.id;
  a.innerHTML = `<div class="who2"><div class="frame">${p.av ? `<span class="pt ${L}"><img src="${esc(p.av)}" alt="${esc(p.n)}" loading="lazy"></span>` : ava(p.mid, p.n, 420, '', s.w)}${sp}</div><h3><a href="${esc(p.h)}">${esc(p.n)}</a></h3>${p.ti ? `<i>${esc(p.ti)}</i>` : ''}<div class="tiny">${esc(p.grp || p.rank)}</div><div class="pl2">${s.w !== 'soglia' ? W[s.w].n + ' · ' : ''}${esc(secName)}<br>${p.np ? '<b>' + esc(p.np) + '</b> messaggi' : ''}</div></div>
   <div class="txt"><div class="ph2"><span><em>✦</em> messaggio ${p.num}</span><span>${esc(p.when)}</span></div><div class="tc-btns"></div><div class="tcbody"></div><div class="tc-sig"></div><div class="tc-btns2"></div></div>`;
  const b = $('.tcbody', a); if (p.body) [...p.body.childNodes].forEach(n => b.appendChild(n));
  const bt = $('.tc-btns', a); p.top.forEach(m => bt.appendChild(m));
  const bb = $('.tc-btns2', a); p.bot.forEach(m => bb.appendChild(m));
  if (p.sig) $('.tc-sig', a).appendChild(p.sig.cloneNode(true)); else $('.tc-sig', a).remove();
  const anchor = $('.anchor', p.li); if (anchor) a.prepend(anchor);
  box.appendChild(a);
 });
 if (form) {
  const r = d.createElement('div'); r.className = 'creply ' + L; r.id = 'rispondi';
  r.innerHTML = `<div class="who2"><div class="tiny" style="margin-bottom:12px">Rispondi come</div><div class="chars">${ME ? `<a href="${esc(ME.h)}" class="${L} on"><span class="pt ${L}"><img src="${esc(ME.a)}" alt=""></span>${esc(ME.n)}</a>` : ''}</div><div class="tiny" style="color:var(--dim)">${now ? (nowMe ? 'tocca a te' : 'il prossimo turno è di ' + esc(now.n.split(' ')[0])) : 'una stella per cielo'}</div></div><div class="tc-form"></div>`;
  $('.tc-form', r).appendChild(form); box.appendChild(r);
  /* come nel prototipo: segnaposto, "il prossimo turno passerà a…", Anteprima e Invia */
  const fw = $('.tc-form', r), ta = $('textarea', fw);
  /* ForumFree separa i pulsanti con &nbsp;: in una riga flessibile diventerebbero spazi in più */
  $$('.Justify .left, .Justify .right', fw).forEach(el => [...el.childNodes].forEach(n => { if (n.nodeType === 3 && !n.textContent.replace(/[\s\u00a0]/g, '')) n.remove(); }));
  if (ta && !ta.getAttribute('placeholder')) ta.setAttribute('placeholder', 'La notte aspetta il tuo turno' + (ME ? ', ' + ME.n.split(' ')[0] : '') + '…');
  const mi = ME ? order.findIndex(p => p.mid === ME.id) : -1, nx = mi >= 0 && order.length > 1 ? order[(mi + 1) % order.length] : null;
  const bl = $('.bottom-editor .left', fw); if (bl && nx) bl.insertAdjacentHTML('afterbegin', `<span class="tc-next">Il prossimo turno passerà a ${esc(nx.n.split(' ')[0])}</span>`);
  const br = $('.right-bottom-icons', fw);
  if (br) {
   const pv = $('#preview_button', br), full = $('button[name=full]', br), sub = $('input[type=submit]', br);
   const mk = (cls, html, el, title) => { const b = d.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = html; if (title) b.title = title; b.addEventListener('click', e => { e.preventDefault(); el.click(); }); br.appendChild(b); };
   if (full) mk('btn gh tc-full', '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>', full, 'Editor completo');
   if (pv) mk('btn gh', 'Anteprima', pv);
   if (sub) mk('btn', '<span class="st">✦</span> Invia', sub);
  }
 }
 if (pager) $('#tc-pager', view).appendChild(pager.cloneNode(true));
 draw(); loadUsers(order.map(p => p.mid)).then(draw);
 const cb = $('#cbtn', view); cb.addEventListener('click', () => { const on = d.body.classList.toggle('candle-on'); cb.classList.toggle('on', on); toast(on ? 'Lume di candela acceso: leggi solo dove guardi.' : 'Candela spenta.'); });
 const tr = $('#tc-track', view); if (tr && track && /^javascript:/i.test(track.getAttribute('href') || '')) tr.addEventListener('click', e => { e.preventDefault(); track.click(); });
 hideFF($('ul.nav'), tp);
 staffToggle($('#tc-pager', view), tp, 'Strumenti di moderazione');
 if (location.hash) setTimeout(() => { const h = location.hash.slice(1), t = d.getElementById(h) || d.getElementsByName(h)[0]; t && t.scrollIntoView(); }, 200);
 setW(s.w); NAVW = s.w; return true;
}

/* ===================== PROFILO: la scheda dell'account ===================== */
function profilePage(view) {
 const pr = $('.profile'), mid = (d.body.className.match(/\bmid(\d+)/) || [])[1]; if (!pr || !mid) return false;
 const name = tx($('.nick', pr)), av = ($('.avatar img', pr) || {}).src || '';
 const dl = sel => $$(sel + ' dl', pr).map(x => [tx($('dt', x)).replace(/:$/, ''), tx($('dd', x)), x]).filter(x => x[0]);
 const t1 = dl('#tab1'), t2 = dl('#tab2'), t3 = dl('#tab3'), sigEl = $('#tab4', pr);
 const pick = (list, re) => ((list.find(x => re.test(x[0])) || [])[1] || '').replace(/\s*\*\s*$/, '').replace(/\s*\(per giorno[^)]*\)/i, '').trim();
 const grp = pick(t1, /gruppo/i), posts = pick(t2, /messagg/i), status = tx($('.u_status dd', pr)).replace(/\s*\*\s*$/, '');
 const pm = $('.profile-mp a', pr) || $$('#tab3 a', pr).find(a => /msg|messagg/i.test((a.getAttribute('href') || '') + tx(a)));
 const mp = $('a.member_posts', pr), mine = ME && ME.id === mid;
 const edit = mine && MENU.account.find(l => /modifica profilo/i.test(l.t));
 const k = 'u' + mid; const L = 'cS';
 const facts = [['Gruppo', grp], ['Messaggi', posts], ['Iscritto', pick(t2, /iscri|registra/i)], ['Ultima attività', pick(t2, /ultim|attivit/i)], ['Lingua', pick(t1, /lingua/i)], ['Stato', status]].filter(f => f[1]);
 const pane = list => `<dl class="dl2">${list.map(f => `<div><dt>${esc(f[0])}</dt><dd>${f[2] && $('a', f[2]) ? $('dd', f[2]).innerHTML : esc(f[1])}</dd></div>`).join('')}</dl>`;
 view.innerHTML = `<div class="sheet ${L}"><div class="crumbs"><a href="/">Tre Cieli</a><i>✦</i><a href="/?act=Members">I viandanti</a><i>✦</i><span>${esc(name)}</span></div>
  <div class="shero"><div class="frame"><span class="pt ${L}"><img src="${esc(av)}" alt="${esc(name)}"></span>${sp}</div>
   <div><div class="k">${esc(grp || 'Viandante')}</div><h1>${esc(name)}</h1><div class="ep">${status && /online/i.test(status) ? 'sotto i tre cieli, adesso' : 'un nome tra i tre cieli'}</div><div class="chips"><span class="cc">${esc(grp || 'Viandante')}</span>${posts ? `<span>${esc(posts)} messaggi</span>` : ''}${pick(t1, /sesso|genere/i) ? `<span>${esc(pick(t1, /sesso|genere/i))}</span>` : ''}</div>
    <div class="cquote" id="tc-psig">${sigEl && tx(sigEl) ? esc(tx(sigEl).slice(0, 220)) : 'Ancora nessuna firma.'}</div>
    <div class="ctas" style="justify-content:flex-start;margin-top:26px">${edit ? `<a class="btn" href="${esc(edit.h)}"><span class="st">✦</span> Modifica il profilo</a>` : pm ? `<a class="btn" href="${esc(pm.getAttribute('href'))}"><span class="st">✦</span> Messaggio privato</a>` : ''}${mp ? `<a class="btn gh" href="${esc(mp.getAttribute('href'))}">I suoi messaggi</a>` : ''}</div></div>
   <div><dl class="dl2">${facts.map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl><div class="constel">${constellation(k + name)}<div class="tiny">La costellazione di ${esc(name.split(' ')[0])}</div></div><div id="tc-seal"></div></div></div>
  <div class="ctabs" role="tablist">${['Informazioni', 'Statistiche', 'Contatti', 'Firma'].map((t, i) => `<button class="${i ? '' : 'on'}" data-t="${i}" type="button">${t}</button>`).join('')}</div>
  <div class="tabp on">${pane(t1)}</div><div class="tabp">${pane(t2)}</div><div class="tabp">${pane(t3)}</div><div class="tabp"><div class="tcbody tc-sigfull"></div></div></div>`;
 if (sigEl) { const f = $('.tc-sigfull', view); [...sigEl.childNodes].forEach(n => f.appendChild(n.cloneNode(true))); }
 tabsWire(view);
 /* sigillo: la scheda approvata dell'account */
 fetch('/api.php?f=65116527&cookie=1', { credentials: 'same-origin' }).then(r => r.json()).then(j => {
  const th = (j.threads || []).find(x => String(((x.info || {}).start || {}).id) === mid && !/modello|regolamento|istruzioni/i.test(x.title || ''));
  if (!th) return; const box = $('#tc-seal', view); box.innerHTML = `<a href="/?t=${th.id}" title="La scheda approvata">${seal({ w: 'soglia' })}</a>`;
  setTimeout(() => { const s = $('.seal', box); s && s.classList.add('in'); }, 50);
  const ct = $('.ctas', view); if (ct) ct.insertAdjacentHTML('beforeend', `<a class="btn gh" href="/?t=${th.id}">La scheda</a>`);
 }).catch(() => {});
 hideFF($('ul.nav'), pr.closest('.container > div') || pr);
 setW('soglia'); return true;
}

/* ===================== ROUTER DELLA PRIMA PAGINA ===================== */
let NAVW = '', pendingGoto = null;
function homeRoute(box) {
 const h = decodeURIComponent(location.hash.slice(1)); let [v, arg] = h.split('/'); let view = 'home';
 if (v === 'cielo' && W[arg] && renderCielo(arg)) view = 'cielo';
 else if (v === 'stella' && CH()[arg] && renderStella(arg)) view = 'stella';
 else if (v === 'guida' && renderGuida()) view = 'guida';
 $$('.view', box).forEach(s => s.classList.toggle('on', s.dataset.view === view));
 d.body.classList.remove('v-home', 'v-cielo', 'v-stella', 'v-guida'); d.body.classList.add('v-' + view);
 navOn(view === 'cielo' ? arg : view === 'guida' ? 'guida' : view === 'home' ? 'home' : '');
 if (view === 'home') { setW(curW); const t = pendingGoto || (/^p-|^h-/.test(v) ? v : null); pendingGoto = null; if (t) setTimeout(() => { const el = d.getElementById(t); el && el.scrollIntoView({ behavior: 'smooth' }); }, 80); }
 else scrollTo({ top: 0, behavior: 'instant' });
 reveal($(`.view[data-view="${view}"]`, box));
}
function navOn(k) { $$('nav.mn a', root).forEach(a => a.classList.toggle('on', a.dataset.nav === k)); }

/* ===================== PAGINE DI SERVIZIO (lista utenti, ricerca, editor…): un titolo come nel resto del sito ===================== */
function genericHead() {
 const c = $('.container'); if (!c || $('.tc-ghead', c)) return;
 const mt = $('.mtitle', c), raw = tx($('h1', mt || d.createElement('i'))) || tx(mt) || d.title.replace(/\s*-\s*Tre Cieli\s*$/i, '').trim(); if (!raw || /^tre cieli$/i.test(raw)) return;
 const w = raw.split(' '), last = w.length > 1 ? w.pop() : '';
 const h = d.createElement('header'); h.className = 'tc-ghead';
 const nav = $('ul.nav', c), links = nav ? $$('a', nav).map(a => [tx(a), a.getAttribute('href')]).filter(l => l[0] && l[1]) : [];
 if (!links.length) links.push(['Tre Cieli', '/']);
 h.innerHTML = `<div class="k">${links.map(l => `<a href="${esc(l[1])}">${esc(l[0])}</a>`).join('<i>✦</i>')}<i>✦</i><span>${esc(raw)}</span></div><h1>${esc(w.join(' '))}${last ? ' <em>' + esc(last) + '</em>' : ''}</h1>`;
 if (nav && nav.parentNode === c) { nav.after(h); nav.classList.add('tc-dup'); } else c.prepend(h);
 if (mt) { const mb = mt.closest('.mback') || mt; mb.classList.add('tc-dup'); }
}

/* ===================== AVVIO ===================== */
function searchIndex() {
 const secs = Object.keys(B).length ? Object.values(B).map(b => ({ id: b.id, n: SI(b.id).n })) : (store.get('secs') || []);
 if (Object.keys(B).length) store.set('secs', secs);
 const stars = CH();
 SEARCH_IDX = [
  ...secs.map(x => ({ t: x.n, s: 'sezione · ' + (worldOf(x.id) === 'soglia' ? 'fuori dal gioco' : W[worldOf(x.id)].n), h: '/?f=' + x.id, cls: CL[worldOf(x.id)] })),
  ...Object.keys(stars).map(k => ({ t: stars[k].n, s: 'stella · ' + W[stars[k].w].n, h: '/#stella/' + k, cls: CL[stars[k].w], pt: ptc(k, 80) })),
  { t: 'La guida', s: 'il velo, i tre cieli, le regole', h: '/#guida', cls: 'cS' },
  ...WORLDS.map(k => ({ t: W[k].n, s: 'cielo · ' + W[k].land, h: '/#cielo/' + k, cls: CL[k] }))
 ];
}
function boot() {
 const body = d.body; if (!body || $('#tc')) return;
 CFG = readCfg(); MENU = ffMenu(); ME = MENU.me;
 html.classList.add('tc-on', 'tcjs');
 body.insertBefore(root, body.firstChild);
 const candle = d.createElement('div'); candle.className = 'candle'; root.appendChild(candle);
 addEventListener('pointermove', e => { candle.style.setProperty('--mx', e.clientX + 'px'); candle.style.setProperty('--my', e.clientY + 'px'); });
 skyLayers(); bar();
 hideFF($('.Fixed'), $('.menuwrap.Ghost'), $('.menuwrap'));
 const view = d.createElement('main'); view.id = 'tc-main'; root.appendChild(view);
 /* le pagine di errore di ForumFree hanno id="board" e la classe error: la carta ad arco arriva da Colori e stili */
 const page = body.classList.contains('error') ? 'error' : body.id;
 let ok = false;
 try {
  if (page === 'board') {
   B = readBoard();
   view.innerHTML = homeHTML();
   arches(view); tonight(view); doors(view); feed(view); worldPlates(view); shards(view); venn(view); starmap(view); stato(view); rail(); homeObserver(view);
   const lastIds = Object.values(B).map(b => b.last && b.last.mid);
   loadUsers(lastIds).then(() => { feed(view); worldPlates(view); reveal(view); });
   hideFF($('ul.board'), $('ul.stats'), $('ul.nav'), $('#tc-cfg') && $('#tc-cfg').closest('table'), $('.container > table'));
   homeRoute(view); addEventListener('hashchange', () => homeRoute(view));
   intro(); ok = true;
  } else if (page === 'forum') ok = sectionPage(view);
  else if (page === 'topic') ok = topicPage(view);
  else if (page === 'profile') ok = profilePage(view);
 } catch (e) { console.error('Tre Cieli:', e); ok = false; }
 if (page === 'error') { view.remove(); html.classList.add('tc-error'); setW('soglia'); }
 else if (!ok) { view.remove(); html.classList.add('tc-generic'); setW('soglia'); try { genericHead(); } catch (e) { console.error('Tre Cieli:', e); } }
 else if (page !== 'board') { body.classList.add('v-page'); navOn(NAVW); reveal(view); }
 searchIndex(); pops(); almanac(); turns();
 /* scorciatoie interne: le arcate, la barra delle tavole, i pulsanti che scendono a una parte della pagina */
 d.addEventListener('click', e => {
  const a = e.target.closest('[data-goto]'); if (!a || !root.contains(a)) return; e.preventDefault(); const t = a.dataset.goto, el = d.getElementById(t);
  if (el && el.offsetParent !== null) el.scrollIntoView({ behavior: 'smooth' });
  else if (page === 'board') { pendingGoto = t; if (!location.hash || location.hash === '#') homeRoute(view); else location.hash = ''; }
  else location.href = '/#' + t;
 });
 d.addEventListener('click', e => { const a = e.target.closest('#tc a[href="#"]'); if (a && !a.dataset.goto && !a.dataset.ch && !a.dataset.ff && !a.closest('.toc') && !a.id) e.preventDefault(); });
 html.classList.remove('tc-wait');
}
if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})();
