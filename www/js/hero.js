'use strict';
/* =========================================================
   Personnage : style aventure fantasy (création originale)
   dessin, objets à débloquer, décors, compagnons
   ========================================================= */
const SKIN = ['#ffdcc2', '#eab48a', '#c07f52', '#7f4a2c'];
const HAIR = ['#3a2416', '#8a4b1f', '#f0b43c', '#dfe4ee', '#ff5d3a', '#2fb9c9'];
const HAIRSTYLE = ['Mèches', 'Hérissés', 'Longs', 'Ras'];
const OL = '#2b1b3f';
const O = `stroke="${OL}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
function shade(h, f = -.2) {
  const n = parseInt(h.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}

/* u : condition de déblocage -> {lv:n} niveau, {t:'id'} trophée */
const ITEMS = [
  // hauts
  { id: 'top0', s: 'top', n: 'Tunique d\'apprenti', u: null, c: '#b9a58a', sl: 'long', pat: 'belt', sc: '#e8463a' },
  { id: 'top1', s: 'top', n: 'Tunique braise', u: { lv: 2 }, c: '#ff6a3d', sl: 'short', pat: 'belt', sc: '#ffd24a' },
  { id: 'top2', s: 'top', n: 'Tunique azur', u: { lv: 3 }, c: '#2f8fe0', sl: 'short', pat: 'belt', sc: '#ffd24a' },
  { id: 'top3', s: 'top', n: 'Gilet d\'éclaireur', u: { lv: 5 }, c: '#f4ead2', c2: '#3c8f5a', sl: 'none', pat: 'vest', sc: '#3c8f5a' },
  { id: 'top4', s: 'top', n: 'Tabard du coureur', u: { t: 'run5k' }, c: '#3a4fd8', sl: 'none', pat: 'bib', sc: '#ffd24a' },
  { id: 'top5', s: 'top', n: 'Tunique de l\'éclair', u: { t: 'pace7' }, c: '#ffe14d', c2: '#2b1b3f', sl: 'short', pat: 'bolt', sc: '#2fb9c9' },
  { id: 'top6', s: 'top', n: 'Tunique des cimes', u: { t: 'dp1000' }, c: '#3c8f5a', c2: '#ffffff', sl: 'short', pat: 'peaks', sc: '#ffffff' },
  { id: 'top7', s: 'top', n: 'Plastron de force', u: { t: 'pr10' }, c: '#4a4560', c2: '#ff5d3a', sl: 'none', pat: 'plate', sc: '#ff5d3a' },
  { id: 'top8', s: 'top', n: 'Écharpe du marathonien', u: { t: 'km42' }, c: '#ffffff', c2: '#ff5d3a', sl: 'short', pat: 'sash', sc: '#ff5d3a' },
  { id: 'top9', s: 'top', n: 'Armure dorée', u: { lv: 25 }, c: '#f2b01e', c2: '#fff3c4', sl: 'none', pat: 'plate', sc: '#e8463a' },
  { id: 'top10', s: 'top', n: 'Tenue de champion', u: { t: 'full' }, c: '#5a3fd1', c2: '#f2b01e', sl: 'long', pat: 'star', sc: '#f2b01e' },
  // bas
  { id: 'bot0', s: 'bot', n: 'Pantalon de toile', u: null, c: '#6b5a4a', len: 'long' },
  { id: 'bot1', s: 'bot', n: 'Short d\'aventurier', u: { lv: 2 }, c: '#4a3b6b', len: 'short' },
  { id: 'bot2', s: 'bot', n: 'Short azur', u: { lv: 6 }, c: '#2f8fe0', len: 'short' },
  { id: 'bot3', s: 'bot', n: 'Short braise', u: { lv: 9 }, c: '#ff6a3d', len: 'short' },
  { id: 'bot4', s: 'bot', n: 'Jambières de cuir', u: { t: 'km100' }, c: '#3a2a28', len: 'mid' },
  { id: 'bot5', s: 'bot', n: 'Short doré', u: { lv: 30 }, c: '#f2b01e', len: 'short' },
  // chaussures
  { id: 'sh0', s: 'shoe', n: 'Bottes usées', u: null, c: '#7a5a44', c2: '#5c4433' },
  { id: 'sh1', s: 'shoe', n: 'Bottes de cuir clair', u: { t: 'run1' }, c: '#d9b07a', c2: '#ff6a3d' },
  { id: 'sh2', s: 'shoe', n: 'Bottes du vent', u: { lv: 4 }, c: '#2f8fe0', c2: '#ffffff' },
  { id: 'sh3', s: 'shoe', n: 'Bottes de braise', u: { t: 'runs10' }, c: '#ff5d3a', c2: '#ffd24a' },
  { id: 'sh4', s: 'shoe', n: 'Bottes des sentiers', u: { t: 'dp500' }, c: '#3c8f5a', c2: '#d7ff3a' },
  { id: 'sh5', s: 'shoe', n: 'Bottes dorées', u: { t: 'run10k' }, c: '#f2b01e', c2: '#ffffff' },
  // tête
  { id: 'hd0', s: 'head', n: 'Rien', u: null, k: '' },
  { id: 'hd1', s: 'head', n: 'Chapeau d\'aventurier', u: { lv: 3 }, k: 'hat', c: '#8a5a3b' },
  { id: 'hd2', s: 'head', n: 'Bandeau braise', u: { t: 'run3k' }, k: 'band', c: '#ff5d3a' },
  { id: 'hd3', s: 'head', n: 'Chapeau de mage', u: { t: 'early' }, k: 'wizard', c: '#5a3fd1' },
  { id: 'hd4', s: 'head', n: 'Casque de chevalier', u: { lv: 11 }, k: 'helm', c: '#b9c2d6' },
  { id: 'hd5', s: 'head', n: 'Bandeau doré', u: { lv: 20 }, k: 'band', c: '#f2b01e' },
  { id: 'hd6', s: 'head', n: 'Couronne de feuilles', u: { t: 'full' }, k: 'laurel', c: '#4caf50' },
  { id: 'hd7', s: 'head', n: 'Couronne', u: { lv: 40 }, k: 'crown', c: '#f2b01e' },
  // visage
  { id: 'fc0', s: 'face', n: 'Rien', u: null, k: '' },
  { id: 'fc1', s: 'face', n: 'Lunettes d\'alchimiste', u: { lv: 8 }, k: 'sun' },
  { id: 'fc2', s: 'face', n: 'Masque de vitesse', u: { t: 'pace8' }, k: 'sport' },
  { id: 'fc3', s: 'face', n: 'Lunettes rondes', u: { lv: 12 }, k: 'round' },
  { id: 'fc4', s: 'face', n: 'Moustache de sage', u: { t: 'night' }, k: 'stache' },
  // accessoires
  { id: 'ac0', s: 'acc', n: 'Rien', u: null, k: '' },
  { id: 'ac1', s: 'acc', n: 'Bracelet runique', u: { t: 'gps1' }, k: 'watch' },
  { id: 'ac2', s: 'acc', n: 'Bâton de voyageur', u: { lv: 5 }, k: 'staff' },
  { id: 'ac3', s: 'acc', n: 'Haltère enchantée', u: { t: 'gym10' }, k: 'dumbbell' },
  { id: 'ac4', s: 'acc', n: 'Fiole d\'énergie', u: { t: 't45' }, k: 'potion' },
  { id: 'ac5', s: 'acc', n: 'Médaille de bronze', u: { t: 'km21' }, k: 'medal', c: '#c0773f' },
  { id: 'ac6', s: 'acc', n: 'Médaille d\'or', u: { t: 'km42' }, k: 'medal', c: '#f2b01e' },
  { id: 'ac7', s: 'acc', n: 'Ceinture de force', u: { t: 'tot50' }, k: 'belt' },
  // dos
  { id: 'bk0', s: 'back', n: 'Rien', u: null, k: '' },
  { id: 'bk1', s: 'back', n: 'Sac d\'aventurier', u: { t: 'dp150' }, k: 'bag', c: '#a8693f' },
  { id: 'bk2', s: 'back', n: 'Cape de héros', u: { lv: 15 }, k: 'cape', c: '#e8463a' },
  { id: 'bk3', s: 'back', n: 'Ailes de lumière', u: { t: 'pace6' }, k: 'wings', c: '#bff6ff' },
  { id: 'bk4', s: 'back', n: 'Cape dorée', u: { lv: 35 }, k: 'cape', c: '#f2b01e' },
  // décors
  { id: 'bg0', s: 'bg', n: 'Village', u: null, k: 'room' },
  { id: 'bg1', s: 'bg', n: 'Prairie', u: { lv: 2 }, k: 'park' },
  { id: 'bg2', s: 'bg', n: 'Cité aux tours', u: { lv: 5 }, k: 'city' },
  { id: 'bg3', s: 'bg', n: 'Arène', u: { t: 'run5k' }, k: 'track' },
  { id: 'bg4', s: 'bg', n: 'Forge', u: { t: 'gym25' }, k: 'gym' },
  { id: 'bg5', s: 'bg', n: 'Crépuscule', u: { lv: 7 }, k: 'sunset' },
  { id: 'bg6', s: 'bg', n: 'Pics enneigés', u: { t: 'dp500' }, k: 'mountain' },
  { id: 'bg7', s: 'bg', n: 'Côte sauvage', u: { lv: 13 }, k: 'beach' },
  { id: 'bg8', s: 'bg', n: 'Nuit magique', u: { t: 'night' }, k: 'night' },
  { id: 'bg9', s: 'bg', n: 'Temple du champion', u: { t: 'full' }, k: 'podium' },
  { id: 'bg10', s: 'bg', n: 'Îles flottantes', u: { lv: 50 }, k: 'space' },
  // compagnons
  { id: 'pt0', s: 'pet', n: 'Aucun', u: null, k: '' },
  { id: 'pt1', s: 'pet', n: 'Renardeau', u: { t: 'wk1' }, k: 'dog' },
  { id: 'pt2', s: 'pet', n: 'Chaton', u: { lv: 10 }, k: 'cat' },
  { id: 'pt3', s: 'pet', n: 'Hibou', u: { t: 'night' }, k: 'owl' },
  { id: 'pt4', s: 'pet', n: 'Poussin de feu', u: { t: 'early' }, k: 'rooster' },
  { id: 'pt5', s: 'pet', n: 'Lapin des prés', u: { t: 'streak4' }, k: 'rabbit' },
  { id: 'pt6', s: 'pet', n: 'Dragonnet', u: { lv: 30 }, k: 'dragon' }
];
const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const SLOTS = { top: 'Tenues', bot: 'Bas', shoe: 'Bottes', head: 'Tête', face: 'Visage', acc: 'Objets', back: 'Dos', bg: 'Décors', pet: 'Compagnons' };
const DEFAULT_EQ = { top: 'top0', bot: 'bot0', shoe: 'sh0', head: 'hd0', face: 'fc0', acc: 'ac0', back: 'bk0', bg: 'bg0', pet: 'pt0' };

/* ---------- décors (200 x 240) ---------- */
function scene(k) {
  const R = (x, y, w, h, c, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${o}/>`;
  const sky = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>` + R(0, 0, 200, 240, `url(#${id})`);
  const cloud = (x, y, s = 1, o = .95) => `<g opacity="${o}" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="18" ry="9" fill="#fff"/><ellipse cx="12" cy="-6" rx="12" ry="9" fill="#fff"/><ellipse cx="-10" cy="-4" rx="9" ry="7" fill="#fff"/></g>`;
  const hill = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const pine = (x, y, s, c = '#2f6b4a') => `<path d="M${x} ${y - 34 * s}l${12 * s} ${20 * s}h-${5 * s}l${9 * s} ${14 * s}h-${32 * s}l${9 * s}-${14 * s}h-${5 * s}z" fill="${c}"/>`;
  const star = (x, y, r, c = '#fff') => `<path class="spark" d="M${x} ${y - r}L${x + r * .3} ${y - r * .3}L${x + r} ${y}L${x + r * .3} ${y + r * .3}L${x} ${y + r}L${x - r * .3} ${y + r * .3}L${x - r} ${y}L${x - r * .3} ${y - r * .3}Z" fill="${c}"/>`;
  switch (k) {
    case 'park': return sky('sk1', '#7fd3ff', '#d9f4ff') + '<circle cx="160" cy="44" r="16" fill="#fff4b8"/>' + cloud(50, 50) + cloud(140, 80, .8) + hill('M0 170Q60 130 120 160T200 150V240H0Z', '#8fd46f') + hill('M0 200Q80 170 200 196V240H0Z', '#6cbf55') + R(22, 120, 9, 70, '#7a4a2e', `rx="3"`) + '<circle cx="26" cy="112" r="28" fill="#4f9e48"/><circle cx="12" cy="126" r="18" fill="#5cae52"/><circle cx="42" cy="124" r="16" fill="#5cae52"/>' + [[60, 214, '#ff7aa8'], [150, 222, '#ffd24a'], [176, 210, '#fff'], [90, 228, '#ff7aa8']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${c}"/>`).join('');
    case 'city': return sky('sk2', '#ffb36b', '#ffe3b8') + '<circle cx="150" cy="70" r="22" fill="#fff1c0" opacity=".9"/>' + [[8, 110, 30, '#6a4f8c'], [40, 80, 24, '#5a4380'], [150, 96, 26, '#5a4380'], [174, 120, 28, '#6a4f8c']].map(([x, y, w, c]) => R(x, y, w, 240 - y, c) + `<path d="M${x - 4} ${y}L${x + w / 2} ${y - 26}L${x + w + 4} ${y}Z" fill="#c94b5a"/><path d="M${x + w / 2} ${y - 26}v-14l12 5-12 5" fill="#ffd24a" stroke="${OL}" stroke-width="1"/>` + R(x + w / 2 - 4, y + 18, 8, 12, '#ffd96b', 'rx="4"')).join('') + hill('M0 214Q100 200 200 214V240H0Z', '#9a8a7a');
    case 'track': return sky('sk3', '#8fd7ff', '#e6f7ff') + cloud(150, 40, .9) + `<ellipse cx="100" cy="250" rx="170" ry="90" fill="#cdb38a"/><ellipse cx="100" cy="252" rx="140" ry="64" fill="#e6d2a6"/>` + R(0, 140, 200, 24, '#a78f6c') + Array.from({ length: 9 }, (_, j) => R(j * 24, 124, 14, 20, '#a78f6c', 'rx="2"')).join('') + [30, 100, 170].map(x => `<path d="M${x} 108v40" stroke="#6b5640" stroke-width="3"/><path d="M${x} 108h18l-4 8 4 8h-18z" fill="#e8463a"/>`).join('');
    case 'gym': return sky('sk4', '#3b2a3a', '#5a3b3a') + Array.from({ length: 30 }, (_, j) => R((j % 6) * 34 + (Math.floor(j / 6) % 2) * 17 - 10, Math.floor(j / 6) * 26, 32, 24, '#4a3440', `rx="3" stroke="#2e1f28" stroke-width="2"`)).join('') + `<path d="M120 90h70v90h-70z" fill="#2e1f28"/><path d="M128 180q27-70 54 0z" fill="#ff8a2a"/><path d="M138 180q17-42 34 0z" fill="#ffd24a"/>` + R(0, 200, 200, 40, '#2e2226') + `<path d="M30 196h44l-8 10h-28z" fill="#5c5868" stroke="${OL}" stroke-width="2"/>`;
    case 'sunset': return sky('sk5', '#5a3fd1', '#ff9a5a') + '<circle cx="100" cy="140" r="40" fill="#ffd77a"/>' + hill('M0 160L40 120 80 150 130 110 200 150V240H0Z', '#7b4fa0') + hill('M0 190L60 160 110 186 160 158 200 180V240H0Z', '#4f3478') + star(30, 40, 3) + star(170, 30, 2.5);
    case 'mountain': return sky('sk6', '#7fd3ff', '#e6f7ff') + cloud(40, 40, .8) + '<path d="M-20 210L60 70L140 210Z" fill="#8f9bb5"/><path d="M60 70L42 102L56 96L66 106L76 96Z" fill="#fff"/><path d="M70 220L150 56L230 220Z" fill="#6f7c9b"/><path d="M150 56L130 96L146 88L158 100L170 88Z" fill="#fff"/>' + hill('M0 200Q100 180 200 200V240H0Z', '#5cae52') + pine(22, 214, 1) + pine(180, 220, 1.1) + pine(160, 226, .8, '#3a7d55');
    case 'beach': return sky('sk7', '#62c6ff', '#d6f2ff') + '<circle cx="40" cy="46" r="18" fill="#fff4b8"/>' + cloud(140, 50, .9) + R(0, 140, 200, 54, '#2fa3d9') + '<path d="M0 150q25-6 50 0t50 0 50 0 50 0" stroke="#bff0ff" stroke-width="3" fill="none"/>' + hill('M0 190Q100 176 200 190V240H0Z', '#f4dca0') + `<path d="M168 196q-4-50 6-80" stroke="#8a5a3b" stroke-width="6" fill="none"/><path d="M174 116q-26-6-38 10q20-6 38-6q-10-18-30-18q24-4 30 12q8-20 30-16q-20 6-26 18q22-4 34 10q-20-8-38-10z" fill="#3c8f5a"/>`;
    case 'night': return sky('sk8', '#120f33', '#2b2468') + '<circle cx="150" cy="46" r="20" fill="#f6f0d4"/><circle cx="159" cy="40" r="17" fill="#1a1546"/>' + [[20, 30, 2], [60, 64, 1.6], [100, 22, 2.4], [40, 104, 1.4], [126, 96, 2], [182, 120, 1.6], [84, 136, 1.4]].map(([x, y, r]) => star(x, y, r * 1.6)).join('') + hill('M0 190Q60 166 120 186T200 176V240H0Z', '#1d3a3f') + [[40, 170], [90, 150], [160, 160], [120, 196]].map(([x, y]) => `<circle class="spark" cx="${x}" cy="${y}" r="2.4" fill="#9ff7c8"/>`).join('');
    case 'podium': return sky('sk9', '#2b1b5a', '#5a3fd1') + '<path d="M100 0L40 240H160Z" fill="#ffe9a8" opacity=".14"/>' + [18, 160].map(x => R(x, 70, 22, 150, '#e9dcc0', `stroke="${OL}" stroke-width="2"`) + R(x - 4, 64, 30, 10, '#f2b01e', `stroke="${OL}" stroke-width="2"`)).join('') + R(40, 196, 120, 44, '#f2b01e', `stroke="${OL}" stroke-width="2"`) + star(100, 40, 8, '#ffe9a8') + star(60, 90, 4, '#ffe9a8') + star(140, 80, 5, '#ffe9a8');
    case 'space': return sky('sk10', '#5fd0ff', '#ffe6f6') + cloud(30, 60, .7) + cloud(170, 140, .6, .8) + `<path d="M120 60h60l-10 18q-20 16-40 0z" fill="#9a7a5a" stroke="${OL}" stroke-width="2"/><path d="M118 60q32-10 64 0z" fill="#6cbf55" stroke="${OL}" stroke-width="2"/>` + `<path d="M10 120h46l-8 14q-15 12-30 0z" fill="#9a7a5a" stroke="${OL}" stroke-width="2"/><path d="M8 120q25-8 50 0z" fill="#6cbf55" stroke="${OL}" stroke-width="2"/>` + `<path d="M20 214h160l-20 20q-60 20-120 0z" fill="#9a7a5a" stroke="${OL}" stroke-width="2"/><path d="M14 214q86-20 172 0z" fill="#6cbf55" stroke="${OL}" stroke-width="2"/>` + star(90, 30, 5) + star(60, 180, 3);
    default: return sky('sk0', '#8fdcff', '#e8f8ff') + cloud(40, 44, .9) + cloud(160, 30, .7) + hill('M0 176Q100 150 200 170V240H0Z', '#8fd46f') + [[132, 150, '#c9503f'], [160, 160, '#e07a3a']].map(([x, y, c]) => R(x, y, 28, 30, '#f4e6c8', `stroke="${OL}" stroke-width="2"`) + `<path d="M${x - 4} ${y + 2}L${x + 14} ${y - 16}L${x + 32} ${y + 2}Z" fill="${c}" stroke="${OL}" stroke-width="2"/>` + R(x + 10, y + 14, 8, 16, '#8a5a3b')).join('') + hill('M0 206Q100 190 200 206V240H0Z', '#6cbf55') + '<path d="M60 240q20-30 70-40" stroke="#e6d2a6" stroke-width="14" fill="none"/>';
  }
}

/* ---------- compagnons (dessinés vers x 148-198, y 176-232) ---------- */
function pet(k) {
  const eye = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="3.4" fill="${OL}"/><circle cx="${x + .9}" cy="${y - 1.3}" r="1" fill="#fff"/>`;
  switch (k) {
    case 'dog': return `<g class="pet"><path class="tail" d="M186 210q18-6 12-24q-2 12-14 14z" fill="#ff8a3d" ${O}/><path class="tail" d="M196 190l2-6 1 7z" fill="#fff"/><ellipse cx="172" cy="214" rx="17" ry="12" fill="#ff8a3d" ${O}/><circle cx="158" cy="198" r="13" fill="#ff8a3d" ${O}/><path d="M146 194l-2-16 10 9zM164 186l8-12 1 14z" fill="#ff8a3d" ${O}/><path d="M146 202q12 12 24 0q-4 8-12 8t-12-8z" fill="#fff"/>${eye(153, 197)}${eye(163, 197)}<circle cx="158" cy="203" r="1.8" fill="${OL}"/></g>`;
    case 'cat': return `<g class="pet"><path class="tail" d="M186 216q16-2 10-24" stroke="${OL}" stroke-width="8" fill="none" stroke-linecap="round"/><path class="tail" d="M186 216q16-2 10-24" stroke="#9aa3c2" stroke-width="4.5" fill="none" stroke-linecap="round"/><ellipse cx="172" cy="216" rx="15" ry="11" fill="#9aa3c2" ${O}/><circle cx="160" cy="200" r="12" fill="#9aa3c2" ${O}/><path d="M150 194l0-12 9 7zM163 189l8-7 0 12z" fill="#9aa3c2" ${O}/>${eye(155, 200)}${eye(165, 200)}<path d="M158 206q2 2 4 0" stroke="${OL}" stroke-width="1.5" fill="none"/></g>`;
    case 'owl': return `<g class="pet"><ellipse cx="172" cy="208" rx="17" ry="21" fill="#a0704a" ${O}/><ellipse cx="172" cy="215" rx="10" ry="12" fill="#f0d3a8"/><circle cx="165" cy="199" r="7" fill="#fff" ${O}/><circle cx="179" cy="199" r="7" fill="#fff" ${O}/>${eye(165, 199)}${eye(179, 199)}<path d="M170 205l2 4 2-4z" fill="#f2b01e"/><path d="M158 190l3 7 4-5zM186 190l-3 7-4-5z" fill="#a0704a" ${O}/></g>`;
    case 'rooster': return `<g class="pet"><path class="tail" d="M184 204q14-6 12-22q-6 6-14 8q8-8 4-18q-6 12-10 18z" fill="#ff5d3a" ${O}/><ellipse cx="170" cy="214" rx="15" ry="13" fill="#ffd24a" ${O}/><circle cx="160" cy="198" r="11" fill="#ffd24a" ${O}/><path d="M154 188q2-8 6-2q3-8 7 0" fill="#ff5d3a" ${O}/><path d="M149 199l-6 2 6 3z" fill="#ff8a2a" ${O}/>${eye(157, 197)}</g>`;
    case 'rabbit': return `<g class="pet"><ellipse cx="173" cy="216" rx="15" ry="11" fill="#fbf6ee" ${O}/><ellipse cx="154" cy="182" rx="4" ry="12" fill="#fbf6ee" ${O}/><ellipse cx="164" cy="181" rx="4" ry="12" fill="#fbf6ee" ${O}/><ellipse cx="164" cy="181" rx="1.6" ry="8" fill="#ffb3c6"/><circle cx="160" cy="202" r="11" fill="#fbf6ee" ${O}/>${eye(156, 201)}${eye(165, 201)}<circle cx="188" cy="214" r="5" fill="#fff" ${O}/><circle cx="160" cy="206" r="1.5" fill="#ff8fab"/></g>`;
    case 'dragon': return `<g class="pet"><path class="tail" d="M174 200q8-18 24-12q-14 4-14 14z" fill="#7be0b0" ${O}/><path d="M188 220q12 0 10-14" stroke="${OL}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M188 220q12 0 10-14" stroke="#3fae7a" stroke-width="4.5" fill="none" stroke-linecap="round"/><ellipse cx="172" cy="214" rx="17" ry="13" fill="#3fae7a" ${O}/><ellipse cx="172" cy="218" rx="9" ry="7" fill="#c9f5d8"/><circle cx="157" cy="197" r="12" fill="#3fae7a" ${O}/><path d="M150 187l-3-9 7 5zM161 185l3-9 3 9z" fill="#f2b01e" ${O}/>${eye(153, 196)}${eye(162, 196)}<path d="M150 204q6 3 12 0" stroke="${OL}" stroke-width="1.6" fill="none"/></g>`;
    default: return '';
  }
}

/* ---------- personnage ----------
   eq : objets équipés {slot:id}, av : {skin,hair,style}, o : {bg:true, pet:true, lv, still} */
function heroSVG(eq, av, o = {}) {
  eq = { ...DEFAULT_EQ, ...(eq || {}) }; av = av || {};
  const I = s => ITEM[eq[s]] || ITEM[DEFAULT_EQ[s]];
  const top = I('top'), bot = I('bot'), shoe = I('shoe'), head = I('head'), face = I('face'), acc = I('acc'), back = I('back');
  const sk = SKIN[av.skin | 0] || SKIN[0], hr = HAIR[av.hair | 0] || HAIR[0], lv = o.lv || 1, st = av.style | 0;
  const skD = shade(sk, -.14), hrD = shade(hr, -.25), topD = shade(top.c, -.18);
  let s = `<svg class="hc${o.still ? ' still' : ''}" viewBox="0 0 200 240" aria-hidden="true">`;
  if (o.bg !== false) s += scene(I('bg').k);
  // aura d'énergie : grandit avec le niveau
  if (lv >= 3) {
    const a = lv >= 25 ? .75 : lv >= 10 ? .5 : .3;
    s += `<defs><radialGradient id="aur${lv >= 25 ? 3 : lv >= 10 ? 2 : 1}"><stop offset="0" stop-color="#7ff3ff" stop-opacity="${a}"/><stop offset=".6" stop-color="#2fd0e0" stop-opacity="${a * .45}"/><stop offset="1" stop-color="#2fd0e0" stop-opacity="0"/></radialGradient></defs><ellipse class="aura" cx="100" cy="140" rx="${lv >= 25 ? 92 : 80}" ry="${lv >= 25 ? 104 : 92}" fill="url(#aur${lv >= 25 ? 3 : lv >= 10 ? 2 : 1})"/>`;
  }
  s += `<ellipse cx="100" cy="224" rx="46" ry="7" fill="${OL}" opacity=".22"/>`;
  if (o.pet !== false) s += pet(I('pet').k);
  s += '<g class="bob">';
  // dos
  if (back.k === 'cape') s += `<path class="cape" d="M72 116h56l18 92q-46 14-92 0z" fill="${back.c}" ${O}/><path class="cape" d="M80 130l-10 74M120 130l10 74" stroke="${shade(back.c, -.25)}" stroke-width="3" opacity=".5"/>`;
  if (back.k === 'wings') s += `<g class="wing"><path d="M74 128q-46-34-66 2q22-6 26 8q-16 2-20 16q26-10 56-14z" fill="${back.c}" ${O} opacity=".95"/><path d="M126 128q46-34 66 2q-22-6-26 8q16 2 20 16q-26-10-56-14z" fill="${back.c}" ${O} opacity=".95"/></g>`;
  if (back.k === 'bag') s += `<rect x="66" y="118" width="68" height="56" rx="16" fill="${back.c}" ${O}/><path d="M72 128h56" stroke="${shade(back.c, -.25)}" stroke-width="4"/>`;
  // écharpe (pan qui flotte derrière)
  if (acc.k !== 'medal') s += `<path class="scarf" d="M118 116q22 2 40-10q-4 12-16 18q12 2 22-4q-12 16-44 8z" fill="${top.sc || '#e8463a'}" ${O}/>`;
  // jambes et bottes
  const legC = bot.len === 'long' ? bot.c : sk;
  s += `<rect x="80" y="170" width="17" height="40" rx="8" fill="${legC}" ${O}/><rect x="103" y="170" width="17" height="40" rx="8" fill="${legC}" ${O}/>`;
  if (bot.len === 'mid') s += `<rect x="80" y="170" width="17" height="26" rx="8" fill="${bot.c}" ${O}/><rect x="103" y="170" width="17" height="26" rx="8" fill="${bot.c}" ${O}/>`;
  for (const [x, f] of [[80, -1], [103, 1]]) s += `<path d="${f > 0 ? `M${x} 196h18v12q12 0 12 8v4h-30z` : `M${x + 17} 196h-18v12q-12 0-12 8v4h30z`}" fill="${shoe.c}" ${O}/><rect x="${x - 1}" y="194" width="19" height="7" rx="3.5" fill="${shoe.c2 || shade(shoe.c, -.2)}" ${O}/>`;
  // bas
  s += `<path d="M70 164h60l3 18q-15 4-29 2l-4-8-4 8q-14 2-29-2z" fill="${bot.c}" ${O}/>`;
  // buste (tunique)
  s += `<path d="M74 114q-6 0-7 8l-5 50q38 12 76 0l-5-50q-1-8-7-8z" fill="${top.c}" ${O}/>`;
  s += `<path d="M66 162q34 9 68 0l1 8q-35 10-70 0z" fill="${topD}" opacity=".6"/>`;
  if (top.pat === 'belt' || acc.k === 'belt') s += `<path d="M65 154q35 9 70 0l1 9q-36 10-72 0z" fill="${acc.k === 'belt' ? '#6b3f22' : '#7a5236'}" ${O}/><rect x="93" y="152" width="14" height="13" rx="3" fill="#f2b01e" ${O}/>`;
  if (top.pat === 'vest') s += `<path d="M74 114q-6 0-7 8l-5 50q14 5 26 6l4-64z" fill="${top.c2}" ${O}/><path d="M126 114q6 0 7 8l5 50q-14 5-26 6l-4-64z" fill="${top.c2}" ${O}/>`;
  if (top.pat === 'bolt') s += `<path d="M104 120l-14 22h10l-6 20 16-26h-10l6-16z" fill="${top.c2}"/>`;
  if (top.pat === 'peaks') s += `<path d="M64 168l14-18 10 10 12-16 14 14 12-10 10 18q-36 10-72 2z" fill="${top.c2}" opacity=".9"/>`;
  if (top.pat === 'plate') s += `<path d="M76 120q24 10 48 0l3 30q-27 8-54 0z" fill="${top.c2}" opacity=".55" ${O}/><path d="M100 124v24" stroke="${OL}" stroke-width="2" opacity=".5"/>`;
  if (top.pat === 'sash') s += `<path d="M76 118l52 52" stroke="${top.c2}" stroke-width="11" stroke-linecap="round"/>`;
  if (top.pat === 'star') s += `<path d="M100 126l4.5 9.5 10.5 1-8 7 2.5 10.5-9.5-5.5-9.5 5.5 2.5-10.5-8-7 10.5-1z" fill="${top.c2}" ${O}/>`;
  if (top.pat === 'bib') s += `<rect x="83" y="128" width="34" height="26" rx="5" fill="#fff" ${O}/><text x="100" y="147" text-anchor="middle" font-family="Fredoka,Arial Rounded MT Bold,Arial" font-weight="700" font-size="16" fill="${OL}">${lv}</text>`;
  if (acc.k === 'medal') s += `<path d="M86 114l14 22 14-22" stroke="#2f8fe0" stroke-width="6" fill="none" stroke-linejoin="round"/><circle cx="100" cy="138" r="10" fill="${acc.c}" ${O}/><path d="M100 133l1.6 3.4 3.6.4-2.7 2.4.8 3.6-3.3-1.9-3.3 1.9.8-3.6-2.7-2.4 3.6-.4z" fill="#fff" opacity=".8"/>`;
  // écharpe (tour du cou)
  if (acc.k !== 'medal') s += `<path d="M72 112q28 14 56 0l3 10q-31 16-62 0z" fill="${top.sc || '#e8463a'}" ${O}/>`;
  // bras
  const sleeve = top.sl === 'long' ? 36 : top.sl === 'short' ? 18 : 0;
  const arm = (side) => {
    const hand = side === 'r' && acc.k === 'watch' ? `<rect x="-1" y="34" width="19" height="8" rx="3" fill="#2fd0e0" ${O}/>` : '';
    const hold = side === 'l' ? (acc.k === 'dumbbell' ? `<g transform="translate(9 48)"><rect x="-16" y="-3" width="32" height="6" rx="3" fill="#6d6a80" ${O}/><rect x="-20" y="-10" width="8" height="20" rx="3" fill="#5a3fd1" ${O}/><rect x="12" y="-10" width="8" height="20" rx="3" fill="#5a3fd1" ${O}/><circle cx="0" cy="0" r="16" fill="#7ff3ff" opacity=".25"/></g>` : acc.k === 'potion' ? `<g transform="translate(9 50)"><path d="M-4 -14h8v6q8 4 8 12q0 10-12 10t-12-10q0-8 8-12z" fill="#7ff3ff" ${O}/><path d="M-9 4q9 4 18 0q0 6-9 7t-9-7z" fill="#2fd0e0"/><rect x="-5" y="-18" width="10" height="5" rx="2" fill="#a8693f" ${O}/></g>` : '') : '';
    return `<rect width="18" height="44" rx="9" fill="${sk}" ${O}/>${sleeve ? `<rect width="18" height="${sleeve}" rx="9" fill="${top.c}" ${O}/>` : ''}${hand}<circle cx="9" cy="44" r="9.5" fill="${sk}" ${O}/>${hold}`;
  };
  if (acc.k === 'staff') s += `<g class="al"><path d="M44 96v120" stroke="${OL}" stroke-width="9" stroke-linecap="round"/><path d="M44 96v120" stroke="#a8693f" stroke-width="5" stroke-linecap="round"/><path d="M44 98q-12-10-6-22q6 6 6 0q0 6 6 0q6 12-6 22z" fill="#a8693f" ${O}/><circle cx="44" cy="80" r="15" fill="#7ff3ff" opacity=".35"/><circle class="spark" cx="44" cy="80" r="8" fill="#bffaff" ${O}/></g>`;
  s += `<g class="al"><g transform="translate(52 118) rotate(16 9 4)">${arm('l')}</g></g>`;
  s += `<g class="ar"><g transform="translate(130 118) rotate(-16 9 4)">${arm('r')}</g></g>`;
  // tête
  if (st === 2) s += `<path d="M54 78q-4-50 46-50t46 50l6 46q-14 8-24-2l-4-22h-48l-4 22q-10 10-24 2z" fill="${hr}" ${O}/>`;
  s += `<circle cx="55" cy="86" r="9" fill="${sk}" ${O}/><circle cx="145" cy="86" r="9" fill="${sk}" ${O}/>`;
  s += `<ellipse cx="100" cy="80" rx="45" ry="43" fill="${sk}" ${O}/>`;
  s += `<path d="M62 96q8 22 38 26q-30 0-40-22z" fill="${skD}" opacity=".35"/>`;
  // cheveux
  if (st === 0) s += `<path d="M55 84q-6-50 45-52q51 2 45 52q-6-18-18-24l-4 10-8-14-8 12-8-14-8 12-8-12-6 12q-14 6-22 18z" fill="${hr}" ${O}/>`;
  if (st === 1) s += `<path d="M54 86l-8-30 16 6-2-28 18 14 8-28 12 22 16-22 4 24 18-10-6 24 16-2-10 30q-6-18-18-24l-6 10-8-14-8 12-8-14-8 12-8-12-6 12q-12 6-16 18z" fill="${hr}" ${O}/>`;
  if (st === 2) s += `<path d="M56 82q-4-48 44-50q48 2 44 50q-14-26-44-28q-8 16-34 18q-6 2-10 10z" fill="${hr}" ${O}/>`;
  if (st === 3) s += `<path d="M58 72q6-36 42-38q36 2 42 38q-14-16-42-16t-42 16z" fill="${hr}" opacity=".7" ${O}/>`;
  if (st !== 3) s += `<path d="M84 44q10-6 22-4" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35" fill="none"/>`;
  // visage
  const tired = eq.top === 'top0' && lv < 2;
  const eyeC = '#3a8fd0';
  const eye = (x) => tired
    ? `<path d="M${x - 9} 88q9 6 18 0" stroke="${OL}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
    : `<ellipse cx="${x}" cy="88" rx="9" ry="12" fill="#fff" ${O}/><ellipse cx="${x + 1}" cy="90" rx="6.5" ry="9" fill="${eyeC}"/><ellipse cx="${x + 1}" cy="92" rx="4.5" ry="6" fill="${OL}"/><circle cx="${x + 3.5}" cy="85" r="2.8" fill="#fff"/><circle cx="${x - 1.5}" cy="95" r="1.4" fill="#fff"/><path d="M${x - 10} 78q10-7 20 0" stroke="${OL}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  s += eye(82) + eye(118);
  s += `<path d="M${tired ? '74 76l12 2M126 76l-12 2' : '72 70q9-5 17-2M128 70q-9-5-17-2'}" stroke="${hrD}" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
  s += `<ellipse cx="70" cy="102" rx="7" ry="4.5" fill="#ff7a8a" opacity=".45"/><ellipse cx="130" cy="102" rx="7" ry="4.5" fill="#ff7a8a" opacity=".45"/>`;
  s += tired ? `<path d="M94 108q6 3 12 0" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>` : `<path d="M90 104q10 2 20 0q-2 12-10 12t-10-12z" fill="${OL}" ${O}/><path d="M94 111q6 4 12 0q-2 4-6 4t-6-4z" fill="#ff8a8a"/>`;
  if (face.k === 'stache') s += `<path d="M84 104q8-8 16-1q8-7 16 1q-8 6-16 1q-8 5-16-1z" fill="${hr === '#dfe4ee' ? '#9aa0ae' : hr}" ${O}/>`;
  if (face.k === 'sun') s += `<circle cx="82" cy="88" r="13" fill="#2fd0e0" opacity=".55" ${O}/><circle cx="118" cy="88" r="13" fill="#2fd0e0" opacity=".55" ${O}/><path d="M95 86h10" stroke="${OL}" stroke-width="3"/><path d="M69 84l-12-4M131 84l12-4" stroke="${OL}" stroke-width="3"/>`;
  if (face.k === 'sport') s += `<path d="M62 82q38-14 76 0l-3 14q-35-8-70 0z" fill="#ff5d3a" ${O}/><path d="M70 86q30-8 60 0" stroke="#fff" stroke-width="2" opacity=".6" fill="none"/>`;
  if (face.k === 'round') s += `<circle cx="82" cy="88" r="14" fill="none" ${O}/><circle cx="118" cy="88" r="14" fill="none" ${O}/><path d="M96 86h8" stroke="${OL}" stroke-width="3"/>`;
  // couvre-chef
  if (head.k === 'band') s += `<path d="M56 64q44-18 88 0l-1 10q-43-16-86 0z" fill="${head.c}" ${O}/><path d="M142 66q14 0 20 10q-12-2-18 2z" fill="${head.c}" ${O}/>`;
  if (head.k === 'hat') s += `<path d="M34 64q66-22 132 0q-8 8-24 6q-42-10-84 0q-16 2-24-6z" fill="${shade(head.c, -.15)}" ${O}/><path d="M62 62q-2-32 38-34t38 34q-38-10-76 0z" fill="${head.c}" ${O}/><path d="M64 56q36-8 72 0l-1 6q-35-8-70 0z" fill="#e8463a"/><path d="M128 52q14-22 30-24q-10 10-22 28z" fill="#ffd24a" ${O}/>`;
  if (head.k === 'wizard') s += `<path d="M44 66q56-20 112 0q-4 6-14 6q-42-12-84 0q-10 0-14-6z" fill="${shade(head.c, -.2)}" ${O}/><path d="M64 62q14-30 30-48q10-10 24-6q-8 4-6 14q4 20 22 40q-36-10-70 0z" fill="${head.c}" ${O}/><path d="M78 48l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#ffd24a"/><circle cx="118" cy="8" r="4" fill="#ffd24a" ${O}/>`;
  if (head.k === 'helm') s += `<path d="M54 80q-2-50 46-50t46 50l-10-2q-2-30-36-32t-36 32z" fill="${head.c}" ${O}/><path d="M100 30v18" stroke="${OL}" stroke-width="3"/><path d="M96 30q4-22 22-24q-6 10-16 26z" fill="#e8463a" ${O}/><path d="M60 62q40-12 80 0" stroke="#fff" stroke-width="3" opacity=".4" fill="none"/>`;
  if (head.k === 'laurel') s += [0, 1, 2, 3, 4].map(j => `<ellipse cx="${64 + j * 7}" cy="${62 - j * 5}" rx="6" ry="3" fill="${head.c}" stroke="${OL}" stroke-width="1.5" transform="rotate(-34 ${64 + j * 7} ${62 - j * 5})"/><ellipse cx="${136 - j * 7}" cy="${62 - j * 5}" rx="6" ry="3" fill="${head.c}" stroke="${OL}" stroke-width="1.5" transform="rotate(34 ${136 - j * 7} ${62 - j * 5})"/>`).join('');
  if (head.k === 'crown') s += `<path d="M70 48l6-24 12 14 12-20 12 20 12-14 6 24q-30-8-60 0z" fill="${head.c}" ${O}/><circle cx="100" cy="36" r="4" fill="#e8463a" ${O}/><circle cx="80" cy="42" r="2.5" fill="#2fd0e0"/><circle cx="120" cy="42" r="2.5" fill="#2fd0e0"/>`;
  s += '</g>';
  // étincelles d'énergie aux hauts niveaux
  if (lv >= 10) s += [[40, 120, 5], [160, 100, 4], [150, 170, 3.5], [48, 180, 3]].slice(0, lv >= 25 ? 4 : 2).map(([x, y, r]) => `<path class="spark" d="M${x} ${y - r * 2}L${x + r * .5} ${y - r * .5}L${x + r * 2} ${y}L${x + r * .5} ${y + r * .5}L${x} ${y + r * 2}L${x - r * .5} ${y + r * .5}L${x - r * 2} ${y}L${x - r * .5} ${y - r * .5}Z" fill="#bffaff"/>`).join('');
  return s + '</svg>';
}

/* ---------- figure d'exercice animée (viewBox 0 0 200 160) ---------- */
const KEYS = ['h', 's', 'e', 'w', 'e2', 'w2', 'p', 'k', 'f', 'k2', 'f2'];
function pose(x, t) { const o = {}; for (const k of KEYS) { const a = x.A[k], b = x.B[k]; o[k] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; } return o; }
const pt = p => p[0].toFixed(1) + ',' + p[1].toFixed(1);
function figBody(x, P) {
  const L = (a, b, c, cl) => `<polyline class="${cl}" points="${pt(a)} ${pt(b)} ${pt(c)}"/>`;
  const dbl = w => `<rect x="${(w[0] - 9).toFixed(1)}" y="${(w[1] - 3).toFixed(1)}" width="18" height="6" rx="2" class="ld"/><circle cx="${(w[0] - 8).toFixed(1)}" cy="${w[1].toFixed(1)}" r="5" class="ld"/><circle cx="${(w[0] + 8).toFixed(1)}" cy="${w[1].toFixed(1)}" r="5" class="ld"/>`;
  let ld = '';
  if (x.load === 'db') ld = dbl(P.w) + (x.both ? dbl(P.w2) : '');
  if (x.load === 'bar') ld = `<circle cx="${P.w[0].toFixed(1)}" cy="${P.w[1].toFixed(1)}" r="13" class="ld"/><circle cx="${P.w[0].toFixed(1)}" cy="${P.w[1].toFixed(1)}" r="3" class="ld2"/>`;
  if (x.load === 'hip') ld = `<circle cx="${P.p[0].toFixed(1)}" cy="${(P.p[1] - 10).toFixed(1)}" r="13" class="ld"/>`;
  if (x.load === 'roll') ld = `<circle cx="${(P.f[0] + 3).toFixed(1)}" cy="${(P.f[1] + 2).toFixed(1)}" r="6" class="ld"/>`;
  return L(P.p, P.k2, P.f2, 'far') + L(P.s, P.e2, P.w2, x.both ? '' : 'far') + `<line x1="${P.s[0].toFixed(1)}" y1="${P.s[1].toFixed(1)}" x2="${P.p[0].toFixed(1)}" y2="${P.p[1].toFixed(1)}" style="stroke-width:10"/>` + L(P.p, P.k, P.f, '') + `<circle class="hd" cx="${P.h[0].toFixed(1)}" cy="${P.h[1].toFixed(1)}" r="9"/>` + L(P.s, P.e, P.w, '') + ld;
}
const figSVG = k => `<svg class="fig" viewBox="0 0 200 160" data-ex="${k}" aria-hidden="true"><g>${EX[k].pr}</g><g class="fg"${EX[k].dy ? ` transform="translate(0 ${EX[k].dy})"` : ''}></g></svg>`;
(function animLoop() {
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  let last = 0;
  function f(now) {
    requestAnimationFrame(f);
    if (now - last < 33) return; last = now;
    for (const s of document.querySelectorAll('svg.fig')) {
      const r = s.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
      const x = EX[s.dataset.ex]; if (!x) continue;
      const per = x.per || 3000, t = RM.matches ? .5 : (1 - Math.cos(2 * Math.PI * ((now % per) / per))) / 2;
      s.lastChild.innerHTML = figBody(x, pose(x, t));
    }
  }
  requestAnimationFrame(f);
})();
