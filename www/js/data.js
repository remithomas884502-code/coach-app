'use strict';
/* =========================================================
   Données : exercices (avec poses animées), programme, défis
   ========================================================= */

/* ---- décors des figures d'exercices (viewBox 0 0 200 160) ---- */
const FLOOR = '<line x1="0" y1="150" x2="200" y2="150" class="fl"/>';
const MAT = '<rect x="18" y="146" width="168" height="5" rx="2" class="mt"/>';
const FLAT = (a = 50, b = 150) => `<rect x="${a}" y="125" width="${b - a}" height="6" rx="3" class="eqp"/><rect x="${a + 8}" y="131" width="5" height="19" class="eqs"/><rect x="${b - 13}" y="131" width="5" height="19" class="eqs"/>`;
const RACK = '<rect x="150" y="62" width="4" height="88" class="eqs"/><rect x="144" y="80" width="12" height="4" class="eqs"/>';
const RACK2 = '<rect x="60" y="40" width="4" height="110" class="eqs"/><rect x="60" y="58" width="14" height="4" class="eqs"/>';
const UPR = '<rect x="82" y="125" width="45" height="6" rx="3" class="eqp"/><line x1="86" y1="124" x2="86" y2="56" class="bk"/><rect x="100" y="131" width="5" height="19" class="eqs"/>';
const INC = '<rect x="86" y="122" width="42" height="6" rx="3" class="eqp"/><line x1="89" y1="121" x2="57" y2="63" class="bk"/><rect x="102" y="128" width="5" height="22" class="eqs"/>';
const LEX = '<rect x="50" y="118" width="70" height="6" rx="3" class="eqp"/><rect x="60" y="124" width="5" height="26" class="eqs"/><rect x="113" y="124" width="5" height="26" class="eqs"/>';
const ELL = '<rect x="40" y="140" width="120" height="7" rx="3" class="eqs"/><line x1="150" y1="140" x2="140" y2="60" class="bk"/><rect x="132" y="52" width="16" height="10" rx="3" class="eqp"/>';

const STAND = { h: [100, 43], s: [100, 60], p: [100, 100], k: [101, 125], f: [100, 150] };
const FRONT = { h: [100, 43], s: [100, 60], p: [100, 100], k: [94, 125], f: [92, 150], k2: [106, 125], f2: [108, 150] };

/* cat : jambes | poussee | tirage | bras | gainage | cardio
   load : db (haltère), bar (barre), roll (rouleau), hip (barre sur hanches), none
   inc : palier de progression conseillé (kg) */
const EX = {
  squat: { n: 'Squat goblet', cat: 'jambes', eq: '1 haltère tenu contre la poitrine', c: 'Cuisses, fessiers', reps: [10, 12], start: 14, inc: 2, load: 'db', pr: FLOOR,
    A: { ...STAND, e: [104, 77], w: [110, 64] }, B: { h: [104, 67], s: [100, 84], e: [104, 101], w: [110, 88], p: [88, 122], k: [112, 128], f: [100, 150] },
    cues: ['Pieds largeur d\'épaules, pointes légèrement ouvertes', 'Descends comme pour t\'asseoir, dos droit', 'Talons au sol, genoux dans l\'axe des pieds', 'Remonte en soufflant'] },
  bench: { n: 'Développé couché', cat: 'poussee', eq: 'Banc plat et barre sur les supports', c: 'Pectoraux, triceps', reps: [8, 12], start: 30, inc: 2.5, load: 'bar', pr: FLOOR + FLAT() + RACK,
    A: { h: [150, 114], s: [135, 119], e: [135, 101], w: [135, 83], p: [95, 119], k: [75, 128], f: [72, 150] }, B: { h: [150, 114], s: [135, 119], e: [124, 130], w: [133, 112], p: [95, 119], k: [75, 128], f: [72, 150] },
    cues: ['Yeux sous la barre, pieds bien à plat', 'Mains un peu plus larges que les épaules', 'Descends doucement jusqu\'au bas des pectoraux', 'Seul : pas de colliers de serrage sur la barre'] },
  bridge: { n: 'Pont fessier', cat: 'jambes', eq: 'Tapis et 1 haltère posé sur les hanches', c: 'Fessiers, ischio-jambiers', reps: [12, 15], start: 16, inc: 2, load: 'db', pr: MAT,
    A: { h: [160, 138], s: [145, 142], e: [128, 136], w: [108, 136], p: [102, 142], k: [82, 124], f: [68, 146] }, B: { h: [160, 138], s: [145, 140], e: [127, 128], w: [106, 120], p: [104, 122], k: [80, 118], f: [68, 146] },
    cues: ['Allongé sur le dos, pieds proches des fesses', 'Pousse dans les talons pour monter le bassin', 'Serre les fesses 1 seconde en haut', 'Ne creuse pas le bas du dos'] },
  ohp: { n: 'Développé épaules assis', cat: 'poussee', eq: 'Banc bleu redressé et 2 haltères', c: 'Épaules, triceps', reps: [10, 12], start: 8, inc: 1, load: 'db', pr: FLOOR + UPR,
    A: { h: [93, 63], s: [93, 80], e: [108, 90], w: [108, 72], p: [93, 120], k: [118, 120], f: [119, 148] }, B: { h: [93, 63], s: [93, 80], e: [100, 63], w: [101, 45], p: [93, 120], k: [118, 120], f: [119, 148] },
    cues: ['Dos collé au dossier, ventre serré', 'Haltères à hauteur des oreilles au départ', 'Pousse vers le haut sans cogner les haltères', 'Redescends lentement'] },
  legext: { n: 'Leg extension', cat: 'jambes', eq: 'Module avant du banc bleu', c: 'Quadriceps', reps: [12, 15], start: 5, inc: 1.25, load: 'roll', pr: FLOOR + LEX,
    A: { h: [86, 57], s: [86, 74], e: [92, 96], w: [100, 116], p: [90, 114], k: [115, 114], f: [117, 139] }, B: { h: [86, 57], s: [86, 74], e: [92, 96], w: [100, 116], p: [90, 114], k: [115, 114], f: [140, 112] },
    cues: ['Bien assis, mains sur les côtés du banc', 'Tends les jambes sans élan', 'Marque 1 seconde jambes tendues', 'Redescends en 2 à 3 secondes'] },
  plank: { n: 'Planche', cat: 'gainage', eq: 'Tapis', c: 'Abdominaux, gainage', timed: true, load: 'none', pr: MAT, per: 4000,
    A: { h: [152, 124], s: [136, 129], e: [136, 146], w: [154, 146], p: [92, 133], k: [63, 139], f: [34, 145] }, B: { h: [152, 122], s: [136, 128], e: [136, 146], w: [154, 146], p: [92, 130], k: [63, 138], f: [34, 145] },
    cues: ['Coudes sous les épaules', 'Corps bien droit de la tête aux pieds', 'Ventre et fesses serrés, respire calmement', 'Trop dur : pose les genoux au sol'] },
  rdl: { n: 'Soulevé de terre jambes tendues', cat: 'tirage', eq: '2 haltères', c: 'Ischio-jambiers, fessiers, bas du dos', reps: [10, 12], start: 12, inc: 2, load: 'db', pr: FLOOR,
    A: { ...STAND, e: [101, 78], w: [102, 96] }, B: { h: [138, 86], s: [122, 92], e: [122, 110], w: [121, 128], p: [85, 108], k: [104, 126], f: [100, 150] },
    cues: ['Genoux légèrement fléchis, qui ne bougent plus', 'Pousse les fesses vers l\'arrière, dos plat', 'Les haltères glissent le long des cuisses', 'Remonte en serrant les fesses'] },
  row: { n: 'Rowing un bras', cat: 'tirage', eq: 'Banc plat et 1 haltère', c: 'Dos, biceps', reps: [10, 12], start: 14, inc: 2, uni: true, load: 'db', pr: FLOOR + FLAT(90, 156),
    A: { h: [138, 98], s: [122, 102], e: [122, 120], w: [122, 138], e2: [126, 113], w2: [130, 124], p: [80, 100], k: [78, 125], f: [76, 150], k2: [104, 121], f2: [84, 121] },
    B: { h: [138, 98], s: [122, 102], e: [106, 92], w: [110, 110], e2: [126, 113], w2: [130, 124], p: [80, 100], k: [78, 125], f: [76, 150], k2: [104, 121], f2: [84, 121] },
    cues: ['Un genou et une main sur le banc, dos plat', 'Tire le coude vers la hanche', 'Serre l\'omoplate en haut', 'Toutes les répétitions d\'un côté, puis change'] },
  lunge: { n: 'Fentes arrière', cat: 'jambes', eq: '2 haltères, ou sans poids au début', c: 'Cuisses, fessiers', reps: [8, 10], start: 6, inc: 1, uni: true, load: 'db', pr: FLOOR,
    A: { ...STAND, e: [101, 78], w: [102, 96] }, B: { h: [98, 61], s: [98, 78], e: [99, 96], w: [100, 114], p: [98, 118], k: [118, 122], f: [118, 148], k2: [90, 143], f2: [68, 146] },
    cues: ['Fais un grand pas en arrière', 'Descends le genou arrière près du sol', 'Buste droit, poids sur la jambe avant', 'Pousse dans le talon avant pour revenir'] },
  incline: { n: 'Développé incliné', cat: 'poussee', eq: 'Banc bleu incliné et 2 haltères', c: 'Haut des pectoraux, épaules', reps: [10, 12], start: 10, inc: 2, load: 'db', pr: FLOOR + INC,
    A: { h: [58, 68], s: [68, 82], e: [72, 102], w: [86, 92], p: [94, 117], k: [120, 116], f: [124, 146] }, B: { h: [58, 68], s: [68, 82], e: [84, 66], w: [98, 52], p: [94, 117], k: [120, 116], f: [124, 146] },
    cues: ['Dossier incliné à environ 30 à 45°', 'Haltères au niveau de la poitrine au départ', 'Pousse vers le haut en rapprochant les haltères', 'Descends lentement'] },
  legcurl: { n: 'Leg curl', cat: 'jambes', eq: 'Module avant du banc bleu, allongé sur le ventre', c: 'Ischio-jambiers', reps: [12, 15], start: 5, inc: 1.25, load: 'roll', pr: FLOOR + FLAT(),
    A: { h: [158, 112], s: [142, 118], e: [152, 134], w: [150, 127], p: [100, 120], k: [70, 120], f: [45, 121] }, B: { h: [158, 112], s: [142, 118], e: [152, 134], w: [150, 127], p: [100, 120], k: [70, 120], f: [62, 96] },
    cues: ['Allongé sur le ventre, rouleau au-dessus des talons', 'Ramène les talons vers les fesses', 'Hanches collées au banc', 'Redescends lentement'] },
  crunch: { n: 'Crunch', cat: 'gainage', eq: 'Banc à abdos rouge peu incliné, ou tapis', c: 'Abdominaux', reps: [12, 15], start: 0, inc: 0, load: 'none', pr: MAT,
    A: { h: [160, 140], s: [144, 142], e: [150, 130], w: [160, 134], p: [100, 144], k: [78, 122], f: [64, 146] }, B: { h: [142, 112], s: [130, 124], e: [138, 112], w: [146, 108], p: [100, 144], k: [78, 122], f: [64, 146] },
    cues: ['Mains aux tempes, sans tirer sur la nuque', 'Enroule le haut du dos en soufflant', 'Le bas du dos reste en contact', 'Redescends sans te laisser tomber'] },
  barsquat: { n: 'Squat à la barre', cat: 'jambes', eq: 'Barre sur les supports, posée sur le haut du dos', c: 'Cuisses, fessiers', reps: [8, 10], start: 30, inc: 2.5, load: 'bar', pr: FLOOR + RACK2,
    A: { ...STAND, e: [90, 70], w: [97, 57] }, B: { h: [104, 67], s: [100, 84], e: [92, 92], w: [98, 80], p: [88, 122], k: [112, 128], f: [100, 150] },
    cues: ['Règle les supports à hauteur d\'épaules', 'Barre sur le haut du dos, pas sur la nuque', 'Descends au moins cuisses parallèles au sol', 'Seul : reste à une charge que tu maîtrises'] },
  rowbar: { n: 'Rowing barre penché', cat: 'tirage', eq: 'Barre', c: 'Dos, biceps', reps: [8, 12], start: 25, inc: 2.5, load: 'bar', pr: FLOOR,
    A: { h: [138, 86], s: [122, 92], e: [122, 110], w: [121, 128], p: [85, 108], k: [104, 126], f: [100, 150] }, B: { h: [138, 86], s: [122, 92], e: [104, 100], w: [110, 116], p: [85, 108], k: [104, 126], f: [100, 150] },
    cues: ['Buste penché, dos plat, genoux fléchis', 'Tire la barre vers le nombril', 'Serre les omoplates en haut', 'Redescends en contrôlant'] },
  hipthrust: { n: 'Hip thrust sur banc', cat: 'jambes', eq: 'Banc plat et barre ou haltère sur les hanches', c: 'Fessiers', reps: [10, 12], start: 20, inc: 2.5, load: 'hip', pr: FLOOR + FLAT(110, 172),
    A: { h: [136, 114], s: [122, 122], e: [112, 134], w: [100, 140], p: [96, 142], k: [70, 128], f: [66, 150] }, B: { h: [136, 114], s: [122, 122], e: [108, 122], w: [96, 120], p: [92, 120], k: [64, 122], f: [64, 150] },
    cues: ['Haut du dos appuyé sur le bord du banc', 'Pieds à plat, largeur de hanches', 'Monte jusqu\'à ce que le buste soit à plat', 'Menton rentré, serre fort les fesses'] },
  curl: { n: 'Curl biceps', cat: 'bras', eq: '2 haltères', c: 'Biceps', reps: [10, 12], start: 8, inc: 1, load: 'db', pr: FLOOR,
    A: { ...STAND, e: [101, 78], w: [103, 96] }, B: { ...STAND, e: [101, 78], w: [112, 64] },
    cues: ['Coudes collés au corps', 'Monte les haltères sans balancer le buste', 'Serre les biceps en haut', 'Redescends lentement'] },
  triceps: { n: 'Extension triceps', cat: 'bras', eq: 'Banc bleu redressé et 1 haltère au-dessus de la tête', c: 'Triceps', reps: [10, 12], start: 8, inc: 1, load: 'db', pr: FLOOR + UPR,
    A: { h: [93, 63], s: [93, 80], e: [100, 48], w: [101, 30], p: [93, 120], k: [118, 120], f: [119, 148] }, B: { h: [93, 63], s: [93, 80], e: [100, 48], w: [86, 62], p: [93, 120], k: [118, 120], f: [119, 148] },
    cues: ['Haltère tenu à deux mains au-dessus de la tête', 'Coudes pointés vers le plafond', 'Descends l\'haltère derrière la tête', 'Tends les bras sans bouger les coudes'] },
  lateral: { n: 'Élévations latérales', cat: 'poussee', eq: '2 haltères légers', c: 'Épaules', reps: [12, 15], start: 4, inc: 1, load: 'db', both: true, pr: FLOOR,
    A: { ...FRONT, e: [92, 78], w: [90, 96], e2: [108, 78], w2: [110, 96] }, B: { ...FRONT, e: [84, 62], w: [68, 61], e2: [116, 62], w2: [132, 61] },
    cues: ['Bras presque tendus, coudes légèrement fléchis', 'Monte les bras sur les côtés jusqu\'aux épaules', 'Pas plus haut que les épaules', 'Redescends lentement'] },
  calf: { n: 'Mollets debout', cat: 'jambes', eq: '2 haltères', c: 'Mollets', reps: [15, 20], start: 12, inc: 2, load: 'db', pr: FLOOR, per: 2000,
    A: { ...STAND, e: [101, 78], w: [102, 96] }, B: { h: [100, 37], s: [100, 54], p: [100, 94], k: [101, 119], f: [100, 150], e: [101, 72], w: [102, 90] },
    cues: ['Debout, pieds largeur de hanches', 'Monte le plus haut possible sur la pointe des pieds', 'Tiens 1 seconde en haut', 'Redescends talons au sol'] },
  pushup: { n: 'Pompes', cat: 'poussee', eq: 'Au sol, sur les genoux pour commencer', c: 'Pectoraux, triceps, gainage', reps: [6, 12], start: 0, inc: 0, load: 'none', pr: MAT,
    A: { h: [154, 108], s: [138, 116], e: [138, 132], w: [138, 147], p: [92, 126], k: [62, 136], f: [34, 145] }, B: { h: [154, 128], s: [138, 134], e: [124, 128], w: [138, 147], p: [92, 136], k: [62, 140], f: [34, 145] },
    cues: ['Mains un peu plus larges que les épaules', 'Corps gainé, bien droit', 'Descends la poitrine près du sol', 'Trop dur : genoux au sol'] },
  sideplank: { n: 'Gainage latéral', cat: 'gainage', eq: 'Tapis', c: 'Obliques', timed: true, uni: true, load: 'none', pr: MAT, per: 4000,
    A: { h: [150, 100], s: [140, 112], e: [140, 146], w: [158, 146], p: [92, 128], k: [64, 137], f: [38, 145] }, B: { h: [150, 98], s: [140, 110], e: [140, 146], w: [158, 146], p: [92, 124], k: [64, 135], f: [38, 145] },
    cues: ['Coude sous l\'épaule', 'Hanches hautes, corps aligné', 'Respire calmement', 'Change de côté à chaque série'] },
  legraise: { n: 'Relevés de jambes', cat: 'gainage', eq: 'Tapis, ou banc à abdos', c: 'Bas des abdominaux', reps: [10, 15], start: 0, inc: 0, load: 'none', pr: MAT,
    A: { h: [160, 140], s: [144, 142], e: [128, 146], w: [114, 146], p: [100, 144], k: [72, 143], f: [44, 143] }, B: { h: [160, 140], s: [144, 142], e: [128, 146], w: [114, 146], p: [100, 144], k: [98, 118], f: [96, 92] },
    cues: ['Allongé sur le dos, bras le long du corps', 'Monte les jambes tendues à la verticale', 'Le bas du dos reste plaqué', 'Redescends sans toucher le sol'] },
  superman: { n: 'Superman', cat: 'gainage', eq: 'Tapis', c: 'Bas du dos', reps: [10, 15], start: 0, inc: 0, load: 'none', pr: MAT,
    A: { h: [160, 140], s: [146, 142], e: [168, 142], w: [184, 141], p: [100, 144], k: [70, 144], f: [40, 144] }, B: { h: [160, 132], s: [146, 136], e: [168, 128], w: [184, 122], p: [100, 144], k: [70, 140], f: [42, 134] },
    cues: ['Allongé sur le ventre, bras tendus devant', 'Décolle bras et jambes en même temps', 'Regard vers le sol', 'Tiens 2 secondes en haut'] },
  climber: { n: 'Mountain climbers', cat: 'cardio', eq: 'Au sol', c: 'Cardio, gainage', timed: true, load: 'none', pr: MAT, per: 800,
    A: { h: [154, 108], s: [138, 116], e: [138, 132], w: [138, 147], p: [92, 126], k: [62, 136], f: [34, 145] }, B: { h: [154, 108], s: [138, 116], e: [138, 132], w: [138, 147], p: [92, 126], k: [112, 132], f: [96, 146], k2: [62, 136], f2: [34, 145] },
    cues: ['Position de pompe, bras tendus', 'Ramène un genou vers la poitrine, puis l\'autre', 'Garde les hanches basses', 'Rythme régulier, respire'] },
  jacks: { n: 'Jumping jacks', cat: 'cardio', eq: 'Sans matériel', c: 'Cardio, échauffement', timed: true, load: 'none', pr: FLOOR, per: 900,
    A: { ...FRONT, e: [92, 78], w: [90, 96], e2: [108, 78], w2: [110, 96] }, B: { h: [100, 41], s: [100, 58], p: [100, 98], k: [86, 122], f: [76, 148], k2: [114, 122], f2: [124, 148], e: [86, 46], w: [80, 28], e2: [114, 46], w2: [120, 28] },
    cues: ['Saute en écartant bras et jambes', 'Reviens pieds joints, bras le long du corps', 'Atterris en souplesse sur l\'avant du pied', 'Sans sauter : fais un pas sur le côté'] },
  ellip: { n: 'Elliptique', cat: 'cardio', eq: 'Vélo elliptique', c: 'Cardio', timed: true, load: 'none', pr: ELL, per: 1400, dy: -8,
    A: { h: [100, 42], s: [100, 59], e: [120, 66], w: [138, 58], e2: [118, 74], w2: [136, 66], p: [98, 99], k: [112, 120], f: [110, 146], k2: [94, 124], f2: [80, 140] },
    B: { h: [100, 42], s: [100, 59], e: [118, 74], w: [136, 66], e2: [120, 66], w2: [138, 58], p: [98, 99], k: [94, 124], f: [80, 140], k2: [112, 120], f2: [110, 146] },
    cues: ['Dos droit, regard devant', 'Pousse avec les jambes et tire avec les bras', 'Tu dois pouvoir parler'] },
  run: { n: 'Course', hidden: true, load: 'none', pr: FLOOR, per: 700, dy: 12,
    A: { h: [102, 40], s: [102, 57], e: [90, 72], w: [100, 86], e2: [114, 70], w2: [124, 60], p: [98, 96], k: [116, 112], f: [108, 136], k2: [88, 118], f2: [70, 126] },
    B: { h: [102, 40], s: [102, 57], e: [114, 70], w: [124, 60], e2: [90, 72], w2: [100, 86], p: [98, 96], k: [88, 118], f: [70, 126], k2: [116, 112], f2: [108, 136] } },
  walk: { n: 'Marche', hidden: true, load: 'none', pr: FLOOR, per: 1200,
    A: { h: [100, 42], s: [100, 59], e: [95, 77], w: [100, 94], e2: [106, 77], w2: [112, 92], p: [99, 99], k: [108, 123], f: [112, 149], k2: [94, 124], f2: [86, 149] },
    B: { h: [100, 42], s: [100, 59], e: [106, 77], w: [112, 92], e2: [95, 77], w2: [100, 94], p: [99, 99], k: [94, 124], f: [86, 149], k2: [108, 123], f2: [112, 149] } }
};
for (const k in EX) { const x = EX[k]; x.id = k; for (const P of [x.A, x.B]) { P.e2 = P.e2 || P.e; P.w2 = P.w2 || P.w; P.k2 = P.k2 || P.k; P.f2 = P.f2 || P.f; } }
const CATS = { jambes: 'Jambes', poussee: 'Poussée', tirage: 'Tirage', bras: 'Bras', gainage: 'Abdos et gainage', cardio: 'Cardio' };

/* ---- séances types (modifiables par l'utilisateur) ---- */
const ex = (id, sets = 3, rest = 90, extra = {}) => ({ ex: id, sets, rest, ...extra });
const DEFAULT_TPLS = [
  { id: 'A', n: 'Séance A', d: 'Jambes, poitrine, épaules', warm: true, fin: true, items: [ex('squat'), ex('bench'), ex('bridge'), ex('ohp'), ex('legext'), ex('plank', 3, 60)] },
  { id: 'B', n: 'Séance B', d: 'Dos, arrière des cuisses, abdos', warm: true, fin: true, items: [ex('rdl'), ex('row'), ex('lunge'), ex('incline'), ex('legcurl'), ex('crunch', 3, 60)] },
  { id: 'C', n: 'Bras et abdos', d: 'Séance bonus courte', warm: true, fin: false, items: [ex('curl'), ex('triceps'), ex('lateral'), ex('pushup'), ex('legraise', 3, 60), ex('sideplank', 2, 45)] },
  { id: 'D', n: 'Express 20 min', d: 'Circuit cardio et renfo', warm: false, fin: false, items: [ex('jacks', 3, 30), ex('squat', 3, 45), ex('pushup', 3, 45), ex('climber', 3, 30), ex('superman', 3, 45)] }
];

/* ---- programme de course : [course min, marche min, répétitions] par semaine ---- */
const RUN_LV = [[1, 2, 8], [1, 2, 8], [2, 2, 6], [2, 2, 6], [3, 1.5, 5], [3, 1.5, 5], [5, 1, 4], [5, 1, 4], [8, 1, 3], [8, 1, 3], [12, 1, 2], [22, 0, 1], [25, 0, 1], [30, 0, 1]];
const plankSec = w => 20 + Math.min(20, Math.floor(w / 2) * 4);

/* ---- défis de la semaine ---- */
const CHAL_POOL = [
  { id: 'km', f: w => ({ n: `Courir ${4 + w} km`, goal: 4 + w, u: 'km', x: 80 }) },
  { id: 'runs', f: () => ({ n: '3 sorties de course', goal: 3, u: 'sorties', x: 60 }) },
  { id: 'gyms', f: () => ({ n: '3 séances de muscu', goal: 3, u: 'séances', x: 60 }) },
  { id: 'vol', f: w => ({ n: `Soulever ${(8 + w * 1.5).toFixed(1).replace('.0', '').replace('.', ',')} tonnes`, goal: (8 + w * 1.5) * 1000, u: 'kg', x: 80 }) },
  { id: 'dp', f: w => ({ n: `Grimper ${40 + w * 10} m de dénivelé`, goal: 40 + w * 10, u: 'm', x: 70 }) },
  { id: 'long', f: () => ({ n: 'Une course de 30 min ou plus', goal: 1, u: '', x: 70 }) },
  { id: 'all', f: () => ({ n: '6 séances dans la semaine', goal: 6, u: 'séances', x: 100 }) },
  { id: 'early', f: () => ({ n: 'Une séance avant 8 h', goal: 1, u: '', x: 60 }) },
  { id: 'weigh', f: () => ({ n: 'Te peser une fois', goal: 1, u: '', x: 30 }) },
  { id: 'extra', f: () => ({ n: 'Ajouter une série ou un exercice en plus', goal: 1, u: '', x: 50 }) },
  { id: 'min', f: w => ({ n: `${90 + w * 10} min d'entraînement`, goal: 90 + w * 10, u: 'min', x: 70 }) }
];
