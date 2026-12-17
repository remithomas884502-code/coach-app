'use strict';
/* =========================================================
   Moteur de jeu : XP, niveaux, trophées, titres, défis
   Tout est recalculé à partir de l'historique, dans l'ordre.
   ========================================================= */
const lvlXP = l => Math.round(80 * (l - 1) ** 1.5);
const lvlOf = x => { let l = 1; while (x >= lvlXP(l + 1)) l++; return l; };
const xpIn = x => { const l = lvlOf(x); return { l, a: x - lvlXP(l), b: lvlXP(l + 1) - lvlXP(l) }; };
const TIERX = { b: 20, a: 40, o: 80 };
const TIER = { b: 'Bronze', a: 'Argent', o: 'Or' };
const TCAT = { course: 'Course', muscu: 'Muscu', regul: 'Régularité', poids: 'Poids', defis: 'Défis', niveau: 'Niveaux' };

const isRun = a => a.t === 'run';
const km = a => (a.dist || 0) / 1000;
const paceOf = a => (a.dist >= 500 && a.mov) ? (a.mov / 60) / km(a) : 0;
const T = (id, cat, n, d, t, f) => ({ id, cat, n, d, t, f, x: TIERX[t] });
const TROPHIES = [
  // course
  T('run1', 'course', 'Premiers pas', 'Valider ta première course', 'b', c => c.runs >= 1),
  T('gps1', 'course', 'Traceur', 'Enregistrer une course avec le GPS', 'b', (c, e) => e.a && isRun(e.a) && e.a.gps),
  T('run3k', 'course', 'Cap des 3 km', 'Courir 3 km en une sortie', 'b', (c, e) => e.a && isRun(e.a) && km(e.a) >= 3),
  T('run5k', 'course', 'Cap des 5 km', 'Courir 5 km en une sortie', 'a', (c, e) => e.a && isRun(e.a) && km(e.a) >= 5),
  T('run8k', 'course', 'Cap des 8 km', 'Courir 8 km en une sortie', 'a', (c, e) => e.a && isRun(e.a) && km(e.a) >= 8),
  T('run10k', 'course', 'Dix bornes', 'Courir 10 km en une sortie', 'o', (c, e) => e.a && isRun(e.a) && km(e.a) >= 10),
  T('km10', 'course', '10 km au compteur', '10 km de course cumulés', 'b', c => c.km >= 10),
  T('km21', 'course', 'Un semi au compteur', '21,1 km de course cumulés', 'a', c => c.km >= 21.1),
  T('km42', 'course', 'Un marathon au compteur', '42,2 km de course cumulés', 'o', c => c.km >= 42.2),
  T('km100', 'course', 'Centurion', '100 km de course cumulés', 'o', c => c.km >= 100),
  T('km200', 'course', 'Grand voyageur', '200 km de course cumulés', 'o', c => c.km >= 200),
  T('t20', 'course', 'Endurant', 'Une course de 20 min ou plus', 'b', (c, e) => e.a && isRun(e.a) && e.a.mov >= 1200),
  T('t45', 'course', 'Longue haleine', 'Une course de 45 min ou plus', 'a', (c, e) => e.a && isRun(e.a) && e.a.mov >= 2700),
  T('t60', 'course', 'Une heure pile', 'Une course d\'une heure ou plus', 'o', (c, e) => e.a && isRun(e.a) && e.a.mov >= 3600),
  T('pace9', 'course', 'Ça accélère', 'Une course sous 9:00 /km de moyenne', 'b', (c, e) => e.a && paceOf(e.a) > 0 && paceOf(e.a) < 9),
  T('pace8', 'course', 'Rythme de croisière', 'Une course sous 8:00 /km', 'a', (c, e) => e.a && paceOf(e.a) > 0 && paceOf(e.a) < 8),
  T('pace7', 'course', 'Fusée', 'Une course sous 7:00 /km', 'o', (c, e) => e.a && paceOf(e.a) > 0 && paceOf(e.a) < 7),
  T('pace6', 'course', 'Comète', 'Une course sous 6:00 /km', 'o', (c, e) => e.a && paceOf(e.a) > 0 && paceOf(e.a) < 6),
  T('dp50', 'course', 'Grimpeur', '50 m de dénivelé en une sortie', 'b', (c, e) => e.a && isRun(e.a) && (e.a.dp || 0) >= 50),
  T('dp150', 'course', 'Chamois', '150 m de dénivelé en une sortie', 'a', (c, e) => e.a && isRun(e.a) && (e.a.dp || 0) >= 150),
  T('dp500', 'course', 'Montagnard', '500 m de dénivelé cumulés', 'a', c => c.dp >= 500),
  T('dp1000', 'course', 'Sommet', '1 000 m de dénivelé cumulés', 'o', c => c.dp >= 1000),
  T('loop', 'course', 'Boucle bouclée', 'Finir une course GPS à moins de 150 m du départ', 'b', (c, e) => e.a && e.a.loop),
  T('neg', 'course', 'Finisseur', 'Courir la 2ᵉ moitié plus vite que la 1ʳᵉ (2 km mini)', 'a', (c, e) => e.a && e.a.neg),
  T('fastkm', 'course', 'Kilomètre éclair', 'Un kilomètre en moins de 7 min', 'a', (c, e) => e.a && (e.a.splits || []).some(s => s < 420)),
  T('explorer', 'course', 'Explorateur', 'Partir de 5 endroits différents', 'a', c => c.starts.length >= 5),
  T('runs10', 'course', 'Habitué du bitume', '10 courses validées', 'a', c => c.runs >= 10),
  T('runs36', 'course', 'Toutes les courses', '36 courses validées', 'o', c => c.runs >= 36),
  T('runs75', 'course', 'Accro', '75 courses validées', 'o', c => c.runs >= 75),
  T('cont', 'course', 'Sans s\'arrêter', 'Réussir la course continue du niveau 12', 'o', (c, e) => e.a && isRun(e.a) && e.a.lvl >= 11 && e.a.mov >= 1200),
  T('ellip5', 'course', 'Roue libre', '5 séances d\'elliptique', 'b', c => c.ellips >= 5),
  // muscu
  T('gym1', 'muscu', 'Premier soulevé', 'Valider ta première séance de muscu', 'b', c => c.gyms >= 1),
  T('gym10', 'muscu', 'Pilier de salle', '10 séances de muscu', 'a', c => c.gyms >= 10),
  T('gym25', 'muscu', 'Fer forgé', '25 séances de muscu', 'a', c => c.gyms >= 25),
  T('gym50', 'muscu', 'Acier trempé', '50 séances de muscu', 'o', c => c.gyms >= 50),
  T('pr1', 'muscu', 'Nouveau record', 'Battre ta charge sur un exercice', 'b', c => c.prs >= 1),
  T('pr10', 'muscu', 'Collectionneur', '10 records de charge', 'a', c => c.prs >= 10),
  T('pr25', 'muscu', 'Briseur de records', '25 records de charge', 'o', c => c.prs >= 25),
  T('v2', 'muscu', 'Deux tonnes', '2 000 kg soulevés en une séance', 'b', (c, e) => e.a && e.a.vol >= 2000),
  T('v5', 'muscu', 'Cinq tonnes', '5 000 kg en une séance', 'a', (c, e) => e.a && e.a.vol >= 5000),
  T('v8', 'muscu', 'Huit tonnes', '8 000 kg en une séance', 'o', (c, e) => e.a && e.a.vol >= 8000),
  T('tot50', 'muscu', 'Déménageur', '50 tonnes soulevées au total', 'a', c => c.vol >= 50000),
  T('tot150', 'muscu', 'Grue de chantier', '150 tonnes soulevées au total', 'o', c => c.vol >= 150000),
  T('kg40', 'muscu', 'Ça pèse', '40 kg sur un exercice', 'a', c => c.maxKg >= 40),
  T('kg60', 'muscu', 'Costaud', '60 kg sur un exercice', 'o', c => c.maxKg >= 60),
  T('extra', 'muscu', 'Encore un peu', 'Ajouter une série ou un exercice en séance', 'b', (c, e) => e.a && e.a.extra),
  T('extra10', 'muscu', 'Jamais rassasié', 'Ajouter du travail en plus 10 fois', 'a', c => c.extras >= 10),
  T('varied', 'muscu', 'Touche-à-tout', 'Pratiquer 15 exercices différents', 'a', c => c.exSet.size >= 15),
  T('custom', 'muscu', 'Architecte', 'Créer ta propre séance', 'b', c => c.customTpl),
  // régularité
  T('wk1', 'regul', 'Semaine parfaite', 'Toutes les séances prévues d\'une semaine', 'a', c => c.perfect >= 1),
  T('wk4', 'regul', 'Métronome', '4 semaines parfaites', 'o', c => c.perfect >= 4),
  T('wk8', 'regul', 'Horloge suisse', '8 semaines parfaites', 'o', c => c.perfect >= 8),
  T('streak2', 'regul', 'Lancé', '2 semaines de suite avec 3 séances ou plus', 'b', c => c.streak >= 2),
  T('streak4', 'regul', 'Sur les rails', '4 semaines de suite', 'a', c => c.streak >= 4),
  T('streak8', 'regul', 'Inarrêtable', '8 semaines de suite', 'o', c => c.streak >= 8),
  T('streak12', 'regul', 'Mode de vie', '12 semaines de suite', 'o', c => c.streak >= 12),
  T('double', 'regul', 'Double ration', '2 séances le même jour', 'b', c => c.double),
  T('weekend', 'regul', 'Guerrier du week-end', 'S\'entraîner samedi et dimanche', 'b', c => c.weekend),
  T('early', 'regul', 'Lève-tôt', 'Commencer une séance avant 7 h', 'a', (c, e) => e.a && new Date(e.a.at).getHours() < 7),
  T('night', 'regul', 'Oiseau de nuit', 'Commencer une séance après 21 h', 'a', (c, e) => e.a && new Date(e.a.at).getHours() >= 21),
  T('days30', 'regul', '30 jours actifs', 'S\'entraîner 30 jours différents', 'a', c => c.days.size >= 30),
  T('days100', 'regul', '100 jours actifs', 'S\'entraîner 100 jours différents', 'o', c => c.days.size >= 100),
  T('half', 'regul', 'Mi-parcours', '36 séances du programme faites', 'a', c => c.planDone >= 36),
  T('full', 'regul', 'Programme terminé', 'Les 72 séances du programme', 'o', c => c.planDone >= 72),
  // poids
  T('w1', 'poids', 'Première pesée', 'Noter ton poids', 'b', c => c.weighs >= 1),
  T('w8', 'poids', 'Suivi sérieux', '8 pesées', 'a', c => c.weighs >= 8),
  T('kg2', 'poids', '−2 kg', '2 kg perdus depuis le départ', 'b', c => c.lost >= 2),
  T('kg5', 'poids', '−5 kg', '5 kg perdus', 'a', c => c.lost >= 5),
  T('kg10', 'poids', '−10 kg', '10 kg perdus', 'o', c => c.lost >= 10),
  T('kg15', 'poids', '−15 kg', '15 kg perdus', 'o', c => c.lost >= 15),
  T('bmi30', 'poids', 'Cap franchi', 'Passer sous un IMC de 30', 'a', c => c.bmi > 0 && c.bmi < 30),
  // défis
  T('ch1', 'defis', 'Premier défi', 'Réussir un défi de la semaine', 'b', c => c.chal >= 1),
  T('ch10', 'defis', 'Chasseur de défis', '10 défis réussis', 'a', c => c.chal >= 10),
  T('ch30', 'defis', 'Maître des défis', '30 défis réussis', 'o', c => c.chal >= 30),
  T('chall3', 'defis', 'Grand chelem', 'Les 3 défis d\'une même semaine', 'a', c => c.chalSweep >= 1),
  // niveaux
  T('lv5', 'niveau', 'Niveau 5', 'Atteindre le niveau 5', 'b', c => c.lv >= 5),
  T('lv10', 'niveau', 'Niveau 10', 'Atteindre le niveau 10', 'a', c => c.lv >= 10),
  T('lv20', 'niveau', 'Niveau 20', 'Atteindre le niveau 20', 'o', c => c.lv >= 20),
  T('lv30', 'niveau', 'Niveau 30', 'Atteindre le niveau 30', 'o', c => c.lv >= 30)
];
const TROPHY = Object.fromEntries(TROPHIES.map(t => [t.id, t]));

const TITLES = [
  { id: 'ti0', n: 'Débutant motivé', u: null },
  { id: 'ti1', n: 'Coureur du dimanche', u: { t: 'run1' } },
  { id: 'ti2', n: 'Petit costaud', u: { t: 'gym1' } },
  { id: 'ti3', n: 'Lève-tôt', u: { t: 'early' } },
  { id: 'ti4', n: 'Oiseau de nuit', u: { t: 'night' } },
  { id: 'ti5', n: 'Grimpeur', u: { t: 'dp150' } },
  { id: 'ti6', n: 'Métronome', u: { t: 'wk4' } },
  { id: 'ti7', n: 'Explorateur', u: { t: 'explorer' } },
  { id: 'ti8', n: 'Fusée', u: { t: 'pace7' } },
  { id: 'ti9', n: 'Machine à kilomètres', u: { t: 'km100' } },
  { id: 'ti10', n: 'Briseur de records', u: { t: 'pr25' } },
  { id: 'ti11', n: 'Inarrêtable', u: { t: 'streak8' } },
  { id: 'ti12', n: 'Poids plume', u: { t: 'kg10' } },
  { id: 'ti13', n: 'Marathonien', u: { t: 'km42' } },
  { id: 'ti14', n: 'Légende', u: { t: 'full' } },
  { id: 'ti15', n: 'Le Boss', u: { lv: 30 } }
];

const unlockTxt = u => !u ? 'Disponible' : u.lv ? 'Niveau ' + u.lv : 'Trophée « ' + (TROPHY[u.t]?.n || u.t) + ' »';

/* ---------- semaines (lundi) ---------- */
const pad2 = n => String(n).padStart(2, '0');
const isoD = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const parseD = t => { const [y, m, d] = t.split('-').map(Number); return new Date(y, m - 1, d); };
const mondayOf = t => { const d = parseD(t); const w = (d.getDay() + 6) % 7; return isoD(new Date(d.getFullYear(), d.getMonth(), d.getDate() - w)); };
function hashStr(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function weekChallenges(wk, progIdx) {
  const w = Math.max(0, Math.min(11, progIdx)); let h = hashStr(wk); const pool = CHAL_POOL.slice(); const out = [];
  while (out.length < 3) { const j = h % pool.length; h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0; const c = pool.splice(j, 1)[0]; out.push({ id: c.id, ...c.f(w) }); }
  return out;
}

/* ---------- moteur ----------
   S : {acts, weights, cfg, tpls}, P : {planned(dateISO)->{t}|null, progWeek(dateISO)->n} */
function runGame(S, P) {
  const kg0 = +S.cfg.kg0 || 90, h = (+S.cfg.h || 175) / 100;
  const ev = [];
  for (const a of S.acts) ev.push({ k: a.id, at: a.at, d: a.date, a });
  for (const w of S.weights) ev.push({ k: 'w' + w.d, at: parseD(w.d).getTime() + 12 * 36e5, d: w.d, w });
  ev.sort((x, y) => x.at - y.at);
  const c = { xp: 0, lv: 1, runs: 0, gyms: 0, ellips: 0, km: 0, dp: 0, vol: 0, prs: 0, maxKg: 0, best: {}, extras: 0, exSet: new Set(), starts: [], days: new Set(), byDay: {}, weekN: {}, perfectW: {}, perfect: 0, streak: 0, double: false, weekend: false, planDone: 0, planDays: new Set(), weighs: 0, lost: 0, bmi: 0, chal: 0, chalSweep: 0, customTpl: (S.tpls || []).some(t => t.custom), maxDist: 0, bestPace: 0, maxDp: 0, bestSplit: 0 };
  const un = {}, items = {}, titles = {}, weeks = {}, by = {};
  const unlockItems = e => {
    for (const it of ITEMS) if (!items[it.id] && (!it.u || (it.u.lv && c.lv >= it.u.lv) || (it.u.t && un[it.u.t]))) { items[it.id] = { d: e ? e.d : null }; if (e && it.u) e.items.push(it); }
    for (const t of TITLES) if (!titles[t.id] && (!t.u || (t.u.lv && c.lv >= t.u.lv) || (t.u.t && un[t.u.t]))) { titles[t.id] = { d: e ? e.d : null }; if (e && t.u) e.titles.push(t); }
  };
  unlockItems(null);
  const W = wk => weeks[wk] || (weeks[wk] = { wk, ch: weekChallenges(wk, P.progWeek(wk)), p: { km: 0, runs: 0, gyms: 0, vol: 0, dp: 0, long: 0, all: 0, early: 0, weigh: 0, extra: 0, min: 0 }, done: {} });
  for (const e of ev) {
    const x0 = c.xp, l0 = c.lv; let xp = 0; e.rec = []; e.tro = []; e.items = []; e.titles = []; e.ch = [];
    const wk = W(mondayOf(e.d)), p = wk.p;
    if (e.a) {
      const a = e.a;
      if (a.t === 'run') {
        const k = km(a), pc = paceOf(a);
        if (c.runs > 0) {
          if (k > 0.2 && k > c.maxDist) e.rec.push('Ta plus longue course');
          if (pc && k >= 1 && (!c.bestPace || pc < c.bestPace)) e.rec.push('Ta meilleure allure');
          if (a.dp && a.dp > c.maxDp) e.rec.push('Ton plus gros dénivelé');
          const bs = Math.min(...(a.splits || [Infinity])); if (isFinite(bs) && (!c.bestSplit || bs < c.bestSplit)) e.rec.push('Ton kilomètre le plus rapide');
        }
        c.runs++; c.km += k; c.dp += a.dp || 0; c.maxDist = Math.max(c.maxDist, k); c.maxDp = Math.max(c.maxDp, a.dp || 0);
        if (pc && k >= 1 && (!c.bestPace || pc < c.bestPace)) c.bestPace = pc;
        for (const s of a.splits || []) if (!c.bestSplit || s < c.bestSplit) c.bestSplit = s;
        if (a.startLL && !c.starts.some(s => distM(s, a.startLL) < 1000)) c.starts.push(a.startLL);
        e.prev = c.lastRun; c.lastRun = { k, pc, dp: a.dp || 0 };
        xp = 20 + (k ? Math.round(k * 12) : Math.round((a.mov || a.dur || 1800) / 60 * .6)) + Math.round((a.dp || 0) / 5) + (a.gps ? 10 : 0);
        p.km += k; p.runs++; p.dp += a.dp || 0; if ((a.mov || a.dur) >= 1800) p.long++;
      } else if (a.t === 'ellip') {
        c.ellips++; xp = 15 + Math.round((a.dur || 0) / 60 * .6);
      } else if (a.t === 'gym') {
        const mx = {};
        for (const l of a.logs || []) { c.exSet.add(l.ex); for (const s of l.sets || []) if (s.kg > 0) mx[l.ex] = Math.max(mx[l.ex] || 0, s.kg); }
        for (const k in mx) { if (c.best[k] != null && mx[k] > c.best[k]) { c.prs++; e.rec.push('Record ' + (EX[k]?.n || k) + ' : ' + String(mx[k]).replace('.', ',') + ' kg'); } c.best[k] = Math.max(c.best[k] || 0, mx[k]); c.maxKg = Math.max(c.maxKg, mx[k]); }
        c.gyms++; c.vol += a.vol || 0; if (a.extra) { c.extras++; p.extra++; }
        xp = 30 + Math.min(40, Math.round((a.vol || 0) / 300)) + e.rec.length * 5 + (a.extra ? 10 : 0);
        p.gyms++; p.vol += a.vol || 0;
      }
      p.all++; p.min += Math.round((a.dur || 0) / 60); if (new Date(a.at).getHours() < 8) p.early++;
      const dn = c.byDay[a.date] = (c.byDay[a.date] || 0) + 1; if (dn >= 2) c.double = true;
      c.days.add(a.date);
      const dd = parseD(a.date), wd = dd.getDay();
      if (wd === 0 && c.days.has(isoD(new Date(dd.getFullYear(), dd.getMonth(), dd.getDate() - 1)))) c.weekend = true;
      if (wd === 6 && c.days.has(isoD(new Date(dd.getFullYear(), dd.getMonth(), dd.getDate() + 1)))) c.weekend = true;
      // programme
      const pl = P.planned(a.date);
      if (pl && !c.planDays.has(a.date) && (pl.t === a.t || (pl.t === 'run' && a.t === 'ellip'))) { c.planDays.add(a.date); c.planDone++; }
      // semaine parfaite
      const mon = parseD(wk.wk); let need = 0, ok = 0;
      for (let j = 0; j < 7; j++) { const di = isoD(new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + j)); const q = P.planned(di); if (q) { need++; if (c.planDays.has(di)) ok++; } }
      if (need >= 3 && ok === need && !c.perfectW[wk.wk]) { c.perfectW[wk.wk] = 1; c.perfect++; }
      // série de semaines
      c.weekN[wk.wk] = (c.weekN[wk.wk] || 0) + 1;
      if (c.weekN[wk.wk] >= 3) { let n = 0, m = parseD(wk.wk); while ((c.weekN[isoD(m)] || 0) >= 3) { n++; m = new Date(m.getFullYear(), m.getMonth(), m.getDate() - 7); } c.streak = Math.max(c.streak, n); }
    } else {
      c.weighs++; c.lost = Math.max(c.lost, kg0 - e.w.kg); c.bmi = e.w.kg / (h * h); xp = 5; p.weigh++;
      c.lastKg = e.w.kg;
    }
    c.xp += xp; e.base = xp;
    // défis
    const vals = { km: p.km, runs: p.runs, gyms: p.gyms, vol: p.vol, dp: p.dp, long: p.long, all: p.all, early: p.early, weigh: p.weigh, extra: p.extra, min: p.min };
    for (const ch of wk.ch) if (!wk.done[ch.id] && vals[ch.id] >= ch.goal) { wk.done[ch.id] = e.d; c.chal++; c.xp += ch.x; e.ch.push(ch); if (Object.keys(wk.done).length === 3) c.chalSweep++; }
    // trophées (en boucle, car un trophée peut faire monter de niveau)
    let again = true;
    while (again) {
      again = false; c.lv = lvlOf(c.xp);
      for (const t of TROPHIES) if (!un[t.id] && t.f(c, e)) { un[t.id] = { d: e.d, k: e.k }; e.tro.push(t); c.xp += t.x; again = true; }
    }
    c.lv = lvlOf(c.xp);
    unlockItems(e);
    e.x0 = x0; e.x1 = c.xp; e.l0 = l0; e.l1 = c.lv; by[e.k] = e;
  }
  // trophées d'état (sans activité)
  for (const t of TROPHIES) if (!un[t.id] && t.id === 'custom' && c.customTpl) { un[t.id] = { d: isoD(new Date()), k: null }; c.xp += t.x; }
  c.lv = lvlOf(c.xp); unlockItems(null);
  return { c, ev, un, by, items, titles, weeks, xp: c.xp, lv: c.lv };
}

/* distance en mètres entre [lat,lng] */
function distM(a, b) {
  const R = 6371000, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r;
  const x = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
