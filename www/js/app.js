'use strict';
/* =========================================================
   Application : écrans, stockage, course GPS, muscu, récaps
   ========================================================= */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mmss = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? h + ':' + pad2(m) + ':' + pad2(x) : m + ':' + pad2(x); };
const cdown = s => mmss(Math.ceil(Math.max(0, s)));
const durTxt = s => { s = Math.round(s || 0); const h = Math.floor(s / 3600), m = Math.round(s % 3600 / 60); return h ? h + ' h ' + pad2(m) : m + ' min'; };
const kmF = (m, d = 2) => (m / 1000).toFixed(d).replace('.', ',');
const nF = (v, d = 1) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',');
const paceF = p => { if (!p || !isFinite(p) || p > 60) return '–'; let m = Math.floor(p), s = Math.round((p - m) * 60); if (s === 60) { m++; s = 0; } return m + ':' + pad2(s); };
const frD = (d, o) => (typeof d === 'string' ? parseD(d) : d).toLocaleDateString('fr-FR', o);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const todayISO = () => isoD(new Date());
const addDays = (t, n) => { const d = parseD(t); return isoD(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- icônes ---------- */
const IC = {
  spk: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>', spkx: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/>',
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="none"/>',
  hero: '<path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
  chart: '<path d="M4 20V11M10 20V5M16 20v-6M3 20h18"/>',
  run: '<circle cx="15" cy="4.5" r="2"/><path d="M5 20l4-5 3 2 1 4M8 10l3-3 4 1 2 3 3 1M11 7l-1 6 4 2"/>',
  dumb: '<path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11"/>',
  ellip: '<ellipse cx="12" cy="12" rx="9" ry="6"/><circle cx="12" cy="12" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3.2"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor" stroke="none"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  loc: '<path d="M12 2l7 19-7-4-7 4z"/>', loop: '<path d="M7 7a7 7 0 1 0 10 0"/><path d="M12 3v6M9 6l3 3 3-3"/>', refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>', skip: '<path d="M5 5l9 7-9 7zM18 5v14"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', back: '<path d="M15 5l-7 7 7 7"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3.5 4M16 6h3a3 3 0 0 1-3.5 4M12 13v4M8 21h8M9.5 17h5"/>',
  scale: '<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M8.5 10a4.5 4.5 0 0 1 7 0l-3.5 3"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',
  swap: '<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  mount: '<path d="M2 20l7-12 4 6 3-4 6 10z"/>', flame: '<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-4 5-4 7-1-1-2-2-2-4-2 2-3 5-3 9 0 4 3 7 7 7z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  dl: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', ul: '<path d="M12 15V3M7 8l5-5 5 5M5 21h14"/>',
  medal: '<circle cx="12" cy="15" r="6"/><path d="M8 3l4 6 4-6"/>', phone: '<rect x="7" y="2" width="10" height="20" rx="3"/><path d="M11 18h2"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', shirt: '<path d="M8 3l-5 3 2 5 3-1v11h8V10l3 1 2-5-5-3a4 4 0 0 1-8 0z"/>'
};
const ic = (n, cls = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true">${IC[n]}</svg>`;
const KIND = { run: { n: 'Course', i: 'run' }, gym: { n: 'Muscu', i: 'dumb' }, ellip: { n: 'Elliptique', i: 'ellip' }, rest: { n: 'Repos', i: 'clock' } };

/* ---------- stockage ---------- */
const DB = {
  db: null, ok: false,
  async open() {
    try {
      this.db = await new Promise((res, rej) => { const r = indexedDB.open('coach-app', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('routes'); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
      this.ok = true;
    } catch (e) { this.ok = false; }
  },
  req(st, mode, f) { return new Promise((res, rej) => { const t = this.db.transaction(st, mode); const q = f(t.objectStore(st)); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); },
  async get(st, k) { if (!this.ok) { try { return JSON.parse(localStorage.getItem(st + ':' + k)); } catch (e) { return null; } } return this.req(st, 'readonly', s => s.get(k)); },
  async set(st, k, v) { if (!this.ok) { try { localStorage.setItem(st + ':' + k, JSON.stringify(v)); } catch (e) { } return; } return this.req(st, 'readwrite', s => s.put(v, k)); },
  async del(st, k) { if (!this.ok) { localStorage.removeItem(st + ':' + k); return; } return this.req(st, 'readwrite', s => s.delete(k)); },
  async all(st) {
    if (!this.ok) { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(st + ':')) o[k.slice(st.length + 1)] = JSON.parse(localStorage.getItem(k)); } return o; }
    const keys = await this.req(st, 'readonly', s => s.getAllKeys()), vals = await this.req(st, 'readonly', s => s.getAll());
    return Object.fromEntries(keys.map((k, i) => [k, vals[i]]));
  },
  async clear(st) { if (!this.ok) { Object.keys(localStorage).filter(k => k.startsWith(st + ':')).forEach(k => localStorage.removeItem(k)); return; } return this.req(st, 'readwrite', s => s.clear()); }
};
const START0 = '2026-12-18';
const DEF = () => ({ v: 1, cfg: { start: todayISO() > START0 ? todayISO() : START0, kg0: 0, h: 0, age: 0, voice: true, beep: true, cont: true }, plan: {}, acts: [], weights: [], tpls: clone(DEFAULT_TPLS), av: { name: 'Turbo', skin: 0, hair: 0, style: 0, eq: { ...DEFAULT_EQ }, title: 'ti0' }, seen: { items: {}, tro: {} } });
let S = DEF(), GC = null, saveT = 0;
function save() { GC = null; clearTimeout(saveT); saveT = setTimeout(() => DB.set('kv', 'state', S).catch(() => toast('Sauvegarde impossible')), 120); }

/* ---------- programme ---------- */
const progIdx = t => Math.round((parseD(t) - parseD(S.cfg.start)) / 864e5);
function basePlan(t) {
  const i = progIdx(t); if (i < 0) return null; if (i >= 84 && !S.cfg.cont) return null;
  const w = Math.floor(i / 7), d = i % 7;
  if (d === 6) return { t: 'rest' };
  if (d % 2 === 0) return { t: 'run' };
  return { t: 'gym', tpl: GYM_ROT[(w * 3 + (d - 1) / 2) % GYM_ROT.length] };
}
const planOf = t => (S.plan[t] !== undefined ? S.plan[t] : basePlan(t));
const progWeek = t => Math.max(0, Math.floor(progIdx(t) / 7));
const actsOn = t => S.acts.filter(a => a.date === t).sort((a, b) => a.at - b.at);
const tplById = id => id === 'gen' ? S.gen : S.tpls.find(t => t.id === id);
const tplMin = t => Math.round(((t.warm ? 300 : 0) + (t.fin ? 600 : 0) + t.items.reduce((a, i) => a + i.sets * ((EX[i.ex]?.timed ? (EX[i.ex].sec || 30) : 40) + i.rest), 0)) / 60 / 5) * 5;
function planDone(t) { const p = planOf(t); if (!p || p.t === 'rest') return false; return actsOn(t).some(a => a.t === p.t || (p.t === 'run' && a.t === 'ellip')); }
const PLANP = { planned: t => { const p = planOf(t); return p && p.t !== 'rest' ? p : null; }, progWeek: wk => Math.floor(progIdx(wk) / 7) };
const game = () => GC || (GC = runGame(S, PLANP));
function planName(p) { if (!p) return 'Libre'; if (p.t === 'run') return 'Course'; if (p.t === 'gym') return tplById(p.tpl)?.n || 'Muscu'; if (p.t === 'ellip') return 'Elliptique'; return 'Repos'; }
function planDesc(p) {
  if (!p) return ''; if (p.t === 'run') return p.km ? 'Boucle de ' + nF(p.km) + ' km autour de toi' : 'Choisis tes km, je te propose une boucle';
  if (p.t === 'gym') { const t = tplById(p.tpl); return t ? (t.d ? t.d + ' · ' : '') + t.items.length + ' exercices' : ''; }
  if (p.t === 'ellip') return (p.min || 30) + ' min à allure modérée'; return 'Récupération : marche tranquille ou étirements';
}

/* ---------- son, voix, écran allumé ---------- */
let AC = null, WL = null;
function audio() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) { } }
function beep(f = 880, d = .14, n = 1) {
  if (!AC || !S.cfg.beep) return;
  try { for (let j = 0; j < n; j++) { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + j * .2; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .05); } } catch (e) { }
}
/* ---------- appli native iPhone (Capacitor) ---------- */
const NATIVE = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
const RC = NATIVE ? (window.capacitorExports || Capacitor).registerPlugin('RunCoach') : null;
function say(t, queue) { if (!S.cfg.voice) return; if (NATIVE) { RC.speak({ text: t }).catch(() => { }); return; } try { const s = speechSynthesis; if (!queue) s.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.rate = 1.02; s.speak(u); } catch (e) { } }
async function wake() { if (NATIVE) { if (!RUN) RC.keepAwake({ on: true }).catch(() => { }); return; } try { if (navigator.wakeLock && (!WL || WL.released)) WL = await navigator.wakeLock.request('screen'); } catch (e) { } }
function unwake() { if (NATIVE) { RC.keepAwake({ on: false }).catch(() => { }); return; } try { WL && WL.release(); } catch (e) { } WL = null; }

/* ---------- interface de base ---------- */
let TAB = 'home';
function toast(t, ms = 2600) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), ms); }
function sheet(html) { $('#sh').innerHTML = '<div class="grab"></div>' + html; $('#sheet').classList.add('on'); $('#sh').scrollTop = 0; }
function closeSheet() { $('#sheet').classList.remove('on'); }
let MAPS = [];
function openFull(html) { const f = $('#full'); f.innerHTML = html; f.classList.add('on'); f.scrollTop = 0; document.body.style.overflow = 'hidden'; }
function closeFull() { for (const m of MAPS) try { m.remove(); } catch (e) { } MAPS = []; const f = $('#full'); f.classList.remove('on'); f.innerHTML = ''; document.body.style.overflow = ''; }
const isStandalone = () => NATIVE || matchMedia('(display-mode: standalone)').matches || navigator.standalone;

function render() {
  GC = null; const v = $('#view');
  v.innerHTML = ({ home: scrHome, cal: scrCal, hero: scrHero, me: scrMe })[TAB]();
  $$('#tabs [data-tab]').forEach(b => b.toggleAttribute('aria-current', b.dataset.tab === TAB));
  const g = game(), unseen = Object.keys(g.items).some(k => !S.seen.items[k]) || Object.keys(g.un).some(k => !S.seen.tro[k]);
  $('#heroDot').style.display = unseen && TAB !== 'hero' ? 'block' : 'none';
  if (TAB === 'me') { drawWeight(); }
  if (TAB === 'hero') { for (const k in g.items) S.seen.items[k] = 1; if (HT === 'tro') for (const k in g.un) S.seen.tro[k] = 1; save(); }
}
function go(tab) { TAB = tab; render(); scrollTo(0, 0); }

/* ---------- ACCUEIL ---------- */
function weekStrip(mon) {
  const t = todayISO();
  return `<div class="week">${Array.from({ length: 7 }, (_, j) => {
    const d = addDays(mon, j), p = planOf(d), A = actsOn(d), done = planDone(d) || (A.length && (!p || p.t === 'rest'));
    const k = A.length ? A[0].t : p ? p.t : null;
    return `<button class="wd${d === t ? ' today' : ''}" data-a="day" data-v="${d}"><span>${cap(frD(d, { weekday: 'short' }).replace('.', ''))}</span><b>${parseD(d).getDate()}</b><span class="dt ${k || 'rest'}${k && k !== 'rest' && !done ? ' o' : ''}">${done ? ic('check') : ''}</span></button>`;
  }).join('')}</div>`;
}
function chalBlock(wk) {
  const g = game(), W = g.weeks[wk], ch = W ? W.ch : weekChallenges(wk, Math.floor(progIdx(wk) / 7)), p = W ? W.p : {};
  return `<div class="card" style="padding:4px 16px">${ch.map(c => { const v = Math.min(c.goal, p[c.id] || 0), ok = W && W.done[c.id]; return `<div class="chal${ok ? ' ok' : ''}"><span class="ic ${ok ? 'w' : 'rest'}">${ic(ok ? 'check' : 'bolt')}</span><div class="t"><b>${esc(c.n)}</b><div class="bar"><i class="${ok ? 'gold' : 'acc'}" style="width:${v / c.goal * 100}%"></i></div><span class="sm mut">${c.u === 'kg' ? nF(v / 1000) + ' / ' + nF(c.goal / 1000) + ' t' : c.goal > 1 ? nF(v) + ' / ' + nF(c.goal) + ' ' + c.u : ok ? 'Réussi' : 'À faire'}</span></div><span class="x">+${c.x}</span></div>`; }).join('')}</div>`;
}
function actRow(a) {
  const k = KIND[a.t], s = a.t === 'run' ? (a.dist ? kmF(a.dist) + ' km · ' : '') + durTxt(a.mov || a.dur) + (a.dist && a.mov ? ' · ' + paceF(a.mov / 60 / (a.dist / 1000)) + ' /km' : '') : a.t === 'gym' ? esc(a.tplName || 'Muscu') + ' · ' + durTxt(a.dur) + (a.vol ? ' · ' + nF(a.vol / 1000) + ' t' : '') : durTxt(a.dur);
  const e = game().by[a.id];
  return `<button class="li" data-a="recap" data-v="${a.id}"><span class="ic ${a.t}">${ic(k.i)}</span><span class="t"><b>${k.n}${a.gps ? ' GPS' : ''} · ${cap(frD(a.date, { weekday: 'short', day: 'numeric', month: 'short' }))}</b><span>${s}</span></span><span class="num" style="color:var(--acc2);font-size:18px">${e ? '+' + (e.x1 - e.x0) : ''}</span></button>`;
}
function scrHome() {
  const g = game(), A = xpIn(g.xp), t = todayISO(), av = S.av, title = TITLES.find(x => x.id === av.title)?.n || 'Débutant motivé';
  let d = t, p = planOf(t), pre = '';
  if (!p) { if (progIdx(t) < 0) { d = S.cfg.start; p = planOf(d); pre = progIdx(t) === -1 ? 'Le programme commence demain' : 'Début le ' + frD(d, { day: 'numeric', month: 'long' }); } }
  const done = p && planDone(d), k = p ? p.t : 'rest';
  const art = k === 'run' ? figSVG('run') : k === 'gym' ? figSVG(tplById(p.tpl)?.items[0]?.ex || 'squat') : k === 'ellip' ? figSVG('ellip') : figSVG('walk');
  const kick = pre || "Aujourd'hui · " + frD(d, { weekday: 'long', day: 'numeric', month: 'long' });
  let card = `<div class="today ${k}"><div class="art">${art}</div><div class="k">${esc(kick)}</div><h2>${esc(p ? planName(p) : 'Séance libre')}</h2><p>${esc(p ? planDesc(p) : 'Pas de séance prévue. Lance ce que tu veux.')}</p>`;
  if (done) card += `<div class="done">${ic('check')} Séance faite</div><div class="acts"><button class="btn white" data-a="recap" data-v="${actsOn(d).slice(-1)[0].id}">Voir le récap</button><button class="btn ghost" data-a="goMenu">Encore une séance</button></div>`;
  else if (k === 'rest') card += `<div class="acts"><button class="btn white" data-a="goMenu">S'entraîner quand même</button></div>`;
  else card += `<div class="acts"><button class="btn white big" data-a="startPlan" data-v="${d}" ${pre && d !== t ? '' : ''}>${ic('play')} Démarrer</button><button class="btn ghost" data-a="day" data-v="${d}">Modifier</button></div>`;
  card += '</div>';
  const inst = !isStandalone() ? `<button class="install" data-a="install"><span class="ic gym">${ic('phone')}</span><span style="text-align:left"><b>Installe l'appli sur ton iPhone</b>Partager, puis « Sur l'écran d'accueil »</span></button>` : '';
  const last = S.acts.slice().sort((a, b) => b.at - a.at).slice(0, 3);
  return `${inst}<div class="hello"><button class="av" data-a="tab" data-v="hero">${heroSVG(av.eq, av, { lv: g.lv, still: true })}</button><div><span class="mut sm">${esc(title)}</span><b>Salut ${esc(av.name)} !</b></div><button class="lv" data-a="tab" data-v="hero"><span class="mut sm">Niveau</span><b class="num">${g.lv}</b></button></div>
  <div class="bar" style="margin:-6px 0 16px"><i style="width:${A.a / A.b * 100}%"></i></div>
  ${card}
  <div class="sec"><h2>Lancer</h2></div>
  <div class="quick"><button data-a="runMenu" data-v="gps"><span class="ic run">${ic('run')}</span>Course</button><button data-a="gymMenu"><span class="ic gym">${ic('dumb')}</span>Muscu</button><button data-a="runMenu" data-v="ellip"><span class="ic ellip">${ic('ellip')}</span>Elliptique</button><button data-a="manual"><span class="ic rest">${ic('edit')}</span>Saisir</button></div>
  <div class="sec"><h2>Défis de la semaine</h2><span class="sm mut">Se renouvellent lundi</span></div>${chalBlock(mondayOf(t))}
  <div class="sec"><h2>Cette semaine</h2><button data-a="tab" data-v="cal">Calendrier</button></div>${weekStrip(mondayOf(t))}
  <div class="sec"><h2>Dernières activités</h2>${S.acts.length > 3 ? '<button data-a="history">Tout voir</button>' : ''}</div>
  ${last.length ? `<div class="list">${last.map(actRow).join('')}</div>` : `<div class="card empty">Tes séances apparaîtront ici avec leur récap.</div>`}`;
}

/* ---------- CALENDRIER ---------- */
let CAL = null;
function scrCal() {
  const t = todayISO(); if (!CAL) { const d = new Date(); CAL = { y: d.getFullYear(), m: d.getMonth(), sel: t }; if (progIdx(t) < 0) { const s = parseD(S.cfg.start); CAL = { y: s.getFullYear(), m: s.getMonth(), sel: S.cfg.start }; } }
  const first = new Date(CAL.y, CAL.m, 1), off = (first.getDay() + 6) % 7, start = new Date(CAL.y, CAL.m, 1 - off);
  const n = Math.ceil((off + new Date(CAL.y, CAL.m + 1, 0).getDate()) / 7) * 7;
  let cells = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<div class="h">${x}</div>`).join('');
  for (let j = 0; j < n; j++) {
    const dd = new Date(start.getFullYear(), start.getMonth(), start.getDate() + j), d = isoD(dd), p = planOf(d), A = actsOn(d);
    const k = A.length ? A[0].t : p ? p.t : null, done = planDone(d) || (A.length > 0);
    cells += `<button class="cd${dd.getMonth() !== CAL.m ? ' out' : ''}${d === t ? ' today' : ''}${d === CAL.sel ? ' sel' : ''}" data-a="calSel" data-v="${d}">${dd.getDate()}<span class="dt ${k || 'rest'}${k && k !== 'rest' && !done ? ' o' : ''}">${done ? ic('check') : ''}</span></button>`;
  }
  return `<div class="top"><h1>Calendrier</h1><span class="sp"></span><button class="btn soft sm" data-a="calToday">Aujourd'hui</button></div>
  <div class="mhead"><button data-a="calMove" data-v="-1" aria-label="Mois précédent">‹</button><h2>${frD(first, { month: 'long', year: 'numeric' })}</h2><button data-a="calMove" data-v="1" aria-label="Mois suivant">›</button></div>
  <div class="cal">${cells}</div>
  <div class="legend"><span><i style="background:var(--acc)"></i>Course</span><span><i style="background:var(--blue)"></i>Muscu</span><span><i style="background:#7a5af5"></i>Elliptique</span><span><i style="box-shadow:inset 0 0 0 2px var(--mut)"></i>Prévu</span></div>
  ${dayBlock(CAL.sel)}`;
}
function dayBlock(d) {
  const p = planOf(d), A = actsOn(d), done = planDone(d), ov = S.plan[d] !== undefined;
  return `<div class="sec"><h2>${cap(frD(d, { weekday: 'long', day: 'numeric', month: 'long' }))}</h2></div>
  <div class="card"><div class="row"><span class="ic ${p ? p.t : 'rest'}">${ic(KIND[p ? p.t : 'rest'].i)}</span><div style="flex:1"><b style="font-size:18px">${esc(p ? planName(p) : 'Rien de prévu')}</b>${ov ? ' <span class="pill acc">Modifié</span>' : ''}${done ? ' <span class="pill ok">Fait</span>' : ''}<div class="sm mut">${esc(p ? planDesc(p) : 'Ajoute une séance si tu veux.')}</div></div></div>
  ${p && p.t === 'gym' && tplById(p.tpl) ? `<div class="chips" style="margin-top:12px">${tplById(p.tpl).items.map(i => `<span class="chip">${esc(EX[i.ex].n)}</span>`).join('')}</div>` : ''}
  <div class="row wrap" style="margin-top:14px">${p && p.t !== 'rest' && !done ? `<button class="btn acc sm" data-a="startPlan" data-v="${d}">${ic('play')} Démarrer</button>` : ''}<button class="btn soft sm" data-a="dayEdit" data-v="${d}">${ic('edit')} Modifier</button><button class="btn soft sm" data-a="dayMove" data-v="${d}">${ic('swap')} Déplacer</button><button class="btn soft sm" data-a="manual" data-v="${d}">${ic('plus')} Saisir</button></div></div>
  ${A.length ? `<div class="list" style="margin-top:10px">${A.map(actRow).join('')}</div>` : ''}`;
}

/* ---------- HÉROS ---------- */
let HT = 'gear', HS = 'top';
function statBars(g) {
  const c = g.c, t = todayISO(); let pl = 0, ok = 0;
  for (let j = 0; j < 28; j++) { const d = addDays(t, -j); const p = PLANP.planned(d); if (p) { pl++; if (planDone(d)) ok++; } }
  return [['Endurance', Math.min(100, c.km)], ['Vitesse', c.bestPace ? Math.max(0, Math.min(100, (12 - c.bestPace) / 7 * 100)) : 0], ['Force', Math.min(100, c.vol / 1500 + c.prs)], ['Régularité', pl ? ok / pl * 100 : 0], ['Grimpe', Math.min(100, c.dp / 10)]].map(([n, v]) => [n, Math.round(v)]);
}
function scrHero() {
  const g = game(), av = S.av, A = xpIn(g.xp), title = TITLES.find(x => x.id === av.title)?.n || 'Débutant motivé';
  let body = '';
  if (HT === 'gear') {
    const L = ITEMS.filter(i => i.s === HS);
    body = `<div class="chips" style="margin-bottom:12px">${Object.entries(SLOTS).map(([k, n]) => `<button class="chip${k === HS ? ' on' : ''}" data-a="slot" data-v="${k}">${n}</button>`).join('')}</div>
    <div class="tiles">${L.map(it => { const u = g.items[it.id], on = av.eq[HS] === it.id, nw = u && it.u && !S.seen.items[it.id]; const eq = { ...av.eq, [HS]: it.id }; return `<button class="tile${u ? '' : ' lock'}${on ? ' on' : ''}" data-a="equip" data-v="${it.id}"><div class="pv">${heroSVG(eq, av, { lv: g.lv, bg: HS === 'bg', pet: HS === 'pet', still: true })}</div>${esc(it.n)}<span class="lk">${u ? (on ? 'Équipé' : 'Débloqué') : unlockTxt(it.u)}</span>${nw ? '<span class="pill acc new">Nouveau</span>' : ''}</button>`; }).join('')}</div>`;
  } else if (HT === 'tro') {
    const n = Object.keys(g.un).length;
    body = `<p class="mut" style="margin-bottom:10px">${n} sur ${TROPHIES.length} débloqués</p>` + Object.entries(TCAT).map(([c, cn]) => { const L = TROPHIES.filter(t => t.cat === c); return `<div class="sec" style="margin-top:14px"><h2 style="font-size:20px">${cn}</h2><span class="sm mut">${L.filter(t => g.un[t.id]).length} / ${L.length}</span></div><div class="trs">${L.map(t => { const u = g.un[t.id]; return `<div class="tr${u ? '' : ' lock'}"><div class="md ${t.t}">${ic(u ? 'trophy' : 'lock')}</div><b>${esc(t.n)}</b><span>${esc(t.d)}</span><span>${u ? frD(u.d, { day: 'numeric', month: 'short' }) + ' · +' + t.x + ' XP' : TIER[t.t] + ' · +' + t.x + ' XP'}</span></div>`; }).join('')}</div>`; }).join('');
  } else if (HT === 'titles') {
    body = `<div class="list">${TITLES.map(ti => { const u = g.titles[ti.id], on = av.title === ti.id; return `<button class="li" data-a="title" data-v="${ti.id}" ${u ? '' : 'disabled'} style="${u ? '' : 'opacity:.5'}"><span class="ic ${u ? 'w' : 'rest'}">${ic(u ? 'medal' : 'lock')}</span><span class="t"><b>${esc(ti.n)}</b><span>${u ? (on ? 'Titre affiché' : 'Toucher pour afficher') : unlockTxt(ti.u)}</span></span>${on ? `<span class="pill ok">Actif</span>` : ''}</button>`; }).join('')}</div>`;
  } else {
    const wks = Object.values(g.weeks).sort((a, b) => b.wk < a.wk ? -1 : 1).filter(w => w.wk !== mondayOf(todayISO()));
    body = `<div class="sec" style="margin-top:4px"><h2 style="font-size:20px">Cette semaine</h2></div>${chalBlock(mondayOf(todayISO()))}<div class="sec"><h2 style="font-size:20px">Semaines passées</h2><span class="sm mut">${g.c.chal} défis réussis</span></div>${wks.length ? `<div class="list">${wks.map(w => `<div class="li"><span class="ic ${Object.keys(w.done).length === 3 ? 'w' : 'rest'}">${ic('bolt')}</span><span class="t"><b>Semaine du ${frD(w.wk, { day: 'numeric', month: 'short' })}</b><span>${w.ch.map(c => (w.done[c.id] ? '✓ ' : '✗ ') + c.n).join(' · ')}</span></span><span class="num">${Object.keys(w.done).length}/3</span></div>`).join('')}</div>` : '<div class="card empty">Rien pour l\'instant.</div>'}`;
  }
  return `<div class="top"><h1>Héros</h1><span class="sp"></span><button class="btn soft sm" data-a="avatar">${ic('edit')} Personnaliser</button></div>
  <div class="stage">${heroSVG(av.eq, av, { lv: g.lv })}</div>
  <div class="hname"><h1>${esc(av.name)}</h1><p>${esc(title)} · niveau ${g.lv}</p></div>
  <div class="bar" style="height:12px"><i style="width:${A.a / A.b * 100}%"></i></div><div class="xpline"><span>${A.a} / ${A.b} XP</span><span>${g.xp} XP au total</span></div>
  <div class="card" style="margin-top:14px">${statBars(g).map(([n, v]) => `<div class="stat"><span>${n}</span><div class="bar"><i style="width:${v}%"></i></div><span>${v}</span></div>`).join('')}</div>
  <div class="seg" style="margin:18px 0 14px">${[['gear', 'Tenue'], ['tro', 'Trophées'], ['titles', 'Titres'], ['chal', 'Défis']].map(([k, n]) => `<button aria-pressed="${HT === k}" data-a="htab" data-v="${k}">${n}</button>`).join('')}</div>
  ${body}`;
}

/* ---------- PROFIL / STATS ---------- */
function scrMe() {
  const g = game(), c = g.c, runs = S.acts.filter(a => a.t === 'run'), tot = S.acts.reduce((s, a) => s + (a.dur || 0), 0);
  const W = []; const mon = mondayOf(todayISO());
  for (let j = 7; j >= 0; j--) { const wk = addDays(mon, -7 * j); const v = runs.filter(a => mondayOf(a.date) === wk).reduce((s, a) => s + (a.dist || 0), 0) / 1000; W.push([wk, v]); }
  const mx = Math.max(5, ...W.map(w => w[1]));
  const ws = S.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1), cur = ws.length ? ws[ws.length - 1].kg : +S.cfg.kg0, bmi = cur / ((S.cfg.h / 100) ** 2);
  const rec = [];
  if (c.maxDist) rec.push(['Plus longue course', nF(c.maxDist, 2) + ' km']);
  if (c.bestPace) rec.push(['Meilleure allure', paceF(c.bestPace) + ' /km']);
  if (c.bestSplit) rec.push(['Kilomètre le plus rapide', mmss(c.bestSplit)]);
  if (c.maxDp) rec.push(['Plus gros dénivelé', Math.round(c.maxDp) + ' m']);
  for (const k of Object.keys(c.best).sort((a, b) => c.best[b] - c.best[a]).slice(0, 6)) rec.push([EX[k]?.n || k, nF(c.best[k]) + ' kg']);
  return `<div class="top"><h1>Mes stats</h1><span class="sp"></span><button class="xbtn" data-a="settings" aria-label="Réglages">${ic('gear')}</button></div>
  <div class="tot"><div class="hl"><span class="num">${nF(c.km)}</span><span>km courus</span></div><div><span class="num">${S.acts.length}</span><span>séance${S.acts.length > 1 ? 's' : ''}</span></div><div><span class="num">${durTxt(tot)}</span><span>d'entraînement</span></div><div><span class="num">${Math.round(c.dp)} m</span><span>de dénivelé</span></div><div><span class="num">${nF(c.vol / 1000)} t</span><span>soulevées</span></div><div><span class="num">${Object.keys(g.un).length}</span><span>trophées</span></div></div>
  <div class="sec"><h2>Kilomètres par semaine</h2></div>
  <div class="card"><div class="bars">${W.map(([wk, v], j) => `<div><span>${v ? nF(v) : ''}</span><i class="${j === W.length - 1 ? 'cur' : ''}" style="height:${v / mx * 100}%"></i><span>${frD(wk, { day: 'numeric', month: 'numeric' })}</span></div>`).join('')}</div></div>
  <div class="sec"><h2>Poids</h2><button data-a="weigh">Ajouter</button></div>
  <div class="card"><div class="row" style="justify-content:space-between"><div><span class="num" style="font-size:36px">${nF(cur)} kg</span><div class="sm mut">Départ ${nF(+S.cfg.kg0)} kg · ${cur <= S.cfg.kg0 ? '−' : '+'}${nF(Math.abs(S.cfg.kg0 - cur))} kg · IMC ${nF(bmi)}</div></div></div><svg class="chart" id="wchart"></svg>
  ${ws.length ? `<div class="list" style="background:transparent;margin-top:6px">${ws.slice().reverse().slice(0, 4).map(w => `<div class="li" style="padding:8px 0;min-height:0"><span class="t"><b>${nF(w.kg)} kg</b><span>${cap(frD(w.d, { weekday: 'long', day: 'numeric', month: 'long' }))}</span></span><button class="xbtn" data-a="delW" data-v="${w.d}" aria-label="Supprimer">${ic('trash')}</button></div>`).join('')}</div>` : '<p class="sm mut">Pèse-toi une fois par semaine, le matin à jeun.</p>'}</div>
  ${rec.length ? `<div class="sec"><h2>Records</h2></div><div class="list">${rec.map(([a, b]) => `<div class="li"><span class="t"><b>${esc(a)}</b></span><span class="num" style="font-size:20px">${b}</span></div>`).join('')}</div>` : ''}
  <div class="sec"><h2>Historique</h2>${S.acts.length ? '<button data-a="history">Tout voir</button>' : ''}</div>
  ${S.acts.length ? `<div class="list">${S.acts.slice().sort((a, b) => b.at - a.at).slice(0, 5).map(actRow).join('')}</div>` : '<div class="card empty">Aucune séance pour l\'instant.</div>'}
  <div class="sec"><h2>Réglages</h2></div>
  <div class="list">
  <button class="li" data-a="tplList"><span class="ic gym">${ic('dumb')}</span><span class="t"><b>Mes séances de muscu</b><span>Modifier A et B, créer les tiennes</span></span><span class="chev">›</span></button>
  <button class="li" data-a="library"><span class="ic gym">${ic('list')}</span><span class="t"><b>Bibliothèque d'exercices</b><span>${Object.values(EX).filter(x => !x.hidden).length} exercices animés</span></span><span class="chev">›</span></button>
  <button class="li" data-a="settings"><span class="ic rest">${ic('gear')}</span><span class="t"><b>Profil et programme</b><span>Taille, poids, date de début, voix</span></span><span class="chev">›</span></button>
  <button class="li" data-a="backup"><span class="ic rest">${ic('dl')}</span><span class="t"><b>Sauvegarde</b><span>Exporter ou importer tes données</span></span><span class="chev">›</span></button>
  <button class="li" data-a="install"><span class="ic rest">${ic('phone')}</span><span class="t"><b>Installer sur l'iPhone</b><span>${isStandalone() ? 'Déjà installée' : 'Ajouter à l\'écran d\'accueil'}</span></span><span class="chev">›</span></button>
  </div>`;
}
function drawWeight() {
  const s = $('#wchart'); if (!s) return;
  const w = s.clientWidth || 340, h = 180, P = { l: 34, r: 12, t: 14, b: 24 };
  const W = S.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1);
  const pts = W.length && W[0].d <= S.cfg.start ? W : [{ d: S.cfg.start, kg: +S.cfg.kg0 }, ...W];
  const xs = pts.map(p => parseD(p.d).getTime()), ys = pts.map(p => p.kg);
  const x0 = Math.min(...xs), x1 = Math.max(...xs, x0 + 864e5 * 21), y0 = Math.floor(Math.min(...ys, S.cfg.kg0 - 11)), y1 = Math.ceil(Math.max(...ys) + 1);
  const X = v => P.l + (v - x0) / (x1 - x0) * (w - P.l - P.r), Y = v => P.t + (y1 - v) / (y1 - y0) * (h - P.t - P.b);
  const st = y1 - y0 > 14 ? 5 : y1 - y0 > 7 ? 2 : 1;
  let g = '<defs><linearGradient id="wgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--blue)" stop-opacity=".22"/><stop offset="1" stop-color="var(--blue)" stop-opacity="0"/></linearGradient></defs>';
  for (let v = Math.ceil(y0 / st) * st; v <= y1; v += st) g += `<line x1="${P.l}" x2="${w - P.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${P.l - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="var(--mut)">${v}</text>`;
  const tg = S.cfg.kg0 - 10; g += `<line x1="${P.l}" x2="${w - P.r}" y1="${Y(tg)}" y2="${Y(tg)}" stroke="var(--acc)" stroke-dasharray="4 5"/><text x="${w - P.r}" y="${Y(tg) - 5}" text-anchor="end" font-size="11" fill="var(--acc)">Objectif ${nF(tg)} kg</text>`;
  const fd = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  g += `<text x="${P.l}" y="${h - 6}" font-size="11" fill="var(--mut)">${fd(x0)}</text><text x="${w - P.r}" y="${h - 6}" text-anchor="end" font-size="11" fill="var(--mut)">${fd(x1)}</text>`;
  const line = pts.map((p, i) => (i ? 'L' : 'M') + X(xs[i]).toFixed(1) + ' ' + Y(p.kg).toFixed(1)).join('');
  if (pts.length > 1) g += `<path d="${line}L${X(xs[xs.length - 1]).toFixed(1)} ${h - P.b}L${X(xs[0]).toFixed(1)} ${h - P.b}Z" fill="url(#wgr)"/>`;
  g += `<path d="${line}" fill="none" stroke="var(--blue)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>` + pts.map((p, i) => `<circle cx="${X(xs[i])}" cy="${Y(p.kg)}" r="${i === pts.length - 1 ? 6 : 3.5}" fill="${i === pts.length - 1 ? 'var(--bg)' : 'var(--blue)'}" stroke="var(--blue)" stroke-width="${i === pts.length - 1 ? 3 : 0}"/>`).join('');
  s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.innerHTML = g;
}

/* ---------- panneaux ---------- */
function goMenu() {
  const t = todayISO(), p = planOf(t);
  sheet(`<h2>C'est parti !</h2><p class="mut">Choisis ta séance.</p>
  ${p && p.t !== 'rest' && !planDone(t) ? `<button class="opt" data-a="startPlan" data-v="${t}"><span class="ic ${p.t}">${ic(KIND[p.t].i)}</span><span class="t"><b>Séance du jour : ${esc(planName(p))}</b><span>${esc(planDesc(p))}</span></span></button>` : ''}
  <button class="opt" data-a="runMenu" data-v="gps"><span class="ic run">${ic('run')}</span><span class="t"><b>Course</b><span>Boucle proposée selon tes km, trajet, dénivelé, allure</span></span></button>
  <button class="opt" data-a="gymMenu"><span class="ic gym">${ic('dumb')}</span><span class="t"><b>Musculation</b><span>Séance guidée, chronos et charges</span></span></button>
  <button class="opt" data-a="runMenu" data-v="ellip"><span class="ic ellip">${ic('ellip')}</span><span class="t"><b>Elliptique</b><span>Chrono de la séance</span></span></button>
  <button class="opt" data-a="manual"><span class="ic rest">${ic('edit')}</span><span class="t"><b>Saisir une séance déjà faite</b><span>Avec une autre appli ou sans téléphone</span></span></button>
  <button class="opt" data-a="weigh"><span class="ic w">${ic('scale')}</span><span class="t"><b>Noter mon poids</b><span>+5 XP</span></span></button>`);
}
function runMenu(mode) { if (mode === 'gps') loopPlan('free'); else startRun(mode || 'ellip', 'free'); }
function tplOpt(tp, hl) { return `<button class="opt" data-a="startGym" data-v="${esc(tp.id)}" ${hl ? 'style="box-shadow:inset 0 0 0 2.5px var(--acc)"' : ''}><span class="ic gym">${tp.id.length <= 2 ? esc(tp.id) : ic('dumb')}</span><span class="t"><b>${esc(tp.n)}</b><span>${tp.d ? esc(tp.d) + ' · ' : ''}${tp.items.length} exercices · ≈ ${tplMin(tp)} min</span></span></button>`; }
function gymMenu() {
  const t = todayISO(), p = planOf(t), pt = p && p.t === 'gym' ? tplById(p.tpl) : null;
  sheet(`<h2>Musculation</h2><p class="mut">${Object.values(EX).filter(x => !x.hidden).length} exercices animés. Tu peux ajouter des séries ou des exercices pendant la séance.</p>
  <button class="opt surp" data-a="genSheet"><span class="ic">${ic('bolt')}</span><span class="t"><b>Séance surprise</b><span>Une séance différente à chaque fois, selon la zone et le temps que tu as</span></span><span class="chev">›</span></button>
  ${pt ? `<div class="sec" style="margin-top:16px"><h2 style="font-size:20px">Prévue aujourd'hui</h2></div>${tplOpt(pt, true)}` : ''}
  <div class="sec" style="margin-top:16px"><h2 style="font-size:20px">Toutes les séances</h2><span class="sm mut">${S.tpls.length}</span></div>
  ${S.tpls.filter(tp => tp !== pt).map(tp => tplOpt(tp)).join('')}
  <button class="opt" data-a="startGym" data-v="free"><span class="ic rest">${ic('plus')}</span><span class="t"><b>Séance libre</b><span>Choisis tes exercices au fur et à mesure</span></span></button>
  <button class="opt" data-a="tplEdit" data-v="new"><span class="ic rest">${ic('edit')}</span><span class="t"><b>Créer une séance</b><span>Elle sera disponible ici et dans le calendrier</span></span></button>`);
}
/* ---------- séance surprise ---------- */
let GS = { f: 'full', m: 30, t: null };
// sous-groupes pour équilibrer : quadriceps / arrière des jambes / mollets, biceps / triceps, avant / arrière des épaules
const SUB = x => x.cat === 'jambes' ? (/Mollets/.test(x.c) ? 'mol' : /^(Ischio|Fessiers)/.test(x.c) ? 'post' : 'quad') : x.cat === 'bras' ? (/Triceps/.test(x.c) ? 'tri' : 'bi') : x.cat === 'epaules' ? (['revfly', 'yraise'].includes(x.id) ? 'arr' : 'av') : x.cat;
function genMake() {
  const f = GS.f, R = GEN[f], n = GS.m <= 20 ? 4 : GS.m <= 30 ? 6 : GS.m <= 45 ? 7 : 8, circ = f === 'cardio';
  const last = new Set([...(GS.t ? GS.t.items : []), ...(S.gen ? S.gen.items : [])].map(i => i.ex)), used = new Set(), items = [];
  const cnt = k => items.filter(i => SUB(EX[i.ex]) === k).length;
  R.g.slice(0, n).forEach((c, k) => {
    let pool = Object.values(EX).filter(x => x.cat === c && !x.hidden && x.id !== 'ellip' && !used.has(x.id) && (!circ || c === 'cardio' || x.load === 'none'));
    let want = null;
    if (c === 'bras') want = f === 'pousse' ? 'tri' : f === 'tire' ? 'bi' : cnt('tri') < cnt('bi') ? 'tri' : 'bi';
    if (c === 'epaules') want = f === 'pousse' ? 'av' : f === 'tire' ? 'arr' : cnt('av') <= cnt('arr') ? 'av' : 'arr';
    if (c === 'jambes') want = items.filter(i => EX[i.ex].cat === 'jambes').length >= 4 && !cnt('mol') ? 'mol' : cnt('quad') <= cnt('post') ? 'quad' : 'post';
    if (want) { const w = pool.filter(x => SUB(x) === want); if (w.length) pool = w; }
    if (!circ && k < 2) { const w = pool.filter(x => x.load !== 'none' && !x.timed); if (w.length) pool = w; }
    const fresh = pool.filter(x => !last.has(x.id)); if (fresh.length) pool = fresh;
    if (!pool.length) return;
    const x = pool[Math.floor(Math.random() * pool.length)]; used.add(x.id);
    const big = x.load === 'bar' || x.load === 'hip' || ['squat', 'dbsquat', 'bulgarian', 'dbbench', 'tworow', 'inclinerow'].includes(x.id);
    items.push({ ex: x.id, sets: GS.m >= 60 && k < 3 ? 4 : 3, rest: circ ? 30 : x.cat === 'abdos' || x.cat === 'cardio' ? 45 : big ? 90 : 60 });
  });
  GS.t = { id: 'gen', n: 'Surprise · ' + R.n, d: R.n, warm: GS.m >= 30 && !circ, fin: GS.m >= 60, items };
}
function genSheet() {
  if (!GS.t) genMake();
  sheet(`<h2>Séance surprise</h2><p class="mut">Choisis la zone et le temps : l'appli compose la séance parmi tes ${Object.values(EX).filter(x => !x.hidden).length} exercices.</p>
  <div class="sec" style="margin-top:12px"><h2 style="font-size:17px">Zone</h2></div><div class="chips" id="genf">${Object.entries(GEN).map(([k, g]) => `<button class="chip" data-a="genFocus" data-v="${k}">${g.n}</button>`).join('')}</div>
  <div class="sec" style="margin-top:10px"><h2 style="font-size:17px">Temps</h2></div><div class="chips" id="genm">${[20, 30, 45, 60].map(m => `<button class="chip" data-a="genDur" data-v="${m}">${m} min</button>`).join('')}</div>
  <div id="genl"></div>
  <div class="acts"><button class="btn acc wide big" data-a="genGo">${ic('play')} C'est parti</button><div class="grid2"><button class="btn soft" data-a="genAgain">${ic('refresh')} Une autre</button><button class="btn soft" data-a="genKeep">${ic('plus')} Garder</button></div></div>`);
  genDraw();
}
function genDraw() {
  const t = GS.t, el = $('#genl'); if (!el) return;
  for (const b of document.querySelectorAll('#genf .chip')) b.classList.toggle('on', b.dataset.v === GS.f);
  for (const b of document.querySelectorAll('#genm .chip')) b.classList.toggle('on', +b.dataset.v === GS.m);
  el.innerHTML = `<p class="sm mut" style="margin:14px 0 6px">${t.items.length} exercices · ≈ ${tplMin(t)} min${t.warm ? ' · échauffement à l\'elliptique' : ''}</p><div class="gl">${t.items.map(i => { const x = EX[i.ex]; return `<button class="gi" data-a="exInfoGen" data-v="${x.id}"><span class="p">${figSVG(x.id)}</span><span class="t"><b>${esc(x.n)}</b><span>${i.sets} × ${x.timed ? (x.sec || 30) + ' s' : x.reps.join('-') + (x.uni ? ' par côté' : '')} · repos ${i.rest} s</span></span></button>`; }).join('')}</div>`;
}
function dayEdit(d) {
  const p = planOf(d) || { t: 'rest' };
  sheet(`<h2>Modifier le ${frD(d, { day: 'numeric', month: 'long' })}</h2>
  <div class="seg" style="margin:14px 0">${['run', 'gym', 'ellip', 'rest'].map(k => `<label><input type="radio" name="dt" id="dt-${k}" value="${k}" ${p.t === k ? 'checked' : ''}>${KIND[k].n}</label>`).join('')}</div>
  <label class="field" id="f-km">Distance de la boucle<select id="dkm"><option value="0">Je choisirai au départ</option>${[2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 21].map(k => `<option value="${k}" ${p.km === k ? 'selected' : ''}>${k} km</option>`).join('')}</select></label>
  <label class="field" id="f-tpl">Séance<select id="dtpl">${S.tpls.map(t => `<option value="${esc(t.id)}" ${p.tpl === t.id ? 'selected' : ''}>${esc(t.n)}</option>`).join('')}</select></label>
  <label class="field" id="f-min">Durée<select id="dmin">${[20, 30, 40, 45, 60].map(m => `<option value="${m}" ${(p.min || 30) === m ? 'selected' : ''}>${m} min</option>`).join('')}</select></label>
  <div class="acts"><button class="btn acc wide" data-a="daySave" data-v="${d}">Enregistrer</button>${S.plan[d] !== undefined ? `<button class="btn soft wide" data-a="dayReset" data-v="${d}">Revenir au programme</button>` : ''}</div>`);
  const upd = () => { const t = $('input[name=dt]:checked').value; $('#f-km').style.display = t === 'run' ? '' : 'none'; $('#f-tpl').style.display = t === 'gym' ? '' : 'none'; $('#f-min').style.display = t === 'ellip' ? '' : 'none'; };
  $$('input[name=dt]').forEach(i => i.addEventListener('change', upd)); upd();
}
function dayMove(d) {
  sheet(`<h2>Déplacer la séance</h2><p class="mut">La séance du ${frD(d, { day: 'numeric', month: 'long' })} est échangée avec celle du jour choisi.</p>
  <label class="field" style="margin-top:14px">Nouveau jour<input type="date" id="mvd" value="${addDays(d, 1)}"></label>
  <div class="acts"><button class="btn acc wide" data-a="moveDo" data-v="${d}">Échanger</button></div>`);
}
function manualForm(d, a) {
  a = a || {}; d = a.date || d || todayISO(); const t = a.t || 'run';
  const hm = a.at ? pad2(new Date(a.at).getHours()) + ':' + pad2(new Date(a.at).getMinutes()) : pad2(new Date().getHours()) + ':' + pad2(new Date().getMinutes());
  sheet(`<h2>${a.id ? 'Modifier la séance' : 'Saisir une séance'}</h2>
  <div class="seg" style="margin:14px 0">${['run', 'gym', 'ellip'].map(k => `<label><input type="radio" name="mt" id="mt-${k}" value="${k}" ${t === k ? 'checked' : ''} ${a.id ? 'disabled' : ''}>${KIND[k].n}</label>`).join('')}</div>
  <div class="grid2"><label class="field">Date<input type="date" id="md" value="${d}"></label><label class="field">Heure<input type="time" id="mh" value="${hm}"></label></div>
  <div class="grid2" style="margin-top:10px"><label class="field">Durée (min)<input type="number" id="mdur" inputmode="numeric" min="1" value="${a.dur ? Math.round((a.mov || a.dur) / 60) : ''}"></label><label class="field" id="f-km">Distance (km)<input type="number" id="mkm" inputmode="decimal" step="0.01" min="0" value="${a.dist ? nF(a.dist / 1000, 2).replace(',', '.') : ''}"></label></div>
  <div class="grid2" style="margin-top:10px"><label class="field" id="f-dp">Dénivelé + (m)<input type="number" id="mdp" inputmode="numeric" min="0" value="${a.dp || ''}"></label><label class="field" id="f-tp">Séance<select id="mtpl">${S.tpls.map(x => `<option value="${esc(x.id)}" ${a.tpl === x.id ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label></div>
  <label class="field" id="f-vol" style="margin-top:10px">Charge totale soulevée (kg, facultatif)<input type="number" id="mvol" inputmode="numeric" min="0" value="${a.vol || ''}"></label>
  <p class="field" style="margin-top:12px">Ressenti</p><div class="feel" style="margin-top:6px">${['Facile', 'Correct', 'Difficile'].map((x, j) => `<button aria-pressed="${(a.feel | 0) === j + 1}" data-a="pickFeel" data-v="${j + 1}">${x}</button>`).join('')}</div>
  <div class="acts"><button class="btn acc wide" data-a="manualSave" data-v="${a.id || ''}">Enregistrer</button></div>`);
  const upd = () => { const t = $('input[name=mt]:checked').value; $('#f-km').style.display = $('#f-dp').style.display = t === 'run' ? '' : 'none'; $('#f-tp').style.display = $('#f-vol').style.display = t === 'gym' ? '' : 'none'; };
  $$('input[name=mt]').forEach(i => i.addEventListener('change', upd)); upd();
}
function weighForm() {
  sheet(`<h2>Noter mon poids</h2><p class="mut">Le matin à jeun, toujours dans les mêmes conditions.</p>
  <div class="grid2" style="margin-top:14px"><label class="field">Date<input type="date" id="wd" value="${todayISO()}"></label><label class="field">Poids (kg)<input type="number" id="wkg" inputmode="decimal" step="0.1" min="30" max="300" placeholder="${nF(S.weights.length ? S.weights[S.weights.length - 1].kg : S.cfg.kg0)}"></label></div>
  <div class="acts"><button class="btn acc wide" data-a="weighSave">Enregistrer</button></div>`);
  setTimeout(() => $('#wkg')?.focus(), 300);
}
function avatarForm() {
  const a = S.av;
  sheet(`<h2>Personnaliser</h2><label class="field" style="margin-top:12px">Nom du héros<input type="text" id="avn" maxlength="20" value="${esc(a.name)}"></label>
  <p class="field" style="margin-top:14px">Peau</p><div class="row wrap" style="margin-top:6px">${SKIN.map((c, j) => `<button data-a="avPick" data-v="skin|${j}" aria-pressed="${(a.skin | 0) === j}" style="width:46px;height:46px;border-radius:50%;background:${c};box-shadow:${(a.skin | 0) === j ? '0 0 0 3px var(--bg),0 0 0 6px var(--acc)' : 'none'}" aria-label="Teinte ${j + 1}"></button>`).join('')}</div>
  <p class="field" style="margin-top:14px">Couleur des cheveux</p><div class="row wrap" style="margin-top:6px">${HAIR.map((c, j) => `<button data-a="avPick" data-v="hair|${j}" style="width:46px;height:46px;border-radius:50%;background:${c};box-shadow:${(a.hair | 0) === j ? '0 0 0 3px var(--bg),0 0 0 6px var(--acc)' : 'none'}" aria-label="Couleur ${j + 1}"></button>`).join('')}</div>
  <p class="field" style="margin-top:14px">Coiffure</p><div class="seg" style="margin-top:6px">${HAIRSTYLE.map((n, j) => `<button aria-pressed="${(a.style | 0) === j}" data-a="avPick" data-v="style|${j}">${n}</button>`).join('')}</div>
  <div style="width:150px;margin:16px auto 0;border-radius:20px;overflow:hidden">${heroSVG(a.eq, a, { lv: game().lv })}</div>
  <div class="acts"><button class="btn acc wide" data-a="avSave">Enregistrer</button></div>`);
}
function settingsForm() {
  const c = S.cfg;
  sheet(`<h2>Profil et programme</h2>
  <div class="grid3" style="margin-top:14px"><label class="field">Taille (cm)<input type="number" id="sh_h" inputmode="numeric" value="${c.h}"></label><label class="field">Poids départ<input type="number" id="sh_kg" inputmode="decimal" step="0.1" value="${c.kg0}"></label><label class="field">Âge<input type="number" id="sh_age" inputmode="numeric" value="${c.age}"></label></div>
  <label class="field" style="margin-top:12px">Début du programme<input type="date" id="sh_start" value="${c.start}"></label>
  <label class="toggle">Continuer après 12 semaines<input type="checkbox" id="sh_cont" ${c.cont ? 'checked' : ''}></label>
  <label class="toggle">Annonces vocales<input type="checkbox" id="sh_voice" ${c.voice ? 'checked' : ''}></label>
  <label class="toggle">Guidage des virages en course<input type="checkbox" id="sh_guide" ${c.guide !== false ? 'checked' : ''}></label>
  <label class="toggle">Bips sonores<input type="checkbox" id="sh_beep" ${c.beep ? 'checked' : ''}></label>
  <div class="acts"><button class="btn acc wide" data-a="settingsSave">Enregistrer</button><button class="btn soft wide" data-a="wipe">Tout effacer</button></div>`);
}
function welcome() {
  const c = S.cfg;
  openFull(`<div class="welcome"><div class="wh">${heroSVG(S.av.eq, S.av, { lv: 1, bg: false, pet: false })}</div>
  <div class="wb"><div class="k">Bienvenue</div><h1>Crée ton héros</h1><p class="mut">Il progresse à chaque séance. Tes infos restent uniquement sur ce téléphone.</p>
  <label class="field" style="margin-top:16px">Nom du héros<input type="text" id="wl_n" maxlength="16" value="${esc(S.av.name)}" autocomplete="off"></label>
  <div class="grid3" style="margin-top:12px"><label class="field">Taille (cm)<input type="number" id="wl_h" inputmode="numeric" placeholder="175" value="${c.h || ''}"></label><label class="field">Poids (kg)<input type="number" id="wl_kg" inputmode="decimal" step="0.1" placeholder="80" value="${c.kg0 || ''}"></label><label class="field">Âge<input type="number" id="wl_age" inputmode="numeric" placeholder="30" value="${c.age || ''}"></label></div>
  <label class="field" style="margin-top:12px">Début du programme<input type="date" id="wl_start" value="${c.start}"></label>
  <button class="btn acc big wide" style="margin-top:20px" data-a="welcomeSave">${ic('play')} C'est parti</button>
  <button class="btn soft wide" style="margin-top:10px" data-a="welcomeImport">${ic('ul')} J'ai déjà une sauvegarde</button></div></div>`);
}
function backupSheet() {
  sheet(`<h2>Sauvegarde</h2><p class="mut">Tes données restent sur ton iPhone. Exporte une sauvegarde de temps en temps (dans Fichiers ou iCloud) pour ne rien perdre si tu changes de téléphone.</p>
  <div class="acts"><button class="btn blue wide" data-a="export">${ic('dl')} Exporter mes données</button><label class="btn soft wide" for="impf">${ic('ul')} Importer une sauvegarde</label><input type="file" id="impf" accept="application/json,.json" hidden></div>`);
  $('#impf').addEventListener('change', importFile);
}
function installSheet() {
  sheet(`<h2>Installer sur l'iPhone</h2><ol style="padding-left:20px;line-height:1.7;margin:10px 0 0">
  <li>Ouvre cette page dans <b>Safari</b>.</li><li>Touche le bouton <b>Partager</b> ${ic('share', 'inl')} en bas de l'écran.</li><li>Choisis <b>« Sur l'écran d'accueil »</b>, puis <b>Ajouter</b>.</li><li>Ouvre l'appli depuis sa nouvelle icône : elle s'affiche en plein écran et fonctionne même sans réseau.</li></ol>
  <p class="tip" style="margin-top:14px"><b>Pour le GPS :</b> à la première course, autorise la localisation (« Lors de l'utilisation de l'app »). Pour courir téléphone en poche, regarde « Courir téléphone en poche » dans le menu Course GPS.</p>
  <div class="acts"><button class="btn soft wide" data-a="close">Compris</button></div>`);
}
function lockHelp() {
  sheet(`<h2>Téléphone en poche</h2><p class="mut">Sur iPhone, une appli web ne reçoit plus le GPS quand l'écran s'éteint. L'astuce : l'écran reste allumé, mais il devient insensible aux touches.</p>
  <div class="card" style="margin-top:14px"><b>1. Le cadenas de l'appli</b><p class="sm" style="margin-top:6px;line-height:1.55">Pendant la course, touche ${ic('lock', 'inl')}. L'écran devient noir (ça économise la batterie) et ignore les touches. Pour le débloquer, reste appuyé 1 seconde sur le cadenas. L'appli empêche l'iPhone de se mettre en veille.</p><p class="sm mut" style="margin-top:6px">Attention : un appui sur le bouton latéral éteint quand même l'écran.</p></div>
  <div class="card" style="margin-top:10px"><b>2. Accès guidé : le plus sûr</b><p class="sm" style="margin-top:6px;line-height:1.55">Il bloque aussi le bouton latéral : impossible de verrouiller par erreur.</p>
  <p class="sm" style="margin-top:8px;font-weight:700">Une seule fois :</p><ol class="sm" style="padding-left:20px;line-height:1.6;margin-top:2px"><li>Réglages, Accessibilité, <b>Accès guidé</b> : active-le.</li><li>Dans <b>Réglages des codes</b>, choisis un code (ou Face ID).</li><li>Dans <b>Verrouillage automatique</b>, choisis <b>Jamais</b>.</li></ol>
  <p class="sm" style="margin-top:8px;font-weight:700">À chaque course :</p><ol class="sm" style="padding-left:20px;line-height:1.6;margin-top:2px"><li>Lance la course dans l'appli.</li><li>Appuie <b>3 fois</b> sur le bouton latéral.</li><li>Touche <b>Options</b> : désactive <b>Bouton latéral</b> et <b>Toucher</b>.</li><li>Touche <b>Activer</b> en haut à droite. C'est parti !</li><li>À l'arrivée : 3 appuis sur le bouton latéral, puis ton code.</li></ol></div>
  <p class="tip" style="margin-top:12px"><b>Si l'écran s'éteint quand même :</b> le chrono continue. Au retour, la partie manquée est comptée en ligne droite et l'appli te prévient.</p>
  <div class="acts"><button class="btn acc wide" data-a="close">Compris</button></div>`);
}
function historySheet() {
  const L = S.acts.slice().sort((a, b) => b.at - a.at);
  sheet(`<h2>Historique</h2><p class="mut">${L.length} séance${L.length > 1 ? 's' : ''}</p><div class="list" style="margin-top:12px">${L.map(actRow).join('')}</div>`);
}
function library(pick) {
  PICK = pick || null;
  const cats = Object.keys(CATS);
  sheet(`<h2>${pick ? 'Choisir un exercice' : 'Exercices'}</h2><p class="mut">${pick ? 'Touche un exercice pour l\'ajouter.' : 'Touche un exercice pour voir les consignes.'}</p>
  ${cats.map(c => `<div class="sec" style="margin-top:16px"><h2 style="font-size:20px">${CATS[c]}</h2></div><div class="exl">${Object.values(EX).filter(x => x.cat === c && !x.hidden).map(x => `<button class="exc" data-a="${pick ? 'pickEx' : 'exInfo'}" data-v="${x.id}"><div class="p">${figSVG(x.id)}</div><b>${esc(x.n)}</b><span>${esc(x.c)}</span></button>`).join('')}</div>`).join('')}`);
}
let PICK = null;
function exInfo(id, back) {
  const x = EX[id];
  sheet(`<div style="background:var(--blue);color:#fff;border-radius:22px;aspect-ratio:5/3.4">${figSVG(id)}</div><h2 style="margin-top:14px">${esc(x.n)}</h2><p class="mut">${esc(x.eq)} · ${esc(x.c)}</p>
  <ul class="cues" style="margin-top:10px;font-size:16px;color:var(--ink)">${x.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
  ${x.start ? `<p class="tip" style="margin-top:12px">Charge de départ conseillée : <b>${nF(x.start)} kg</b>${x.load === 'db' && !['squat', 'bridge', 'row'].includes(id) ? ' par haltère' : ''}${x.load === 'bar' ? ' (barre comprise)' : ''}.</p>` : ''}
  <div class="acts"><button class="btn soft wide" data-a="${back === true ? 'genSheet' : 'library'}">Retour</button></div>`);
}

/* ---------- éditeur de séances ---------- */
let TE = null;
function tplList() {
  sheet(`<h2>Mes séances</h2><p class="mut">Modifie les exercices, les séries et les temps de repos.</p>
  ${S.tpls.map(t => `<button class="opt" data-a="tplEdit" data-v="${esc(t.id)}"><span class="ic gym">${ic('dumb')}</span><span class="t"><b>${esc(t.n)}</b><span>${t.items.length} exercices · ${esc(t.d || '')}</span></span><span class="chev">›</span></button>`).join('')}
  <div class="acts"><button class="btn acc wide" data-a="tplEdit" data-v="new">${ic('plus')} Créer une séance</button></div>`);
}
function tplEdit(id) {
  if (id !== undefined) TE = id === 'new' ? { id: uid(), n: 'Ma séance', d: '', warm: true, fin: false, items: [], custom: true, isNew: true } : clone(tplById(id));
  const t = TE;
  sheet(`<h2>${t.isNew ? 'Nouvelle séance' : 'Modifier la séance'}</h2>
  <label class="field" style="margin-top:12px">Nom<input type="text" id="ten" maxlength="30" value="${esc(t.n)}"></label>
  <label class="field" style="margin-top:10px">Description<input type="text" id="ted" maxlength="60" value="${esc(t.d || '')}"></label>
  <label class="toggle">Échauffement de 5 min<input type="checkbox" id="tew" ${t.warm ? 'checked' : ''}></label>
  <label class="toggle">Finir par 10 min d'elliptique<input type="checkbox" id="tef" ${t.fin ? 'checked' : ''}></label>
  ${t.items.map((it, j) => `<div class="ed"><div class="fig">${figSVG(it.ex)}</div><div class="t"><b>${esc(EX[it.ex].n)}</b><span><select data-te="sets" data-j="${j}" aria-label="Séries">${[1, 2, 3, 4, 5, 6].map(n => `<option ${it.sets === n ? 'selected' : ''} value="${n}">${n} séries</option>`).join('')}</select> <select data-te="rest" data-j="${j}" aria-label="Repos">${[30, 45, 60, 75, 90, 120, 150, 180].map(n => `<option ${it.rest === n ? 'selected' : ''} value="${n}">${n} s repos</option>`).join('')}</select></span></div>
  <div class="ctl"><button data-a="teUp" data-v="${j}" aria-label="Monter">${ic('up')}</button><button data-a="teDel" data-v="${j}" aria-label="Retirer">${ic('x')}</button></div></div>`).join('')}
  <div class="acts"><button class="btn soft wide" data-a="teAdd">${ic('plus')} Ajouter un exercice</button><button class="btn acc wide" data-a="teSave">Enregistrer la séance</button>
  ${!t.isNew && t.custom ? '<button class="btn soft wide" data-a="teRemove">Supprimer cette séance</button>' : ''}${!t.isNew && !t.custom && DEFAULT_TPLS.find(x => x.id === t.id) ? '<button class="btn soft wide" data-a="teDefault">Revenir à la version d\'origine</button>' : ''}</div>`);
}
function teSync() { if (!TE || !$('#ten')) return; TE.n = $('#ten').value.trim() || 'Ma séance'; TE.d = $('#ted').value.trim(); TE.warm = $('#tew').checked; TE.fin = $('#tef').checked; }

/* =========================================================
   COURSE (GPS ou minuteur) et ELLIPTIQUE
   ========================================================= */
let RUN = null, RT = 0;
const TILE = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTR = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
function mkMap(el, opt = {}) { const m = L.map(el, { zoomControl: false, attributionControl: true, ...opt }); L.tileLayer(TILE, { maxZoom: 19, attribution: ATTR }).addTo(m); MAPS.push(m); return m; }
function runActive() { return RUN ? RUN.act + (RUN.st === 'run' ? (Date.now() - RUN.actAt) / 1000 : 0) : 0; }
function startRun(mode, lvl, planDate, plan) {
  audio(); closeSheet();
  RUN = { mode, gps: mode === 'gps', kind: mode === 'ellip' ? 'ellip' : 'run', st: 'pre', pts: [], seg: 0, lastP: null, dist: 0, dp: 0, dm: 0, splits: [], lastSplit: 0, act: 0, actAt: 0, t0: 0, acc: null, fix: null, alt: { buf: [], base: null }, follow: true, pi: -1, lastBeep: -1, planDate: planDate || null, hidAt: 0, gap: 0 };
  if (plan) { RUN.plan = plan; if (plan.ins) RUN.gd = gdNew(plan); }
  openRunScreen();
  if (RUN.gps) startWatch(); else runGo();
}
function openRunScreen() {
  const r = RUN, ell = r.kind === 'ellip';
  openFull(`${r.gps ? `<div class="rmap"><div id="rmapL" style="height:100%"></div><div class="gpsq" id="gpsq"><i></i><span>Recherche GPS…</span></div><button class="xbtn rclose" data-a="runQuit" aria-label="Fermer">${ic('x')}</button><button class="recenter" data-a="recenter" aria-label="Recentrer">${ic('loc')}</button>${r.gd ? '<button class="gd" id="gd" data-a="gdTog"><span class="gdt" id="gdt"></span><span class="gv" id="gdv"></span></button>' : ''}</div>` : `<div class="fhead"><span style="width:44px"></span><h3>${ell ? 'Elliptique' : 'Course sans GPS'}</h3><button class="xbtn" data-a="runQuit" aria-label="Fermer">${ic('x')}</button></div><div class="gpic ${ell ? '' : 'run'}" style="aspect-ratio:5/2.6">${figSVG(ell ? 'ellip' : 'run')}</div>`}
  <div class="rstats">${r.gps ? `<div class="rbig"><span class="num" id="rdist">0,00</span><span>kilomètres</span></div>
  <div class="rgrid"><div><span class="num" id="rtime">0:00</span><span>Durée</span></div><div><span class="num" id="rpace">–</span><span>Allure moyenne /km</span></div><div><span class="num" id="rcur">–</span><span>Allure actuelle /km</span></div><div><span class="num" id="rdp">0 m</span><span>Dénivelé +</span></div></div>`
      : `<div class="rbig" style="margin-top:10px"><span class="num" id="rtime">0:00</span><span>durée</span></div>`}</div>
  <div class="rctl" id="rctl"></div>
  <div class="rlock" id="lock"><div class="ph" id="lph"></div><div class="num" id="ldist"></div><div id="ltime" style="font-size:22px;opacity:.8"></div><p style="opacity:.6;margin-top:6px">Écran verrouillé contre les fausses touches</p><div class="hold" id="hold">${ic('lock')}<i></i></div><p style="opacity:.6">Reste appuyé pour déverrouiller</p></div>`);
  if (r.gps) {
    const m = mkMap('rmapL'); r.map = m; m.setView(r.fix || [46.6, 2.4], r.fix ? 17 : 5);
    if (r.plan) { const pl = L.polyline(r.plan.pts, { color: '#1584a5', weight: 7, opacity: .35, lineJoin: 'round' }).addTo(m); if (!r.fix) m.fitBounds(pl.getBounds(), { padding: [20, 20] }); }
    r.line = L.polyline([], { color: '#ee5a24', weight: 6, lineCap: 'round', lineJoin: 'round' }).addTo(m);
    r.mk = L.circleMarker([0, 0], { radius: 9, color: '#fff', weight: 3, fillColor: '#1584a5', fillOpacity: 1 });
    m.on('dragstart', () => { r.follow = false; });
    setTimeout(() => m.invalidateSize(), 60);
    if (r.pts.length) redrawLine();
    gdDraw();
  }
  const hold = $('#hold'); let ht = 0;
  hold.addEventListener('pointerdown', e => { e.preventDefault(); hold.classList.add('p'); ht = setTimeout(() => { $('#lock').classList.remove('on'); hold.classList.remove('p'); }, 1100); });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) hold.addEventListener(ev, () => { clearTimeout(ht); hold.classList.remove('p'); });
  runCtl(); clearInterval(RT); RT = setInterval(runTick, 500); runTick(); wake();
}
function runCtl() {
  const r = RUN, c = $('#rctl'); if (!c) return;
  if (r.st === 'pre') c.innerHTML = `<button class="btn acc big wide" data-a="runGo" id="gobtn">${ic('play')} ${r.gps ? 'Démarrer' : 'Go'}</button>`;
  else if (r.st === 'run') c.innerHTML = `<button class="side" data-a="runLock" aria-label="Verrouiller">${ic('lock')}</button><button class="main p" data-a="runPause" aria-label="Pause">${ic('pause')}</button><span class="side" style="visibility:hidden"></span>`;
  else c.innerHTML = `<button class="side" data-a="runEnd" aria-label="Terminer" style="background:var(--ink);color:var(--bg)">${ic('stop')}</button><button class="main" data-a="runResume" aria-label="Reprendre">${ic('play')}</button><button class="side" data-a="runLock" aria-label="Verrouiller">${ic('lock')}</button>`;
}
function startWatch() {
  if (NATIVE) { RUN.watch = 'native'; RUN.nseq = -1; RC.watch({ keepAlive: !RUN.gps }).catch(() => toast('GPS non disponible')); return; }
  if (!navigator.geolocation) { toast('GPS non disponible sur cet appareil'); return; }
  RUN.watch = navigator.geolocation.watchPosition(onPos, err => {
    const q = $('#gpsq'); if (q) { q.className = 'gpsq b'; q.lastChild.textContent = err.code === 1 ? 'Localisation refusée' : 'Signal GPS perdu'; }
    if (err.code === 1) sheet(`<h2>Localisation refusée</h2><p class="mut">Pour tracer ta course, autorise la localisation : Réglages iPhone, Confidentialité, Service de localisation, Safari (ou Sites Web Safari), « Lorsque l'app est active ». Tu peux aussi faire une course sans GPS.</p><div class="acts"><button class="btn acc wide" data-a="close">OK</button></div>`);
  }, { enableHighAccuracy: true, maximumAge: 0, timeout: 30000 });
}
function stopWatch(r) { if (!r || r.watch == null) return; if (r.watch === 'native') RC.stop().catch(() => { }); else navigator.geolocation.clearWatch(r.watch); r.watch = null; }
// Positions envoyées par le module natif : chacune a un numéro, on rattrape celles manquées (écran verrouillé).
let PULLING = false, POSCB = null;
// Position actuelle (une seule fois), via le module natif dans l'appli iPhone
function getPos() {
  if (!NATIVE) return new Promise((ok, ko) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => ok([p.coords.latitude, p.coords.longitude]), ko, { enableHighAccuracy: true, timeout: 20000, maximumAge: 30000 }) : ko({ code: 2 }));
  return new Promise((ok, ko) => {
    let best = null; const done = r => { clearTimeout(t); POSCB = null; if (!RUN) RC.stop().catch(() => { }); r(); };
    const t = setTimeout(() => done(() => best ? ok(best) : ko({ code: 2 })), 20000);
    POSCB = p => { best = [p[0], p[1]]; if (p[3] <= 50) done(() => ok(best)); };
    RC.watch({}).catch(() => done(() => ko({ code: 2 })));
  });
}
function nativeFix(i, p) {
  const r = RUN; if (!r || !r.gps || i <= r.nseq) return;
  if (i !== r.nseq + 1) { nativePull(); return; }
  r.nseq = i; onPos({ coords: { latitude: p[0], longitude: p[1], accuracy: p[3], altitude: p[5] >= 0 ? p[2] : null, altitudeAccuracy: p[5] >= 0 ? p[5] : null }, timestamp: p[4] });
}
async function nativePull() {
  if (!NATIVE || !RUN || !RUN.gps || PULLING) return; PULLING = true;
  try { const o = await RC.points({ from: RUN.nseq + 1 }); (o.pts || []).forEach((p, j) => nativeFix(o.from + j, p)); } catch (e) { }
  PULLING = false; if (RUN) runTick();
}
function nativeCoach() { const r = RUN; if (!NATIVE || !r) return; RC.coach({ active: r.st === 'run', act: runActive(), dist: r.dist, splits: r.splits.length, lastSplit: r.lastSplit, voice: !!S.cfg.voice, cues: [] }).catch(() => { }); }
function feedAlt(a) {
  if (a == null) return; const A = RUN.alt; A.buf.push(a); if (A.buf.length > 5) A.buf.shift();
  const sm = A.buf.reduce((s, v) => s + v, 0) / A.buf.length; if (A.base == null) { A.base = sm; return; }
  if (sm - A.base >= 3) { RUN.dp += sm - A.base; A.base = sm; } else if (A.base - sm >= 3) { RUN.dm += A.base - sm; A.base = sm; }
}
function onPos(pos) {
  const r = RUN; if (!r) return; const c = pos.coords; r.acc = c.accuracy; r.fix = [c.latitude, c.longitude];
  const q = $('#gpsq'); if (q) { q.className = 'gpsq ' + (c.accuracy <= 20 ? 'g' : c.accuracy <= 40 ? 'm' : 'b'); q.lastChild.textContent = 'GPS ' + (c.accuracy <= 20 ? 'excellent' : c.accuracy <= 40 ? 'correct' : 'faible') + ' · ' + Math.round(c.accuracy) + ' m'; }
  if (r.map) { if (!r.mk._map) r.mk.addTo(r.map); r.mk.setLatLng(r.fix); if (r.follow) r.map.setView(r.fix, Math.max(r.map.getZoom(), 16), { animate: r.st === 'run' }); }
  if (r.st !== 'run' || c.accuracy > 40) return;
  const ts = NATIVE && pos.timestamp ? pos.timestamp : Date.now(), t = (ts - r.t0) / 1000, alt = c.altitude != null && (c.altitudeAccuracy == null || c.altitudeAccuracy < 30) ? Math.round(c.altitude * 10) / 10 : null;
  const P = [Math.round(c.latitude * 1e6) / 1e6, Math.round(c.longitude * 1e6) / 1e6, alt, Math.round(t * 10) / 10, r.seg];
  const Lp = r.lastP, talk = [];
  const voice = () => { if (r.gd) { const g = gdStep(r.gd, [c.latitude, c.longitude], c.accuracy); if (guideOn()) talk.push(...g); gdDraw(); } if (talk.length && !NATIVE && Date.now() - ts < 15000) say(talk.join(' '), true); };
  if (!Lp) { r.pts.push(P); r.lastP = P; feedAlt(alt); redrawLine(); voice(); return; }
  const d = distM(Lp, P), dt = P[3] - Lp[3];
  if (d < Math.max(3, c.accuracy * .25)) { voice(); return; }
  if (dt > 0 && d / dt > 9) return;
  r.dist += d; r.pts.push(P); r.lastP = P; feedAlt(alt);
  const act = Math.min(runActive(), r.act + Math.max(0, (ts - r.actAt) / 1000));
  while (r.dist >= (r.splits.length + 1) * 1000) {
    const sp = act - r.lastSplit; r.splits.push(Math.round(sp)); r.lastSplit = act;
    talk.push(`${r.splits.length} kilomètre${r.splits.length > 1 ? 's' : ''}. Dernier kilomètre en ${Math.floor(sp / 60)} minutes ${Math.round(sp % 60)}.`); if (!NATIVE) beep(988, .12, 2);
  }
  voice(); redrawLine();
}
function redrawLine() {
  const r = RUN; if (!r.line) return; const segs = [];
  for (const p of r.pts) { (segs[p[4]] = segs[p[4]] || []).push([p[0], p[1]]); }
  r.line.setLatLngs(segs.filter(Boolean));
}
function runGo() {
  const r = RUN; audio(); if (r.st === 'pre') { r.t0 = Date.now(); }
  r.st = 'run'; r.actAt = Date.now(); runCtl(); wake();
  say(r.kind === 'ellip' ? 'C\'est parti' : r.gd ? `C'est parti pour une boucle de ${nF(Math.round(r.gd.tot / 100) / 10)} kilomètres.${guideOn() ? ' Je t\'annonce chaque virage.' : ''}` : 'C\'est parti. Bonne course !');
  if (NATIVE && !r.gps && r.watch == null) startWatch();
  runTick(); saveLive(); nativeCoach(); nativeGuide(); gdDraw();
}
function runPause() { const r = RUN; r.act += (Date.now() - r.actAt) / 1000; r.st = 'pause'; r.actAt = 0; r.seg++; r.lastP = null; r.alt.base = null; r.alt.buf = []; say('Pause'); runCtl(); runTick(); saveLive(); nativeCoach(); }
function runResume() { const r = RUN; if (NATIVE && r.watch == null) startWatch(); r.st = 'run'; r.actAt = Date.now(); say('On repart'); runCtl(); saveLive(); nativeCoach(); nativeGuide(); }
function runTick() {
  const r = RUN; if (!r) return; const act = runActive(), set = (id, v) => { const e = $('#' + id); if (e) e.textContent = v; };
  set('rtime', mmss(act)); set('ltime', mmss(act));
  if (r.gps) {
    set('rdist', kmF(r.dist)); set('ldist', kmF(r.dist) + ' km'); set('rdp', Math.round(r.dp) + ' m');
    set('rpace', r.dist > 50 ? paceF(act / 60 / (r.dist / 1000)) : '–');
    let cd = 0, ct = 0; const now = (Date.now() - r.t0) / 1000, L = r.pts; for (let j = L.length - 1; j > 0 && now - L[j - 1][3] <= 30; j--) { if (L[j][4] !== L[j - 1][4]) break; cd += distM(L[j - 1], L[j]); ct = now - L[j - 1][3]; }
    set('rcur', r.st === 'run' && cd > 15 ? paceF(ct / 60 / (cd / 1000)) : '–');
  } else set('ldist', mmss(act));
  set('lph', r.kind === 'ellip' ? 'Elliptique' : 'Course');
  if (r.st !== 'pre' && Date.now() - (r.savedAt || 0) > 15000) saveLive();
}
function saveLive() { const r = RUN; if (!r || r.st === 'pre') return; r.savedAt = Date.now(); const { map, line, mk, watch, ...o } = r; DB.set('kv', 'liveRun', o).catch(() => { }); }
function runEndSheet() {
  sheet(`<h2>Terminer ?</h2><p class="mut">${RUN.gps ? kmF(RUN.dist) + ' km · ' : ''}${mmss(runActive())}</p>
  <div class="acts"><button class="btn acc wide big" data-a="runSave">${ic('check')} Terminer et enregistrer</button><button class="btn soft wide" data-a="close">Continuer</button><button class="btn soft wide" data-a="runDiscard" style="color:#e2362f">Supprimer la séance</button></div>`);
}
async function runSave() {
  const r = RUN; if (r.st === 'run') { r.act += (Date.now() - r.actAt) / 1000; r.st = 'pause'; }
  if (NATIVE && r.gps) await nativePull();
  stopWatch(r);
  clearInterval(RT); unwake(); closeSheet();
  const id = uid(), at = r.t0 || Date.now(), mov = Math.round(r.act), A = { id, t: r.kind, at, date: isoD(new Date(at)), dur: Math.round((Date.now() - at) / 1000), mov, feel: 0 };
  if (r.kind === 'run') {
    A.dist = Math.round(r.dist); A.dp = Math.round(r.dp); A.dm = Math.round(r.dm); A.splits = r.splits; A.gps = r.gps && r.pts.length > 1;
    if (A.gps) {
      const f = r.pts[0], l = r.pts[r.pts.length - 1]; A.startLL = [f[0], f[1]]; A.endLL = [l[0], l[1]]; A.loop = A.dist > 1000 && distM(f, l) < 150;
      const n = r.splits.length, h = Math.floor(n / 2); if (n >= 2) { const av = x => x.reduce((s, v) => s + v, 0) / x.length; A.neg = av(r.splits.slice(n - h)) < av(r.splits.slice(0, h)); }
      await DB.set('routes', id, { pts: r.pts });
    }
    if (!r.gps) A.dist = 0;
  }
  if (r.kind === 'ellip') A.dur = mov;
  RUN = null; await DB.del('kv', 'liveRun');
  addAct(A, !r.gps && r.kind === 'run');
}
function runDiscard() { const r = RUN; stopWatch(r); clearInterval(RT); unwake(); RUN = null; DB.del('kv', 'liveRun'); closeSheet(); closeFull(); render(); toast('Séance supprimée'); }
function addAct(A, askDist) {
  S.acts.push(A); save(); closeFull(); render(); openRecap(A.id);
  if (askDist) setTimeout(() => sheet(`<h2>Distance parcourue ?</h2><p class="mut">Facultatif : si tu la connais (tapis, montre…), elle rapporte plus d'XP.</p><div class="grid2" style="margin-top:12px"><label class="field">Distance (km)<input type="number" id="adk" inputmode="decimal" step="0.01" min="0"></label><label class="field">Dénivelé + (m)<input type="number" id="add" inputmode="numeric" min="0"></label></div><div class="acts"><button class="btn acc wide" data-a="addDist" data-v="${A.id}">Enregistrer</button><button class="btn soft wide" data-a="close">Passer</button></div>`), 400);
}

/* =========================================================
   MUSCULATION ADAPTATIVE
   ========================================================= */
let GY = null, GT = 0;
const timedTarget = id => id === 'plank' ? plankSec(progWeek(todayISO())) : id === 'sideplank' ? Math.max(20, plankSec(progWeek(todayISO())) - 5) : id === 'ellip' ? 600 : (EX[id] && EX[id].sec) || 30;
function lastLog(ex) { const L = S.acts.filter(a => a.t === 'gym' && (a.logs || []).some(l => l.ex === ex)).sort((a, b) => b.at - a.at); return L.length ? L[0].logs.find(l => l.ex === ex) : null; }
function suggest(ex) {
  const x = EX[ex], l = lastLog(ex);
  if (x.timed) { const prev = l && l.sets.length ? Math.max(...l.sets.map(s => s.reps)) : 0; return { kg: 0, reps: Math.max(timedTarget(ex), prev && l.feel === 1 ? prev + 5 : prev), why: prev ? (l.feel === 1 ? 'Trop facile la dernière fois : +5 s.' : '') : '' }; }
  if (!l || !l.sets.length) return { kg: x.start || 0, reps: x.reps[1], why: x.start ? 'Charge de départ conseillée.' : '' };
  const kg = Math.max(...l.sets.map(s => s.kg)), allTop = l.sets.every(s => s.reps >= x.reps[1]), low = l.sets.some(s => s.reps < x.reps[0]);
  if (!x.inc) return { kg: 0, reps: allTop ? x.reps[1] + 2 : x.reps[1], why: allTop ? 'Tu as tout réussi : vise 2 répétitions de plus.' : '' };
  if (l.feel === 3 || (low && l.feel !== 1)) return { kg: low && l.feel === 3 ? Math.max(0, kg - x.inc) : kg, reps: x.reps[1], why: low && l.feel === 3 ? `Dur la dernière fois : on baisse de ${nF(x.inc)} kg.` : 'Même charge, essaie d\'atteindre le haut de la fourchette.' };
  if (allTop || l.feel === 1) return { kg: kg + x.inc, reps: x.reps[0], why: `${l.feel === 1 ? 'Trop facile' : x.reps[1] + ' répétitions partout'} la dernière fois : +${nF(x.inc)} kg.`, up: true };
  return { kg, reps: x.reps[1], why: `Dernière fois : ${l.sets.map(s => nF(s.kg) + '×' + s.reps).join(', ')}.` };
}
function startGym(tplId, planDate) {
  audio(); closeSheet();
  const t = tplId === 'free' ? { id: 'free', n: 'Séance libre', warm: false, fin: false, items: [] } : tplById(tplId) || S.tpls[0];
  GY = { tpl: t.id, n: t.n, items: t.items.map(i => ({ ex: i.ex, sets: i.sets, rest: i.rest, done: [], feel: 0, sec: 0 })), ei: 0, ph: t.warm ? 'warm' : 'set', t0: Date.now(), ss: Date.now(), spz: 0, pz: 0, pAt: 0, go: false, fin: t.fin, kg: 0, rp: 0, extra: false, planDate };
  if (!GY.items.length) GY.ph = 'empty';
  openFull('<div id="gy" style="display:flex;flex-direction:column;min-height:100%"></div>'); wake(); gEnter(); clearInterval(GT); GT = setInterval(gTick, 250);
}
const gNow = () => GY.pAt || Date.now();
const gStep = () => (gNow() - GY.ss - GY.spz) / 1000;
const gSess = () => (gNow() - GY.t0 - GY.pz) / 1000;
const curIt = () => GY.items[GY.ei];
function nextTarget() { const I = GY.items; if (I[GY.ei] && !I[GY.ei].skip && I[GY.ei].done.length < I[GY.ei].sets) return GY.ei; for (let j = 0; j < I.length; j++) { const k = (GY.ei + 1 + j) % I.length; if (!I[k].skip && I[k].done.length < I[k].sets) return k; } return -1; }
function gSetStep(ph) { if (GY.pAt) { const d = Date.now() - GY.pAt; GY.pz += d; GY.pAt = 0; } GY.ph = ph; GY.ss = Date.now(); GY.spz = 0; GY.go = false; GY.lastBeep = -1; gEnter(); }
function gEnter() {
  const g = GY;
  if (g.ph === 'set') { const it = curIt(), x = EX[it.ex], sg = suggest(it.ex); g.sg = sg; g.kg = it.done.length ? it.done[it.done.length - 1].kg : sg.kg; const ld = it.done[it.done.length - 1]; g.rp = x.timed ? Math.max(5, (ld && ld.tg) || sg.reps) : (ld ? ld.reps : sg.reps); say(`${x.n}. Série ${it.done.length + 1} sur ${it.sets}. ${x.timed ? g.rp + ' secondes' : x.reps[0] + ' à ' + x.reps[1] + ' répétitions' + (x.uni ? ' par côté' : '')}`); }
  if (g.ph === 'rest') { const n = GY.items[g.nx]; if (n) say(`Repos. Ensuite : ${EX[n.ex].n}, série ${n.done.length + 1}`); }
  if (g.ph === 'warm') say('Échauffement : 5 minutes d\'elliptique facile');
  if (g.ph === 'fin') say('Pour finir : 10 minutes d\'elliptique');
  if (g.ph === 'end') { beep(660, .2, 3); say('Séance terminée, bravo !'); }
  gDraw(); saveGym();
}
function saveGym() { if (GY) DB.set('kv', 'liveGym', GY).catch(() => { }); }
function gDraw() {
  const g = GY, el = $('#gy'); if (!el) return; const paused = !!g.pAt;
  const doneSets = g.items.reduce((s, i) => s + i.done.length, 0), allSets = g.items.reduce((s, i) => s + (i.skip ? i.done.length : i.sets), 0);
  const head = `<div class="fhead"><button class="xbtn" data-a="gQuit" aria-label="Quitter">${ic('x')}</button><h3>${esc(g.n)}</h3><button class="xbtn" data-a="gPlan" aria-label="Programme de la séance">${ic('list')}</button></div>
  <div class="row" style="justify-content:space-between;padding:0 16px 8px;font-weight:600" ><span class="mut sm">${doneSets} / ${allSets} séries</span><span class="num" style="font-size:22px" id="gclk">${mmss(gSess())}</span></div>`;
  let pic = '', body = '', foot = '';
  const pauseBtn = `<button class="btn soft" data-a="gPause">${paused ? ic('play') + ' Reprendre' : ic('pause') + ' Pause'}</button>`;
  if (g.ph === 'warm' || g.ph === 'fin') {
    const tot = g.ph === 'warm' ? 300 : 600;
    pic = `<div class="gpic"><span class="lab">${g.ph === 'warm' ? 'Échauffement' : 'Pour finir'}</span>${figSVG('ellip')}</div>`;
    body = `<div class="k">${g.ph === 'warm' ? 'Échauffement' : 'Retour au calme'}</div><h2>Elliptique</h2><div class="gbig rest" id="gbig">${cdown(tot - gStep())}</div><div class="bar"><i id="gbar" style="width:0"></i></div><p class="mut">${g.ph === 'warm' ? '5 min facile, puis 10 rotations des bras et 10 squats sans poids.' : '10 min à allure modérée : tu dois pouvoir parler.'}</p>`;
    foot = `<button class="btn acc big wide" data-a="gNext">${g.ph === 'warm' ? 'Passer aux exercices' : 'Terminer la séance'}</button><div class="grid2">${pauseBtn}<button class="btn soft" data-a="gNext">${ic('skip')} Passer</button></div>`;
  } else if (g.ph === 'set') {
    const it = curIt(), x = EX[it.ex], sn = it.done.length + 1, tm = !!x.timed, sg = g.sg || {};
    const stp = (id, v, u, st) => `<div class="stp"><button data-a="gStep" data-v="${id}|-${st}" aria-label="Moins">−</button><div><input id="${id}" type="number" inputmode="decimal" step="${st}" min="0" value="${v}" aria-label="${u}"><span>${u}</span></div><button data-a="gStep" data-v="${id}|${st}" aria-label="Plus">+</button></div>`;
    pic = `<div class="gpic"><span class="lab">Série ${sn} / ${it.sets}</span>${figSVG(it.ex)}</div>`;
    body = `<div class="k">Exercice ${g.ei + 1} / ${g.items.length}</div><h2>${esc(x.n)}</h2>
    <div class="dots">${Array.from({ length: it.sets }, (_, j) => `<i class="${j < it.done.length ? 'd' : j === it.done.length ? 'c' : ''}"></i>`).join('')}</div>
    <div class="gbig" id="gbig">${tm ? cdown(g.go ? g.rp - gStep() : g.rp) : mmss(gStep())}</div>
    ${sg.why && sn === 1 ? `<div class="tip${sg.up ? ' acc' : ''}"><b>${sg.up ? 'Progression' : 'Conseil'} :</b> ${esc(sg.why)}</div>` : ''}
    <div class="steppers">${tm ? stp('grp', g.rp, 'secondes', 5) : (x.load === 'none' ? '' : stp('gkg', g.kg, x.load === 'db' && !['squat', 'bridge', 'row'].includes(it.ex) ? 'kg par haltère' : 'kg', x.inc || 1)) + stp('grp', g.rp, x.uni ? 'répétitions / côté' : 'répétitions', 1)}</div>
    <ul class="cues">${x.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ul>`;
    foot = `${tm ? (g.go ? `<button class="btn acc big wide" data-a="gDone">${ic('check')} Arrêter et valider</button>` : `<button class="btn acc big wide" data-a="gGo">${ic('play')} Lancer le chrono</button>`) : `<button class="btn acc big wide" data-a="gDone">${ic('check')} Série terminée</button>`}
    <div class="mini-acts"><button data-a="gAddSet">${ic('plus')}Série</button><button data-a="gSkipEx">${ic('skip')}Passer</button><button data-a="gAddEx">${ic('dumb')}Exercice</button><button data-a="gPause">${ic(paused ? 'play' : 'pause')}${paused ? 'Reprendre' : 'Pause'}</button></div>`;
  } else if (g.ph === 'rest') {
    const prev = g.items[g.prev], n = g.items[g.nx], lastOfEx = prev && prev.done.length >= prev.sets;
    pic = `<div class="gpic rest"><span class="lab">Ensuite : ${esc(n ? EX[n.ex].n : 'fin')}${n ? ', série ' + (n.done.length + 1) : ''}</span>${n ? figSVG(n.ex) : figSVG('walk')}</div>`;
    body = `<div class="k">Récupération</div><h2>Repos</h2><div class="gbig rest" id="gbig">${cdown(g.restS - gStep())}</div><div class="bar"><i id="gbar" style="width:0"></i></div>
    ${lastOfEx ? `<p style="font-weight:700">Comment c'était, ${esc(EX[prev.ex].n)} ?</p><div class="feel">${['Trop facile', 'Parfait', 'Trop dur'].map((t, j) => `<button aria-pressed="${prev.feel === j + 1}" data-a="gFeel" data-v="${j + 1}">${t}</button>`).join('')}</div><p class="sm mut">L'appli ajustera la charge la prochaine fois.</p>` : `<p class="mut">Bois une gorgée d'eau, respire profondément.</p>`}`;
    foot = `<button class="btn blue big wide" data-a="gRestSkip">${ic('skip')} Passer le repos</button><div class="grid3"><button class="btn soft" data-a="gRest" data-v="-15">−15 s</button><button class="btn soft" data-a="gRest" data-v="15">+15 s</button><button class="btn soft" data-a="gAddSetPrev">${ic('plus')} Série</button></div>`;
  } else if (g.ph === 'empty') {
    pic = `<div class="gpic">${figSVG('squat')}</div>`;
    body = `<h2>Séance libre</h2><p class="mut">Ajoute un premier exercice pour commencer. Tu pourras en ajouter d'autres au fur et à mesure.</p>`;
    foot = `<button class="btn acc big wide" data-a="gAddEx">${ic('plus')} Ajouter un exercice</button>`;
  } else {
    const vol = gVol(), fin = g.items.filter(i => i.done.length);
    pic = `<div class="gpic">${heroSVG(S.av.eq, S.av, { lv: game().lv, bg: false, pet: false })}</div>`;
    body = `<div class="k">Séance terminée</div><h2>Bravo !</h2><div class="kpis"><div><span class="num">${durTxt(gSess())}</span><span>durée</span></div><div><span class="num">${nF(vol / 1000)} t</span><span>soulevées</span></div><div><span class="num">${fin.reduce((s, i) => s + i.done.length, 0)}</span><span>séries</span></div></div>
    <div class="list">${fin.map(i => `<div class="li"><span class="t"><b>${esc(EX[i.ex].n)}</b><span>${i.done.map(s => EX[i.ex].timed ? s.reps + ' s' : (EX[i.ex].load === 'none' ? '' : nF(s.kg) + ' kg × ') + s.reps).join(' · ')}</span></span><span class="sm mut">${mmss(i.sec)}</span></div>`).join('') || '<div class="li">Aucune série enregistrée.</div>'}</div>`;
    foot = `<button class="btn acc big wide" data-a="gSave">${ic('check')} Enregistrer la séance</button><div class="grid2"><button class="btn soft" data-a="gAddEx">${ic('plus')} Exercice</button><button class="btn soft" data-a="gBack">Revenir</button></div>`;
  }
  el.innerHTML = head + `<div class="prog">${g.items.map((i, j) => `<i class="${i.done.length >= i.sets ? 'd' : j === g.ei && (g.ph === 'set' || g.ph === 'rest') ? 'c' : ''}"></i>`).join('')}</div>` + pic + `<div class="gbody">${body}</div><div class="gfoot">${foot}</div>`;
  gTick();
}
function gVol() { return GY.items.reduce((s, i) => s + (EX[i.ex].timed ? 0 : i.done.reduce((a, d) => a + d.kg * d.reps * (EX[i.ex].uni ? 2 : 1), 0)), 0); }
function gTick() {
  const g = GY; if (!g) return; const set = (id, v) => { const e = $('#' + id); if (e) e.textContent = v; };
  set('gclk', mmss(gSess()));
  let left = null, tot = 0;
  if (g.ph === 'warm' || g.ph === 'fin') { tot = g.ph === 'warm' ? 300 : 600; left = tot - gStep(); }
  else if (g.ph === 'rest') { tot = g.restS; left = tot - gStep(); }
  else if (g.ph === 'set') { const x = EX[curIt().ex]; if (x.timed) { if (g.go) { tot = g.rp; left = g.rp - gStep(); } } else set('gbig', mmss(gStep())); }
  if (left != null) { set('gbig', cdown(left)); const b = $('#gbar'); if (b && tot) b.style.width = Math.min(100, (1 - left / tot) * 100) + '%'; }
  if (left != null && !g.pAt) {
    const ce = Math.ceil(left); if (ce <= 3 && ce > 0 && ce !== g.lastBeep) { g.lastBeep = ce; beep(660, .1); }
    if (left <= 0) { beep(1046, .25, 2); if (g.ph === 'rest') gAfterRest(); else if (g.ph === 'set') gDone(); else gNext(); }
  }
}
function gDone() {
  const g = GY, it = curIt(), x = EX[it.ex];
  const kg = +String($('#gkg')?.value ?? g.kg).replace(',', '.') || 0, rp = +String($('#grp')?.value ?? g.rp).replace(',', '.') || 0;
  const reps = x.timed ? Math.round(g.go ? Math.min(gStep(), rp) : rp) : rp;
  it.done.push({ kg: x.load === 'none' ? 0 : kg, reps, sec: Math.round(gStep()), ...(x.timed ? { tg: Math.max(5, rp) } : {}) }); it.sec += gStep(); beep(988, .12);
  g.prev = g.ei; const nx = nextTarget();
  if (nx < 0) { g.nx = -1; if (it.done.length >= it.sets && !it.feel) { g.restS = 20; g.nx = -1; gSetStep('rest'); return; } gSetStep(g.fin ? 'fin' : 'end'); return; }
  g.nx = nx; g.restS = it.rest || 90; gSetStep('rest');
}
function gAfterRest() { const g = GY; const it = g.items[g.prev]; if (it) it.sec += gStep(); if (g.nx < 0) { const nx = nextTarget(); if (nx < 0) { gSetStep(g.fin ? 'fin' : 'end'); return; } g.nx = nx; } g.ei = g.nx; gSetStep('set'); }
function gNext() { const g = GY; if (g.ph === 'warm') { g.ei = 0; gSetStep(g.items.length ? 'set' : 'empty'); } else if (g.ph === 'fin') gSetStep('end'); }
function gPlanSheet() {
  const g = GY;
  sheet(`<h2>Ta séance</h2><p class="mut">Touche un exercice pour y aller directement.</p>
  ${g.items.map((i, j) => `<div class="ed"><div class="fig">${figSVG(i.ex)}</div><button class="t" style="text-align:left" data-a="gJump" data-v="${j}"><b>${esc(EX[i.ex].n)}${j === g.ei ? ' · en cours' : ''}</b><span>${i.done.length} / ${i.sets} séries${i.skip ? ' · passé' : ''}</span></button><div class="ctl"><button data-a="gSetsAdj" data-v="${j}|-1" aria-label="Une série de moins">${ic('minus')}</button><button data-a="gSetsAdj" data-v="${j}|1" aria-label="Une série de plus">${ic('plus')}</button></div></div>`).join('')}
  <div class="acts"><button class="btn soft wide" data-a="gAddEx">${ic('plus')} Ajouter un exercice</button><button class="btn acc wide" data-a="close">Continuer</button></div>`);
}
async function gSave() {
  const g = GY, logs = g.items.filter(i => i.done.length).map(i => ({ ex: i.ex, sets: i.done.map(d => ({ kg: d.kg, reps: d.reps, sec: d.sec })), feel: i.feel || 0, sec: Math.round(i.sec) }));
  const A = { id: uid(), t: 'gym', at: g.t0, date: isoD(new Date(g.t0)), dur: Math.round(gSess()), tpl: g.tpl, tplName: g.n, logs, vol: Math.round(gVol()), extra: g.extra, feel: 0 };
  clearInterval(GT); unwake(); GY = null; await DB.del('kv', 'liveGym'); closeSheet();
  addAct(A, false);
}

/* =========================================================
   RÉCAP
   ========================================================= */
function openRecap(id) {
  const a = S.acts.find(x => x.id === id); if (!a) return; const g = game(), e = g.by[id]; if (!e) return;
  const run = a.t === 'run', av = S.av, A = xpIn(e.x0), B = xpIn(e.x1), up = B.l > A.l;
  const pre = up ? 0 : A.a / B.b * 100, gain = up ? B.a / B.b * 100 : (B.a - A.a) / B.b * 100;
  const k = km(a), pc = paceOf(a), wkg = (S.weights.filter(w => w.d <= a.date).slice(-1)[0] || {}).kg || +S.cfg.kg0;
  const kcal = run && k ? Math.round(k * wkg * 1.0) : Math.round((a.dur || 0) / 60 * (a.t === 'gym' ? 5 : 8) * wkg / 80);
  let cmp = '';
  if (run && e.prev && pc && e.prev.pc) { const ds = Math.round((e.prev.pc - pc) * 60); cmp = ds === 0 ? 'Même allure que ta dernière course.' : ds > 0 ? `${ds} s/km plus rapide que ta dernière course.` : `${-ds} s/km plus lent que ta dernière course.`; }
  const kp = run ? [[k ? nF(k, 2) : '–', 'km'], [durTxt(a.mov || a.dur), 'durée'], [pc ? paceF(pc) : '–', 'allure /km'], [a.dp != null && (a.dp || a.gps) ? Math.round(a.dp) + ' m' : '–', 'dénivelé +'], [a.dm ? Math.round(a.dm) + ' m' : '–', 'dénivelé −'], ['≈ ' + kcal, 'kcal']]
    : a.t === 'gym' ? [[durTxt(a.dur), 'durée'], [nF((a.vol || 0) / 1000) + ' t', 'soulevées'], [(a.logs || []).reduce((s, l) => s + l.sets.length, 0) || '–', 'séries'], [(a.logs || []).length || '–', 'exercices'], [e.rec.length, 'records'], ['≈ ' + kcal, 'kcal']]
      : [[durTxt(a.dur), 'durée'], ['≈ ' + kcal, 'kcal'], [S.acts.filter(x => x.t === a.t && x.at <= a.at).length + (S.acts.filter(x => x.t === a.t && x.at <= a.at).length > 1 ? 'e' : 're'), 'séance']];
  const title = run ? (k ? nF(k, 2) + ' km' : 'Course') : a.t === 'gym' ? esc(a.tplName || 'Muscu') : 'Elliptique';
  const feel = ['Facile', 'Correct', 'Difficile'];
  const txt = `${KIND[a.t].n} du ${frD(a.date, { day: 'numeric', month: 'long' })} : ${run ? (k ? nF(k, 2) + ' km en ' : '') + durTxt(a.mov || a.dur) + (pc ? ' (' + paceF(pc) + ' /km)' : '') + (a.dp ? ', ' + Math.round(a.dp) + ' m D+' : '') : durTxt(a.dur) + (a.vol ? ', ' + nF(a.vol / 1000) + ' t soulevées' : '')}. +${e.x1 - e.x0} XP, niveau ${e.l1} 💪`;
  openFull(`<div class="rchead ${a.t}"><div class="tb"><button class="xbtn" data-a="closeFull" aria-label="Fermer">${ic('x')}</button><span class="pill" style="background:rgba(255,255,255,.22);color:#fff">+${e.x1 - e.x0} XP</span></div>
  <div class="in"><div style="padding-bottom:18px"><div class="k">${cap(frD(a.date, { weekday: 'long', day: 'numeric', month: 'long' }))} · ${pad2(new Date(a.at).getHours())}h${pad2(new Date(a.at).getMinutes())}</div><h1>${title}</h1><div class="k">${run ? (a.gps ? (a.loop ? 'Boucle GPS' : 'Course GPS') : 'Course') : a.t === 'gym' ? 'Musculation' : 'Elliptique'}</div></div>
  <div class="hero">${heroSVG(av.eq, av, { lv: e.l1, bg: false, pet: false })}</div></div></div>
  <div style="padding:16px 16px calc(var(--sb) + 30px);display:grid;gap:18px;max-width:760px;margin:0 auto;width:100%">
  ${a.gps ? `<div class="rcmap" id="rcmap"></div>` : ''}
  <div class="kpis">${kp.map(([v, l]) => `<div><span class="num">${v}</span><span>${l}</span></div>`).join('')}</div>
  ${e.rec.length || cmp ? `<div><div class="badges">${e.rec.map(x => `<span class="badge">${ic('bolt')}${esc(x)}</span>`).join('')}</div>${cmp ? `<p style="margin-top:8px">${cmp}</p>` : ''}</div>` : ''}
  ${a.gps ? `<div class="card" id="elevc"><b>Profil de dénivelé</b><svg class="elev" id="elev"></svg></div>` : ''}
  ${a.splits && a.splits.length ? `<div class="card"><b>Temps par kilomètre</b><div style="margin-top:8px">${a.splits.map((s, j) => { const mx = Math.max(...a.splits), mn = Math.min(...a.splits); return `<div class="split"><b>km ${j + 1}</b><div class="bar"><i class="${s === mn ? 'gold' : 'acc'}" style="width:${s / mx * 100}%"></i></div><span>${mmss(s)}</span></div>`; }).join('')}</div></div>` : ''}
  <div><div class="row" style="justify-content:space-between"><h3 style="font-size:24px">+${e.x1 - e.x0} XP</h3><span class="sm mut">${B.a} / ${B.b} vers le niveau ${B.l + 1}</span></div><div class="bar" style="height:14px;margin-top:8px"><i style="width:${pre}%"></i><i class="acc" id="rcg" style="width:0"></i></div>
  <p class="sm mut" style="margin-top:6px">${e.base} XP pour la séance${e.tro.length ? ' · ' + e.tro.reduce((s, t) => s + t.x, 0) + ' XP de trophées' : ''}${e.ch.length ? ' · ' + e.ch.reduce((s, c) => s + c.x, 0) + ' XP de défis' : ''}</p></div>
  ${up ? `<div class="lvup"><span class="num">${e.l1}</span><div><b>Niveau ${e.l1} atteint !</b>${esc(av.name)} devient plus fort.</div></div>` : ''}
  ${e.ch.length ? `<div><h3 style="font-size:22px;margin-bottom:8px">Défis réussis</h3><div class="list">${e.ch.map(c => `<div class="li"><span class="ic w">${ic('bolt')}</span><span class="t"><b>${esc(c.n)}</b></span><span class="num" style="color:var(--acc2)">+${c.x}</span></div>`).join('')}</div></div>` : ''}
  ${e.tro.length ? `<div><h3 style="font-size:22px;margin-bottom:8px">Trophées débloqués</h3><div class="trs">${e.tro.map(t => `<div class="tr"><div class="md ${t.t}">${ic('trophy')}</div><b>${esc(t.n)}</b><span>${esc(t.d)} · +${t.x} XP</span></div>`).join('')}</div></div>` : ''}
  ${e.items.length || e.titles.length ? `<div><h3 style="font-size:22px;margin-bottom:8px">Nouveaux objets</h3><div class="unl">${e.items.map(it => `<button class="tile" data-a="equipFromRecap" data-v="${it.id}"><div class="pv">${heroSVG({ ...av.eq, [it.s]: it.id }, av, { lv: e.l1, bg: it.s === 'bg', pet: it.s === 'pet', still: true })}</div>${esc(it.n)}<span class="lk">Toucher pour équiper</span></button>`).join('')}${e.titles.map(ti => `<div class="tile"><div class="pv" style="display:grid;place-items:center">${ic('medal')}</div>Titre : ${esc(ti.n)}</div>`).join('')}</div></div>` : ''}
  ${a.t === 'gym' && (a.logs || []).length ? `<div><h3 style="font-size:22px;margin-bottom:8px">Détail</h3><div class="list">${a.logs.map(l => `<div class="li"><span class="t"><b>${esc(EX[l.ex]?.n || l.ex)}</b><span>${l.sets.map(s => EX[l.ex]?.timed ? s.reps + ' s' : (EX[l.ex]?.load === 'none' ? '' : nF(s.kg) + ' kg × ') + s.reps).join(' · ')}</span></span></div>`).join('')}</div></div>` : ''}
  <div><h3 style="font-size:22px;margin-bottom:8px">Ressenti</h3><div class="feel">${feel.map((f, j) => `<button aria-pressed="${(a.feel | 0) === j + 1}" data-a="actFeel" data-v="${a.id}|${j + 1}">${f}</button>`).join('')}</div></div>
  <div class="grid2"><button class="btn blue" data-a="shareTxt" data-v="${esc(txt)}">${ic('share')} Partager</button><button class="btn soft" data-a="editAct" data-v="${a.id}">${ic('edit')} Modifier</button></div>
  <button class="btn soft wide" data-a="delAct" data-v="${a.id}" style="color:#e2362f">${ic('trash')} Supprimer la séance</button>
  </div>`);
  requestAnimationFrame(() => requestAnimationFrame(() => { const r = $('#rcg'); if (r) r.style.width = gain + '%'; }));
  if (up) { beep(784, .15, 3); }
  if (a.gps) DB.get('routes', a.id).then(R => drawRoute(R)).catch(() => { });
}
function drawRoute(R) {
  if (!R || !R.pts || !R.pts.length || !$('#rcmap') || typeof L === 'undefined') return;
  const segs = []; for (const p of R.pts) (segs[p[4]] = segs[p[4]] || []).push([p[0], p[1]]);
  const m = mkMap('rcmap', { dragging: true, scrollWheelZoom: false }); const ln = L.polyline(segs.filter(Boolean), { color: '#ee5a24', weight: 5 }).addTo(m);
  const f = R.pts[0], l = R.pts[R.pts.length - 1];
  L.circleMarker([f[0], f[1]], { radius: 7, color: '#fff', weight: 3, fillColor: '#18a058', fillOpacity: 1 }).addTo(m);
  L.circleMarker([l[0], l[1]], { radius: 7, color: '#fff', weight: 3, fillColor: '#10131f', fillOpacity: 1 }).addTo(m);
  m.fitBounds(ln.getBounds(), { padding: [24, 24] });
  // dénivelé
  const s = $('#elev'); const E = []; let d = 0;
  for (let j = 0; j < R.pts.length; j++) { if (j && R.pts[j][4] === R.pts[j - 1][4]) d += distM(R.pts[j - 1], R.pts[j]); if (R.pts[j][2] != null) E.push([d, R.pts[j][2]]); }
  if (E.length < 5 || !s) { const c = $('#elevc'); if (c) c.innerHTML = '<b>Profil de dénivelé</b><p class="sm mut">Altitude non disponible pour cette course.</p>'; return; }
  const sm = E.map((p, j) => [p[0], E.slice(Math.max(0, j - 3), j + 4).reduce((a, q) => a + q[1], 0) / E.slice(Math.max(0, j - 3), j + 4).length]);
  const w = s.clientWidth || 320, h = 120, a0 = Math.min(...sm.map(p => p[1])), a1 = Math.max(...sm.map(p => p[1])), span = Math.max(10, a1 - a0), dm = sm[sm.length - 1][0] || 1;
  const X = v => 30 + v / dm * (w - 36), Y = v => 10 + (1 - (v - a0) / span) * (h - 30);
  const path = sm.map((p, j) => (j ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('');
  s.setAttribute('viewBox', `0 0 ${w} ${h}`);
  s.innerHTML = `<path d="${path}L${X(dm)} ${h - 20}L30 ${h - 20}Z" fill="var(--acc)" opacity=".18"/><path d="${path}" fill="none" stroke="var(--acc)" stroke-width="2.5"/><text x="26" y="${Y(a1) + 4}" text-anchor="end" font-size="11" fill="var(--mut)">${Math.round(a1)}</text><text x="26" y="${Y(a0) + 4}" text-anchor="end" font-size="11" fill="var(--mut)">${Math.round(a0)}</text><text x="30" y="${h - 5}" font-size="11" fill="var(--mut)">0 km</text><text x="${w - 6}" y="${h - 5}" text-anchor="end" font-size="11" fill="var(--mut)">${kmF(dm)} km</text>`;
}

/* =========================================================
   ACTIONS
   ========================================================= */
const ACT = {
  tab: v => go(v), close: () => closeSheet(), closeFull: () => { closeFull(); render(); },
  goMenu, runMenu, gymMenu, manual: v => manualForm(v), weigh: weighForm, history: historySheet, install: installSheet, lockHelp, settings: settingsForm, backup: backupSheet, avatar: avatarForm, tplList, library: () => library(), exInfo,
  day: v => { TAB = 'cal'; CAL = CAL || {}; const d = parseD(v); CAL = { y: d.getFullYear(), m: d.getMonth(), sel: v }; render(); setTimeout(() => $('.sec:last-of-type')?.scrollIntoView({ behavior: 'smooth' }), 50); },
  calSel: v => { CAL.sel = v; render(); }, calMove: v => { CAL.m += +v; const d = new Date(CAL.y, CAL.m, 1); CAL.y = d.getFullYear(); CAL.m = d.getMonth(); render(); },
  calToday: () => { CAL = null; render(); },
  dayEdit: v => dayEdit(v), dayMove: v => dayMove(v),
  daySave: v => { const t = $('input[name=dt]:checked').value; S.plan[v] = t === 'run' ? (+$('#dkm').value ? { t, km: +$('#dkm').value } : { t }) : t === 'gym' ? { t, tpl: $('#dtpl').value } : t === 'ellip' ? { t, min: +$('#dmin').value } : { t: 'rest' }; save(); closeSheet(); render(); toast('Séance modifiée'); },
  dayReset: v => { delete S.plan[v]; save(); closeSheet(); render(); },
  moveDo: v => { const d2 = $('#mvd').value; if (!d2 || d2 === v) return; const a = planOf(v), b = planOf(d2); S.plan[v] = b || { t: 'rest' }; S.plan[d2] = a || { t: 'rest' }; save(); closeSheet(); CAL.sel = d2; const d = parseD(d2); CAL.y = d.getFullYear(); CAL.m = d.getMonth(); render(); toast('Séances échangées'); },
  startPlan: v => { const p = planOf(v); if (!p) return; if (p.t === 'run') loopPlan('free', p.km); else if (p.t === 'gym') startGym(p.tpl, v); else if (p.t === 'ellip') startRun('ellip', 'free', v); },
  startRun: v => { const [m, l] = v.split('|'); startRun(m, l); },
  loopPlan, loopGen: () => loopGen(), loopFree: () => { if (LP) { S.cfg.km = LP.km; save(); } LP = null; POSCB = null; closeFull(); startRun('gps', 'free'); }, loopClose: () => { LP = null; closeFull(); render(); },
  loopKm: v => { if (!LP) return; LP.km = Math.max(1, Math.min(30, LP.km + +v)); $('#lpkm').textContent = nF(LP.km); },
  loopKmSet: v => { if (!LP) return; LP.km = +v; $('#lpkm').textContent = nF(LP.km); loopGen(); },
  loopStart: () => { if (!LP || !LP.route) return; const gi = $('#lpguide'); if (gi) { S.cfg.guide = gi.checked; save(); } const p = { pts: LP.route.pts, d: Math.round(LP.route.d), ins: mkInstr(LP.route.pts, LP.route.steps || []) }, l = LP.lvl; S.cfg.km = LP.km; save(); LP = null; closeFull(); startRun('gps', l, null, p); },
  startGym: v => startGym(v),
  genSheet, genFocus: v => { GS.f = v; genMake(); genDraw(); }, genDur: v => { GS.m = +v; genMake(); genDraw(); }, genAgain: () => { genMake(); genDraw(); },
  genGo: () => { S.gen = clone(GS.t); GS.t = null; save(); startGym('gen'); },
  genKeep: () => { const t = { ...clone(GS.t), id: uid(), n: GS.t.d + ' · ' + frD(todayISO(), { day: 'numeric', month: 'short' }), custom: true }; S.tpls.push(t); save(); toast('Ajoutée à tes séances : ' + t.n); },
  exInfoGen: v => exInfo(v, true),
  gdTog: () => { S.cfg.guide = !guideOn(); save(); nativeGuide(); gdDraw(); toast(guideOn() ? 'Guidage vocal activé' : 'Guidage vocal coupé. L\'enregistrement continue.'); if (guideOn() && !NATIVE) say('Guidage activé'); },
  runGo: () => { if (RUN.gps && (!RUN.fix || RUN.acc > 50) && !RUN.force) { RUN.force = true; toast('GPS encore imprécis. Touche à nouveau pour partir quand même.'); return; } runGo(); },
  runPause, runResume, runEnd: runEndSheet, runSave, runDiscard,
  runLock: () => { $('#lock').classList.add('on'); },
  runQuit: () => { if (RUN.st === 'pre') runDiscard(); else runEndSheet(); },
  recenter: () => { RUN.follow = true; if (RUN.fix && RUN.map) RUN.map.setView(RUN.fix, 17); },
  addDist: v => { const a = S.acts.find(x => x.id === v); const k = +String($('#adk').value).replace(',', '.'), dp = +$('#add').value; if (a) { if (k > 0) a.dist = Math.round(k * 1000); if (dp > 0) a.dp = dp; save(); } closeSheet(); closeFull(); openRecap(v); },
  // muscu
  gStep: v => { const [id, d] = v.split('|'), i = $('#' + id); i.value = Math.max(0, Math.round(((+i.value || 0) + +d) * 100) / 100); if (id === 'gkg') GY.kg = +i.value; else GY.rp = +i.value; },
  gDone, gGo: () => { audio(); GY.go = true; GY.ss = Date.now(); GY.spz = 0; GY.rp = Math.max(5, +$('#grp').value || GY.rp); say('Go'); gDraw(); },
  gPause: () => { const g = GY; if (g.pAt) { const d = Date.now() - g.pAt; g.pz += d; g.spz += d; g.pAt = 0; } else g.pAt = Date.now(); gDraw(); saveGym(); },
  gNext, gRestSkip: () => gAfterRest(), gRest: v => { GY.restS = Math.max(5, GY.restS + +v); gTick(); },
  gAddSet: () => { curIt().sets++; GY.extra = true; gDraw(); toast('Une série de plus'); saveGym(); },
  gAddSetPrev: () => { const it = GY.items[GY.prev]; it.sets++; GY.extra = true; GY.nx = GY.prev; gDraw(); toast('Une série de plus pour ' + EX[it.ex].n); saveGym(); },
  gSkipEx: () => { const it = curIt(); it.skip = true; const nx = nextTarget(); if (nx < 0) { gSetStep(GY.fin ? 'fin' : 'end'); return; } GY.ei = nx; gSetStep('set'); },
  gAddEx: () => library(id => { const g = GY; const it = { ex: id, sets: 3, rest: EX[id].timed ? 45 : 90, done: [], feel: 0, sec: 0, added: true }; const at = g.ph === 'empty' || g.ph === 'end' ? g.items.length : g.ei + 1; g.items.splice(at, 0, it); g.extra = g.ph !== 'empty'; closeSheet(); if (g.ph === 'empty' || g.ph === 'end') { g.ei = at; gSetStep('set'); } else { gDraw(); toast(EX[id].n + ' ajouté après l\'exercice en cours'); } saveGym(); }),
  gFeel: v => { GY.items[GY.prev].feel = +v; gDraw(); saveGym(); },
  gPlan: gPlanSheet, gJump: v => { closeSheet(); const it = GY.items[+v]; it.skip = false; if (it.done.length >= it.sets) it.sets = it.done.length + 1; GY.ei = +v; gSetStep('set'); },
  gSetsAdj: v => { const [j, d] = v.split('|').map(Number), it = GY.items[j]; it.sets = Math.max(it.done.length || 1, it.sets + d); if (d > 0) GY.extra = true; gPlanSheet(); gDraw(); },
  gSave, gBack: () => { const nx = nextTarget(); if (nx >= 0) { GY.ei = nx; gSetStep('set'); } else { GY.items[GY.items.length - 1].sets++; GY.ei = GY.items.length - 1; GY.extra = true; gSetStep('set'); } },
  gQuit: () => sheet(`<h2>Quitter la séance ?</h2><div class="acts">${GY.items.some(i => i.done.length) ? '<button class="btn acc wide" data-a="gSave">Enregistrer ce qui est fait</button>' : ''}<button class="btn soft wide" data-a="close">Continuer la séance</button><button class="btn soft wide" data-a="gDiscard" style="color:#e2362f">Quitter sans enregistrer</button></div>`),
  gDiscard: () => { clearInterval(GT); unwake(); GY = null; DB.del('kv', 'liveGym'); closeSheet(); closeFull(); render(); },
  // saisie
  pickFeel: (v, el) => { $$('#sh .feel button').forEach(b => b.setAttribute('aria-pressed', b === el)); },
  manualSave: v => {
    const t = $('input[name=mt]:checked').value, d = $('#md').value || todayISO(), hm = ($('#mh').value || '12:00').split(':').map(Number), dur = (+$('#mdur').value || 0) * 60;
    if (!dur) { toast('Indique la durée'); return; }
    const pd = parseD(d), at = new Date(pd.getFullYear(), pd.getMonth(), pd.getDate(), hm[0], hm[1]).getTime();
    const feel = $$('#sh .feel button').findIndex(b => b.getAttribute('aria-pressed') === 'true') + 1;
    let a = v ? S.acts.find(x => x.id === v) : null; const isNew = !a; if (!a) a = { id: uid(), t, manual: true };
    Object.assign(a, { date: d, at, dur, feel });
    if (a.t === 'run') { a.mov = dur; a.dist = Math.round((+String($('#mkm').value).replace(',', '.') || 0) * 1000); a.dp = +$('#mdp').value || 0; }
    if (a.t === 'gym') { const tp = tplById($('#mtpl').value); if (isNew) { a.tpl = tp?.id; a.tplName = tp?.n; a.logs = []; } a.vol = +$('#mvol').value || a.vol || 0; }
    if (isNew) S.acts.push(a); save(); closeSheet(); closeFull(); render(); openRecap(a.id);
  },
  weighSave: () => { const d = $('#wd').value || todayISO(), kg = Math.round(+String($('#wkg').value).replace(',', '.') * 10) / 10; if (!(kg > 30)) { toast('Indique ton poids'); return; } S.weights = S.weights.filter(w => w.d !== d); S.weights.push({ d, kg }); S.weights.sort((a, b) => a.d < b.d ? -1 : 1); save(); closeSheet(); render(); const e = game().by['w' + d]; toast(e && e.tro.length ? 'Trophée : ' + e.tro.map(t => t.n).join(', ') : 'Poids enregistré · +5 XP'); },
  delW: v => { S.weights = S.weights.filter(w => w.d !== v); save(); render(); },
  // récap
  recap: v => { closeSheet(); openRecap(v); },
  actFeel: v => { const [id, f] = v.split('|'); const a = S.acts.find(x => x.id === id); if (a) { a.feel = +f; save(); $$('.feel button[data-a=actFeel]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); } },
  editAct: v => { const a = S.acts.find(x => x.id === v); manualForm(null, a); },
  delAct: v => sheet(`<h2>Supprimer la séance ?</h2><p class="mut">L'XP et les trophées qu'elle a rapportés seront recalculés.</p><div class="acts"><button class="btn wide" style="background:#e2362f;color:#fff" data-a="delDo" data-v="${v}">Supprimer</button><button class="btn soft wide" data-a="close">Annuler</button></div>`),
  delDo: v => { S.acts = S.acts.filter(a => a.id !== v); DB.del('routes', v); save(); closeSheet(); closeFull(); render(); toast('Séance supprimée'); },
  shareTxt: async v => { try { if (navigator.share) { await navigator.share({ text: v }); return; } await navigator.clipboard.writeText(v); toast('Résumé copié'); } catch (e) { } },
  equipFromRecap: v => { const it = ITEM[v]; S.av.eq[it.s] = v; save(); toast(it.n + ' équipé'); },
  // héros
  htab: v => { HT = v; render(); }, slot: v => { HS = v; render(); },
  equip: v => { const g = game(); if (!g.items[v]) { toast('À débloquer : ' + unlockTxt(ITEM[v].u)); return; } S.av.eq[ITEM[v].s] = v; save(); render(); },
  title: v => { if (!game().titles[v]) return; S.av.title = v; save(); render(); },
  avPick: (v, el) => { const [k, j] = v.split('|'); S.av['_' + k] = +j; const tmp = { ...S.av, [k]: +j }; S.av[k] = +j; save(); avatarForm(); $('#avn').value = tmp.name; },
  avSave: () => { S.av.name = ($('#avn').value || '').trim().slice(0, 20) || 'Turbo'; save(); closeSheet(); render(); },
  // séances types
  tplEdit: v => tplEdit(v),
  teUp: v => { teSync(); const j = +v; if (j > 0) { const I = TE.items;[I[j - 1], I[j]] = [I[j], I[j - 1]]; } tplEdit(); },
  teDel: v => { teSync(); TE.items.splice(+v, 1); tplEdit(); },
  teAdd: () => { teSync(); library(id => { TE.items.push({ ex: id, sets: 3, rest: EX[id].timed ? 45 : 90 }); tplEdit(); }); },
  teSave: () => { teSync(); if (!TE.items.length) { toast('Ajoute au moins un exercice'); return; } const { isNew, ...t } = TE; const i = S.tpls.findIndex(x => x.id === t.id); if (i >= 0) S.tpls[i] = t; else S.tpls.push(t); save(); closeSheet(); render(); toast('Séance enregistrée'); TE = null; },
  teRemove: () => { S.tpls = S.tpls.filter(x => x.id !== TE.id); save(); closeSheet(); render(); },
  teDefault: () => { const d = DEFAULT_TPLS.find(x => x.id === TE.id); TE = clone(d); tplEdit(); },
  pickEx: v => { const f = PICK; PICK = null; if (f) f(v); },
  // réglages
  welcomeSave: () => {
    const h = +$('#wl_h').value, kg = +String($('#wl_kg').value).replace(',', '.'), age = +$('#wl_age').value;
    if (!(h >= 120 && h <= 230)) return toast('Indique ta taille en centimètres');
    if (!(kg >= 35 && kg <= 300)) return toast('Indique ton poids en kilos');
    const c = S.cfg; c.h = h; c.kg0 = kg; c.age = age > 0 && age < 110 ? age : 0; c.start = $('#wl_start').value || c.start;
    S.av.name = ($('#wl_n').value || '').trim().slice(0, 16) || 'Turbo';
    save(); closeFull(); CAL = null; render(); toast(`${S.av.name} est prêt !`);
  },
  welcomeImport: () => backupSheet(),
  settingsSave: () => { const c = S.cfg; c.h = +$('#sh_h').value || c.h; c.kg0 = +String($('#sh_kg').value).replace(',', '.') || c.kg0; c.age = +$('#sh_age').value || c.age; c.start = $('#sh_start').value || c.start; c.cont = $('#sh_cont').checked; c.voice = $('#sh_voice').checked; c.guide = $('#sh_guide').checked; c.beep = $('#sh_beep').checked; save(); closeSheet(); CAL = null; render(); toast('Réglages enregistrés'); },
  wipe: () => sheet(`<h2>Tout effacer ?</h2><p class="mut">Toutes tes séances, pesées, trophées et réglages seront supprimés de ce téléphone. Exporte une sauvegarde avant si tu veux les garder.</p><div class="acts"><button class="btn wide" style="background:#e2362f;color:#fff" data-a="wipeDo">Tout effacer</button><button class="btn soft wide" data-a="close">Annuler</button></div>`),
  wipeDo: async () => { S = DEF(); await DB.clear('routes'); save(); closeSheet(); go('home'); toast('Données effacées'); welcome(); },
  export: async () => {
    const routes = await DB.all('routes'), data = JSON.stringify({ app: 'coach', v: 1, at: Date.now(), S, routes });
    const name = 'coach-sauvegarde-' + todayISO() + '.json', file = new File([data], name, { type: 'application/json' });
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Sauvegarde' }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    const u = URL.createObjectURL(file), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  }
};
/* ---------- guidage vocal sur la boucle ---------- */
// Les virages viennent de l'itinéraire (OSRM) ; leur sens et leur angle sont recalculés
// sur le tracé, pour ignorer les petits décalages et regrouper les virages rapprochés.
const STREET = /^(rue|avenue|boulevard|place|quai|chemin|allée|impasse|route|passerelle|pont|cours|square|promenade|sentier|voie|montée|esplanade|parvis|rampe|traverse|ruelle|passage|mail|digue|côte|sente)\b/i;
const cumOf = P => { const c = [0]; for (let i = 1; i < P.length; i++) c.push(c[i - 1] + distM(P[i - 1], P[i])); return c; };
function ptAt(P, C, d) { d = Math.max(0, Math.min(C[C.length - 1], d)); let i = 1; while (i < C.length - 1 && C[i] < d) i++; const f = (d - C[i - 1]) / Math.max(.01, C[i] - C[i - 1]); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f]; }
function bearing(a, b) { const r = Math.PI / 180, la1 = a[0] * r, la2 = b[0] * r, dl = (b[1] - a[1]) * r; return Math.atan2(Math.sin(dl) * Math.cos(la2), Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(dl)) / r; }
function turnOf(P, C, c0, c1) { let d = bearing(ptAt(P, C, c1), ptAt(P, C, c1 + 20)) - bearing(ptAt(P, C, c0 - 20), ptAt(P, C, c0)); while (d > 180) d -= 360; while (d <= -180) d += 360; return d; }
function mkInstr(P, steps) {
  if (!P || P.length < 2) return []; const C = cumOf(P), tot = C[C.length - 1], cand = []; let idx = 0;
  for (const st of steps) {
    const m = st.maneuver; if (!m || !m.location) continue; const loc = [m.location[1], m.location[0]];
    let bi = idx, bd = 1e9; for (let k = idx; k < Math.min(P.length, idx + 600); k++) { const d = distM(P[k], loc); if (d < bd) { bd = d; bi = k; } if (bd < .5) break; }
    if (bd > 30) continue; idx = bi; const at = C[bi]; if (at < 15 || at > tot - 15) continue;
    cand.push({ at, fork: m.type === 'fork', name: STREET.test(st.name || '') ? st.name : '' });
  }
  const cl = []; for (const c of cand) { const L = cl[cl.length - 1]; if (L && c.at - L.c1 <= 25) { L.c1 = c.at; L.fork = L.fork || c.fork; if (c.name) L.name = c.name; } else cl.push({ c0: c.at, c1: c.at, fork: c.fork, name: c.name }); }
  const ins = [];
  for (const k of cl) {
    const d = turnOf(P, C, k.c0, k.c1), a = Math.abs(d), sd = d > 0 ? 'à droite' : 'à gauche'; let t, s;
    if (a >= 155) { t = 'fais demi-tour'; s = 'demi-tour'; } else if (a >= 120) { t = 'tourne bien ' + sd; s = 'bien ' + sd; } else if (a >= 55) { t = 'tourne ' + sd; s = sd; } else if (a >= 25) { t = 'prends légèrement ' + sd; s = 'légèrement ' + sd; } else if (k.fork && a >= 8) { t = 'garde ' + (d > 0 ? 'la droite' : 'la gauche'); s = t; } else continue;
    ins.push({ at: Math.round((k.c0 + k.c1) / 2), d: Math.round(d), t, s, name: k.name });
  }
  ins.forEach((x, i) => {
    const nx = ins[i + 1], nm = x.name ? ', ' + x.name : '';
    x.now = cap(x.t) + nm + (nx && nx.at - x.at < 45 ? ', puis tout de suite ' + nx.s : '') + '.';
    x.pre = 'Dans {d} mètres, ' + x.t + nm + '.'; x.pf = !(i > 0 && x.at - ins[i - 1].at < 90);
  });
  return ins;
}
const GMSG = { off: 'Tu as quitté la boucle. Je continue d\'enregistrer ta course.', back: 'Te revoilà sur la boucle.', last: 'Plus qu\'un kilomètre avant la fin de la boucle.', fin: 'Boucle terminée, bravo ! Tu peux arrêter l\'enregistrement.' };
const guideOn = () => S.cfg.guide !== false;
function gdNew(plan) { const P = plan.pts, C = cumOf(P); return { P, C, tot: C[C.length - 1], ins: plan.ins || [], prog: 0, off: false, offN: 0, done: {}, last: false, fin: false }; }
function gdProj(G, X, from, to, near) {
  const k0 = Math.cos(X[0] * Math.PI / 180) * 111320, k1 = 110540, all = []; let best = null;
  for (let i = 1; i < G.P.length; i++) {
    if (G.C[i] < from || G.C[i - 1] > to) continue; const A = G.P[i - 1], B = G.P[i];
    const ax = (A[1] - X[1]) * k0, ay = (A[0] - X[0]) * k1, dx = (B[1] - A[1]) * k0, dy = (B[0] - A[0]) * k1, l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l2)) : 0, d = Math.hypot(ax + dx * t, ay + dy * t), c = { d, at: G.C[i - 1] + (G.C[i] - G.C[i - 1]) * t };
    all.push(c); if (!best || d < best.d) best = c;
  }
  if (!best || near == null) return best;
  let sel = best; for (const c of all) if (Math.abs(c.at - best.at) > 30 && c.d <= Math.min(30, best.d + 8) && Math.abs(c.at - near) < Math.abs(sel.at - near)) sel = c;
  return sel;
}
// Avance sur la boucle à chaque position GPS ; renvoie les phrases à dire.
function gdStep(G, X, acc) {
  const out = []; if (!G || acc > 35) return out;
  let m = gdProj(G, X, G.prog - 40, G.prog + 300, G.prog + 5);
  if (m && m.d <= 30) G.cand = null;
  else {
    const g = gdProj(G, X, G.prog - 40, Infinity); m = null;
    if (!g || g.d > 25) G.cand = null;
    else if (G.cand && g.at >= G.cand.a - 8 && g.at - G.cand.a < 150) { G.cand.a = g.at; if (g.at - G.cand.a0 >= 15) { m = g; G.cand = null; } }
    else G.cand = { a0: g.at, a: g.at };
  }
  if (!m) { G.offN++; if (!G.off && G.offN >= 3) { G.off = true; G.re = null; out.push(GMSG.off); } return out; }
  G.offN = 0;
  if (G.off) {
    if (G.re && m.at >= G.re.a - 8) G.re.a = Math.max(G.re.a, m.at); else G.re = { a0: m.at, a: m.at };
    if (G.re.a - G.re.a0 < 10) { G.prog = Math.max(G.prog, m.at); return out; }
    G.off = false; G.re = null; out.push(GMSG.back);
  }
  const jump = m.at - G.prog > 300; G.prog = Math.max(G.prog, m.at);
  G.ins.forEach((x, i) => {
    if ((G.done[i] || 0) >= 2) return; const d = x.at - G.prog;
    if (d < -10 || (jump && d < 0)) { G.done[i] = 2; return; }
    if (d <= 14) { out.push(x.now); G.done[i] = 2; }
    else if (d <= 60 && d > 35 && x.pf && !G.done[i]) { out.push(x.pre.replace('{d}', Math.round(d / 10) * 10)); G.done[i] = 1; }
  });
  if (!G.last && G.tot > 2000 && G.tot - G.prog <= 1000 && G.prog > 300) { G.last = true; out.push(GMSG.last); }
  if (!G.fin && G.tot - G.prog <= 25 && G.prog > G.tot * .6) { G.fin = true; out.push(GMSG.fin); }
  return out;
}
function gdDraw() {
  const r = RUN; let el = $('#gd'); if (!el || !r || !r.gd) return; const G = r.gd;
  el.classList.toggle('mute', !guideOn()); el.setAttribute('aria-label', guideOn() ? 'Couper le guidage vocal' : 'Activer le guidage vocal');
  const sp = $('#gdv'); if (sp) sp.innerHTML = ic(guideOn() ? 'spk' : 'spkx');
  el = $('#gdt'); if (!el) return;
  if (r.st === 'pre') { el.innerHTML = `<span class="ga">${ic('loop')}</span><b>Boucle de ${kmF(G.tot)} km<small>${guideOn() ? 'Je t\'annonce chaque virage à voix haute' : 'Guidage vocal coupé'}</small></b>`; return; }
  if (G.fin) { el.innerHTML = `<span class="ga">${ic('check')}</span><b>Boucle terminée<small>Tu peux arrêter l'enregistrement</small></b>`; return; }
  if (G.off) { el.innerHTML = `<span class="ga off">${ic('loc')}</span><b>Hors de la boucle<small>L'enregistrement continue</small></b>`; return; }
  const i = G.ins.findIndex((x, k) => (G.done[k] || 0) < 2 && x.at - G.prog > -10), x = G.ins[i];
  if (!x) { el.innerHTML = `<span class="ga"><svg viewBox="0 0 24 24"><path d="M12 20V5M5 11l7-7 7 7"/></svg></span><b>Tout droit jusqu'à l'arrivée<small>Encore ${kmF(Math.max(0, G.tot - G.prog))} km</small></b>`; return; }
  const dd = Math.max(0, x.at - G.prog), rot = Math.max(-150, Math.min(150, x.d));
  el.innerHTML = `<span class="ga"><svg viewBox="0 0 24 24" style="transform:rotate(${Math.abs(x.d) >= 155 ? 180 : rot}deg)"><path d="M12 20V5M5 11l7-7 7 7"/></svg></span><b>${dd >= 1000 ? kmF(dd) + ' km' : Math.round(dd / 10) * 10 + ' m'}<small>${esc(cap(x.t))}${x.name ? ' · ' + esc(x.name) : ''}</small></b>`;
}
function nativeGuide() { const r = RUN; if (!NATIVE || !r || !r.plan || !r.plan.ins) return; const P = r.plan.pts; try { RC.guide({ on: guideOn(), sig: P.length + ':' + r.plan.d + ':' + P[0].join(','), flat: P.flat(), cum: cumOf(P), ins: r.plan.ins.map(x => ({ at: x.at, now: x.now, pre: x.pre, pf: x.pf })), msg: GMSG }).catch(() => { }); } catch (e) { } }

/* ---------- boucle proposée autour de moi ---------- */
let LP = null;
const ROUTER = 'https://routing.openstreetmap.de/routed-foot/route/v1/foot/';
function myPace() { const R = S.acts.filter(a => a.t === 'run' && a.gps && a.dist > 800 && (a.mov || a.dur)).slice(-5); return R.length ? R.reduce((s, a) => s + (a.mov || a.dur) / 60 / (a.dist / 1000), 0) / R.length : 8.5; }
function loopPlan(v, km) {
  closeSheet(); const lvl = 'free';
  LP = { lvl, km: km || (LP && LP.km) || S.cfg.km || 3, pos: null, route: null, n: 0, busy: false };
  openFull(`<div class="lp"><div class="lpmap"><div id="lpmapL" style="height:100%"></div><button class="xbtn rclose" data-a="loopClose" aria-label="Fermer">${ic('x')}</button><div class="gpsq" id="lpq"><i></i><span>Je cherche où tu es…</span></div></div>
  <div class="lpp"><div class="k">Boucle autour de toi</div><h2>Combien de km ?</h2>
  <div class="lpkm"><button data-a="loopKm" data-v="-0.5" aria-label="Moins">−</button><div><span class="num" id="lpkm">${nF(LP.km)}</span> km</div><button data-a="loopKm" data-v="0.5" aria-label="Plus">+</button></div>
  <div class="chips lpch">${[2, 3, 4, 5, 7, 10].map(k => `<button class="chip" data-a="loopKmSet" data-v="${k}">${k} km</button>`).join('')}</div>
  <div id="lpinfo" class="lpinfo"></div>
  <div class="grid2" id="lpbtns"><button class="btn soft" data-a="loopGen" id="lpgen">${ic('refresh')} Proposer</button><button class="btn acc" data-a="loopStart" id="lpgo" disabled>${ic('play')} C'est parti</button></div>
  <label class="toggle lpg">Guidage vocal des virages<input type="checkbox" id="lpguide" ${guideOn() ? 'checked' : ''}></label>
  <div class="lpfree"><button data-a="loopFree">${ic('run')} Course libre, sans boucle</button>${NATIVE ? '' : `<button data-a="lockHelp">${ic('lock')} Téléphone en poche</button>`}</div></div></div>`);
  const m = mkMap('lpmapL'); LP.map = m; m.setView([46.6, 2.4], 5); setTimeout(() => m.invalidateSize(), 60);
  getPos().then(pos => {
    if (!LP) return; LP.pos = pos;
    const q = $('#lpq'); if (q) { q.className = 'gpsq g'; q.lastChild.textContent = 'Position trouvée'; }
    L.circleMarker(LP.pos, { radius: 9, color: '#fff', weight: 3, fillColor: '#1584a5', fillOpacity: 1 }).addTo(m); m.setView(LP.pos, 15);
    loopGen();
  }, e => { const q = $('#lpq'); if (q) { q.className = 'gpsq b'; q.lastChild.textContent = e && e.code === 1 ? 'Localisation refusée' : 'Position introuvable'; } });
}
function dest(p, brg, m) { const R = 6371e3, d = m / R, b = brg * Math.PI / 180, la = p[0] * Math.PI / 180, lo = p[1] * Math.PI / 180, la2 = Math.asin(Math.sin(la) * Math.cos(d) + Math.cos(la) * Math.sin(d) * Math.cos(b)), lo2 = lo + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(la), Math.cos(d) - Math.sin(la) * Math.sin(la2)); return [la2 * 180 / Math.PI, lo2 * 180 / Math.PI]; }
async function loopTry(start, km, brg, rad) {
  const C = dest(start, brg, rad), wps = [1, 2, 3].map(k => dest(C, (brg + 180 + k * 90) % 360, rad));
  const pts = [start, ...wps, start].map(p => p[1].toFixed(6) + ',' + p[0].toFixed(6)).join(';');
  const r = await fetch(ROUTER + pts + '?overview=full&geometries=geojson&continue_straight=false&steps=true'); if (!r.ok) throw new Error('route');
  const j = await r.json(); if (!j.routes || !j.routes.length) throw new Error('route');
  const P = j.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);
  // part du parcours empruntée deux fois (allers-retours) : on préfère les vraies boucles
  const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + distM(P[i - 1], P[i]));
  let dup = 0; for (let i = 1; i < P.length; i++) { for (let k = 0; k < P.length; k += 2) if (Math.abs(cum[k] - cum[i]) > 250 && distM(P[i], P[k]) < 20) { dup += cum[i] - cum[i - 1]; break; } }
  const steps = []; for (const lg of j.routes[0].legs || []) for (const st of lg.steps || []) steps.push(st);
  return { d: j.routes[0].distance, pts: P, dup: dup / Math.max(1, cum[cum.length - 1]), steps };
}
async function loopGen() {
  if (!LP || !LP.pos || LP.busy) return; LP.busy = true; LP.n++;
  const b = $('#lpgen'), go = $('#lpgo'), info = $('#lpinfo'); if (b) b.disabled = true; if (go) go.disabled = true;
  if (info) info.innerHTML = `<p class="mut">Je trace une boucle de ${nF(LP.km)} km…</p>`;
  const target = LP.km * 1000, sc = R => Math.abs(R.d - target) / target + R.dup * 1.5;
  let brg = (hashStr(LP.pos.join() + LP.n + LP.km) % 360 + LP.n * 137) % 360, rad = target / (2 * Math.PI * 1.3), best = null;
  try {
    for (let k = 0; k < 5; k++) {
      const R = await loopTry(LP.pos, LP.km, brg, rad); if (!LP) return;
      if (!best || sc(R) < sc(best)) best = R;
      if (Math.abs(R.d - target) / target < .08 && R.dup < .12) break;
      if (R.dup >= .12) brg = (brg + 70) % 360;
      rad *= Math.max(.5, Math.min(1.8, target / R.d));
    }
  } catch (e) { }
  LP.busy = false; if (b) b.disabled = false; if (!LP || !$('#lpinfo')) return;
  if (!best) { $('#lpinfo').innerHTML = `<p class="mut">Impossible de tracer une boucle (pas de réseau ?). Réessaie, ou pars en course libre.</p>`; return; }
  LP.route = best; if (LP.line) LP.line.remove();
  LP.line = L.polyline(best.pts, { color: '#ee5a24', weight: 6, opacity: .9, lineJoin: 'round' }).addTo(LP.map);
  LP.map.fitBounds(LP.line.getBounds(), { padding: [30, 30] });
  const min = Math.round(best.d / 1000 * myPace());
  $('#lpinfo').innerHTML = `<div class="kpis"><div><span class="num">${nF(best.d / 1000, 1)}</span><span>km</span></div><div><span class="num">≈ ${min}</span><span>minutes</span></div><div><span class="num">${LP.n}</span><span>proposition</span></div></div>`;
  $('#lpgen').innerHTML = `${ic('refresh')} Une autre`; $('#lpgo').disabled = false;
}
async function importFile(e) {
  const f = e.target.files[0]; if (!f) return;
  try {
    const o = JSON.parse(await f.text()); if (!o || o.app !== 'coach' || !o.S) throw 0;
    S = { ...DEF(), ...o.S }; await DB.clear('routes'); for (const k in o.routes || {}) await DB.set('routes', k, o.routes[k]);
    save(); closeSheet(); closeFull(); go('home'); toast('Sauvegarde importée'); if (!+S.cfg.kg0) welcome();
  } catch (err) { toast('Fichier de sauvegarde invalide'); }
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-a]'); if (!t || t.disabled) return;
  const f = ACT[t.dataset.a] || window[t.dataset.a]; if (typeof f === 'function') { e.preventDefault(); f(t.dataset.v, t, e); }
});
document.addEventListener('change', e => {
  const t = e.target; if (t.dataset.te && TE) { teSync(); TE.items[+t.dataset.j][t.dataset.te] = +t.value; }
});
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { if (RUN && RUN.st === 'run') { RUN.hidAt = Date.now(); saveLive(); } if (GY) saveGym(); }
  else if (NATIVE) { if (GY) wake(); if (RUN) { RUN.hidAt = 0; nativePull(); } }
  else { if (RUN || GY) wake(); if (RUN && RUN.hidAt) { const s = (Date.now() - RUN.hidAt) / 1000; RUN.hidAt = 0; if (s > 20 && RUN.gps) toast(`Écran verrouillé ${Math.round(s / 60) || 1} min : le GPS était coupé. Garde l'écran allumé.`, 5000); } }
});

/* ---------- démarrage ---------- */
// ajoute les nouvelles séances types sans toucher à celles de l'utilisateur
function mergeTpls() {
  const old = { 'Séance A': 'A', 'Séance B': 'B' }; let ch = false;
  for (const t of S.tpls) { if (old[t.n] === t.id) { const d = DEFAULT_TPLS.find(x => x.id === t.id); t.n = d.n; t.d = d.d; ch = true; } }
  for (const d of DEFAULT_TPLS) if (!S.tpls.some(t => t.id === d.id)) { S.tpls.push(clone(d)); ch = true; }
  const ord = id => { const i = DEFAULT_TPLS.findIndex(d => d.id === id); return i < 0 ? 999 : i; };
  S.tpls.sort((a, b) => ord(a.id) - ord(b.id));
  if (ch) save();
}
(async function boot() {
  if (NATIVE) {
    RC.addListener('loc', d => { if (POSCB) POSCB(d.p); else nativeFix(d.i, d.p); });
    RC.addListener('err', () => sheet(`<h2>Localisation refusée</h2><p class="mut">Pour tracer ta course, autorise la position : Réglages, Coach, Position, « Lorsque l'app est active ».</p><div class="acts"><button class="btn acc wide" data-a="openSettings">Ouvrir les Réglages</button><button class="btn soft wide" data-a="close">Plus tard</button></div>`));
    ACT.openSettings = () => { closeSheet(); RC.openSettings().catch(() => { }); };
  }
  await DB.open();
  try { const st = await DB.get('kv', 'state'); if (st && st.cfg) { S = { ...DEF(), ...st }; S.cfg = { ...DEF().cfg, ...st.cfg }; S.av = { ...DEF().av, ...st.av, eq: { ...DEFAULT_EQ, ...(st.av || {}).eq } }; S.seen = st.seen || { items: {}, tro: {} }; mergeTpls(); } else save(); } catch (e) { }
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
  render();
  const lr = await DB.get('kv', 'liveRun').catch(() => null), lg = await DB.get('kv', 'liveGym').catch(() => null);
  if (lr && lr.t0) sheet(`<h2>Course en cours</h2><p class="mut">Une ${lr.kind === 'ellip' ? 'séance d\'elliptique' : 'course'} a été interrompue (${lr.gps ? kmF(lr.dist) + ' km, ' : ''}${mmss(lr.act)}).</p><div class="acts"><button class="btn acc wide" data-a="liveRunResume">Reprendre</button><button class="btn soft wide" data-a="liveRunSave">Enregistrer telle quelle</button><button class="btn soft wide" data-a="runDiscard" style="color:#e2362f">Supprimer</button></div>`);
  else if (lg && lg.t0) sheet(`<h2>Séance en cours</h2><p class="mut">${esc(lg.n)} a été interrompue.</p><div class="acts"><button class="btn acc wide" data-a="liveGymResume">Reprendre</button><button class="btn soft wide" data-a="gDiscard">Abandonner</button></div>`);
  ACT.liveRunResume = () => { RUN = lr; RUN.st = 'pause'; RUN.actAt = 0; RUN.lastP = null; RUN.seg++; closeSheet(); openRunScreen(); if (RUN.gps) startWatch(); };
  ACT.liveRunSave = () => { RUN = lr; RUN.st = 'pause'; runSave(); };
  ACT.liveGymResume = () => { GY = lg; closeSheet(); openFull('<div id="gy" style="display:flex;flex-direction:column;min-height:100%"></div>'); wake(); gDraw(); clearInterval(GT); GT = setInterval(gTick, 250); };
  if (!+S.cfg.kg0 && !(lr && lr.t0) && !(lg && lg.t0)) welcome();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
