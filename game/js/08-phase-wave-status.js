
/* === id="noctis-v516-phase-wave-combat" === */
/* =====================================================================
   NOCTIS v5.24 — PHASE, WAVE, SKILL FX, CUTSCENES & REACTIVE AUDIO
   v2: Hook langsung ke Script #25 (buildPlan & spawnWave), ambil alih
   foeAtk agar 32 skill unik & cutscene selalu aktif, HUD badge & kontrol
   cutscenes, & audio reaktif langsung di arena Noctis.
   ===================================================================== */
(function installNoctisV516(){
  if (typeof RIG === 'undefined' || !RIG._priv || !RIG.DEFS) return;

  const BT_PAD = window.__NOCTIS_BT_PAD__ = { x: 0.50, t: 0.38, b: 0.28 };
  const BT_FOOT_PCT = (((BT_PAD.t + 0.95) / (1 + BT_PAD.t + BT_PAD.b)) * 100).toFixed(2) + '%';
  const BT_PAD_IDS = { btP: 1, btF: 1, btSh: 1, btPet: 1 };
  const applyUnitCanvasPad = (u) => {
    if (!u || !u.cv || !BT_PAD_IDS[u.cv.id] || !u.w || !u.h) return;
    u.cv.style.width = Math.round(u.w * (1 + BT_PAD.x * 2)) + 'px';
    u.cv.style.height = Math.round(u.h * (1 + BT_PAD.t + BT_PAD.b)) + 'px';
    u.cv.style.transformOrigin = '50% ' + BT_FOOT_PCT;
  };

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const damp = (a, b, l, dt) => lerp(a, b, 1 - Math.exp(-l * dt));
  const rand = (a, b) => a + Math.random() * (b - a);
  const eo3 = t => 1 - Math.pow(1 - t, 3);
  const eob = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const rom = n => n === 1 ? 'I' : n === 2 ? 'II' : 'III';
  function hexRgba(col, a) {
    if (!col) return 'rgba(255,255,255,' + a + ')';
    if (col.startsWith('rgb')) {
      const m = col.match(/[\d.]+/g);
      if (m && m.length >= 3) return 'rgba(' + m[0] + ',' + m[1] + ',' + m[2] + ',' + a + ')';
    }
    const h = String(col).replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16) || 0;
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  // ---- 1. Install Phase Keyframes ----
  try {
    (function installPhaseKF(){
  const KF = RIG._priv.KF;
  KF.ph_morph = { d: 1.08, k: [
    [0, {}],
    [.24, { dy: 14, lean: .22, hF: [-14, 48], hB: [-18, 44], sh: .5 }],
    [.40, { dy: 16, lean: .26, hF: [-16, 52], hB: [-20, 46], jaw: .6, sh: 1 }],
    [.58, { dy: -22, lean: -.32, hF: [42, -38], hB: [-38, -32], jaw: 1, flash: .9, cast: 1, sh: 1 }],
    [.82, { dy: -6, lean: -.14, hF: [34, -18], hB: [-28, -14], jaw: .6, cast: .7 }],
    [1, {}]
  ]};
  KF.ph_slash = { d: .58, k: [
    [0, {}],
    [.28, { dx: -16, dy: 4, lean: -.24, hF: [-20, -40], hB: [-24, 34], jaw: .4 }],
    [.48, { dx: 48, dy: 6, lean: .48, hF: [64, 18], hB: [-32, 26], tr: 1, jaw: .9 }],
    [.68, { dx: 36, dy: 4, lean: .34, hF: [46, 40], hB: [-20, 32], tr: 1 }],
    [1, {}]
  ]};
  KF.ph_flurry = { d: .86, k: [
    [0, {}],
    [.14, { dx: -10, lean: -.22, hF: [-14, -44], hB: [-18, 36] }],
    [.26, { dx: 40, lean: .42, hF: [60, 12], hB: [-24, 24], tr: 1, jaw: .8 }],
    [.40, { dx: 24, lean: -.16, hF: [26, 46], hB: [56, -24], tr: 1 }],
    [.54, { dx: 48, lean: .46, hF: [62, -16], hB: [-18, 36], tr: 1, jaw: .9 }],
    [.68, { dx: 28, lean: -.12, hF: [-12, -48], hB: [54, 28], tr: 1 }],
    [.82, { dx: 54, lean: .56, hF: [66, 36], hB: [48, 42], tr: 1, flash: .3, jaw: 1 }],
    [1, {}]
  ]};
  KF.ph_blitz = { d: .74, k: [
    [0, {}],
    [.22, { dx: -22, dy: 10, lean: -.28, hF: [-22, 18], hB: [-28, 22], sh: .7 }],
    [.40, { dx: 68, dy: -8, lean: .62, hF: [68, 4], hB: [-38, 18], tr: 1, flash: .25, jaw: 1 }],
    [.58, { dx: 56, dy: 2, lean: .44, hF: [58, 34], hB: [-24, 30], tr: 1 }],
    [.78, { dx: 26, lean: .18, hF: [34, 36] }],
    [1, {}]
  ]};
  KF.ph_slam = { d: .98, k: [
    [0, {}],
    [.20, { dx: -10, dy: 12, lean: .16, hF: [12, 46], hB: [-14, 46] }],
    [.44, { dx: 18, dy: -66, lean: -.32, hF: [-10, -56], hB: [-18, -50], jaw: .9, sh: .5 }],
    [.60, { dx: 54, dy: 10, lean: .60, hF: [60, 44], hB: [48, 48], tr: 1, flash: .45, jaw: 1 }],
    [.80, { dx: 42, dy: 6, lean: .42, hF: [50, 46], hB: [38, 48] }],
    [1, {}]
  ]};
  KF.ph_ult = { d: 1.48, k: [
    [0, {}],
    [.24, { dy: -22, lean: -.28, hF: [28, -52], hB: [-32, -48], cast: 1, jaw: 1, sh: .7 }],
    [.46, { dy: 6, lean: .52, hF: [66, 22], hB: [-26, 20], tr: 1, flash: .4, jaw: 1 }],
    [.62, { dy: -16, lean: -.24, hF: [-16, -54], hB: [56, -34], tr: 1, cast: 1 }],
    [.78, { dy: 10, lean: .62, hF: [68, 38], hB: [54, 44], tr: 1, flash: .55, jaw: 1 }],
    [1, {}]
  ]};
  KF.ph_parry = { d: .30, k: [
    [0, {}],
    [.25, { dx: -6, lean: -.18, hF: [36, -16], hB: [20, -4], cast: .5 }],
    [.75, { dx: -4, lean: -.12, hF: [34, -14], hB: [18, -2], cast: .4 }],
    [1, {}]
  ]};
})();
  } catch (e) { console.warn('[v516] KF init:', e); }

  // ---- 2. Phase Metadata ----
  const NOCTIS_PHASE_STATE = {}; // { [bossId]: 1 | 2 | 3 }
const PHASE_META = {
  goblin: {
    name: 'RAJA GOBLIN KUTUKAN', sub: 'goblin · Penjaga Takhta Terkutuk', elem: 'venom',
    scales: [1.0, 1.28, 1.56],
    tags: ['Penjaga Kumuh', 'Dukun Bara Racun', 'Penguasa Kutukan'],
    cols: ['#ff6a3a', '#b6ff5a', '#ffcc33'],
    moves: {
      basic: { name: 'Hantaman Gada', kf: 'ph_slash', type: 'melee', reach: 170, dmg: 68, sfx: 'eClub', windows: [[.36, .58]] },
      s1: { name: 'Golok Racun Berputar', kf: 'ph_flurry', type: 'flurry', reach: 205, dmg: 52, sfx: 'eClub', windows: [[.22, .34], [.48, .62], [.76, .9]] },
      s2: { name: 'Hujan Spora Beracun', kf: 'roar', type: 'proj', reach: 480, dmg: 64, sfx: 'eSpit', hitSfx: 'eAcid', windows: [[.36, .52]] },
      s3: { name: 'Totem Petir Zamrud', kf: 'ph_slam', type: 'pillar', reach: 520, dmg: 92, sfx: 'eBolt', windows: [[.52, .72]] },
      ult: { name: 'KUTUKAN TAKHTA BUSUK', kf: 'ph_ult', type: 'ult', reach: 620, dmg: 185, sfx: 'ultHit', windows: [[.4, .56], [.72, .88]] }
    },
    tiers: [
      { bloom: 14 },
      { kMul: 1.2, bulkMul: 1.18, bloom: 26, evo: 2, fx: 'venom', weapon: 'sword', armor: true, paul: 8, cape: '#12260f', capeRim: '#b6ff5a', capeLen: 95, acc: { crown: '#b6ff5a' }, pal: { rim: '#b6ff5a', eye: '#ffff88' }, blade: '#9eff6a' },
      { kMul: 1.4, bulkMul: 1.32, bloom: 38, evo: 4, fx: 'venom', weapon: 'great', weaponB: 'club', armor: true, paul: 14, paulSpike: true, cape: '#0c1a0a', capeRim: '#ffcc33', capeLen: 145, tatter: true, core: '#b6ff5a', acc: { crown: '#ffcc33', horns: '#b6ff5a' }, pal: { rim: '#ffcc33', eye: '#ff5233' }, blade: '#b6ff5a' }
    ]
  },
  wolf: {
    name: 'FENRIR BESI', sub: 'wolf · Penjaga Ambang Beku', elem: 'frost',
    scales: [1.0, 1.26, 1.52],
    tags: ['Serigala Rantai', 'Taring Badai Besi', 'Alpha Neraka Beku'],
    cols: ['#ff3b3b', '#7fd3ff', '#ff1e3c'],
    moves: {
      basic: { name: 'Terkaman Rahang', kf: 'ph_blitz', type: 'lunge', reach: 205, dmg: 76, sfx: 'eBite', windows: [[.32, .56]] },
      s1: { name: 'Cakar Rantai Ganda', kf: 'ph_flurry', type: 'flurry', reach: 225, dmg: 56, sfx: 'eBite', windows: [[.2, .34], [.48, .64]] },
      s2: { name: 'Napas Pecahan Es', kf: 'roar', type: 'beam', reach: 500, dmg: 72, sfx: 'eIce', windows: [[.34, .72]] },
      s3: { name: 'Lolongan Belah Langit', kf: 'roar', type: 'aoe', reach: 330, dmg: 94, sfx: 'eHowl', windows: [[.38, .66]] },
      ult: { name: 'TARING MUSIM DINGIN', kf: 'ph_ult', type: 'ult', reach: 620, dmg: 195, sfx: 'ultHit', windows: [[.38, .54], [.7, .88]] }
    },
    tiers: [
      { bloom: 14 },
      { kMul: 1.22, bloom: 28, evo: 2, fx: 'frost', pal: { b2: '#3b4f6e', metal: '#cfe8ff', rim: '#7fd3ff', eye: '#ff3b5c' } },
      { kMul: 1.44, bloom: 40, evo: 4, fx: 'frost', pal: { b1: '#0a0714', b2: '#2d1c3d', metal: '#eafcff', rim: '#ff3b5c', eye: '#ffffff' } }
    ]
  },
  kasaka: {
    name: 'VIPERA INGATAN', sub: 'kasaka · Ular Raksasa Terowongan', elem: 'venom',
    scales: [1.0, 1.24, 1.50],
    tags: ['Ular Sumur', 'Taring Bisa Ganda', 'Leviathan Racun'],
    cols: ['#5affc8', '#00f5c4', '#c084fc'],
    moves: {
      basic: { name: 'Patukan Taring', kf: 'ph_blitz', type: 'lunge', reach: 215, dmg: 74, sfx: 'eBite', windows: [[.32, .54]] },
      s1: { name: 'Cambuk Ekor Spiral', kf: 'ph_flurry', type: 'flurry', reach: 235, dmg: 52, sfx: 'eBite', windows: [[.2, .34], [.48, .62], [.76, .9]] },
      s2: { name: 'Semburan Bisa Asam', kf: 'roar', type: 'proj', reach: 520, dmg: 68, sfx: 'eSpit', hitSfx: 'eAcid', windows: [[.34, .54]] },
      s3: { name: 'Belitan Vortex', kf: 'ph_slam', type: 'aoe', reach: 310, dmg: 96, sfx: 'eAcid', windows: [[.48, .72]] },
      ult: { name: 'PUSARAN BISA ABADI', kf: 'ph_ult', type: 'ult', reach: 640, dmg: 205, sfx: 'ultHit', windows: [[.4, .56], [.7, .88]] }
    },
    tiers: [
      { bloom: 14 },
      { kMul: 1.2, bloom: 26, evo: 2, fx: 'venom', pal: { b2: '#0f766e', rim: '#00f5c4', eye: '#c084fc', belly: '#b6ff5a' } },
      { kMul: 1.4, bloom: 40, evo: 4, fx: 'venom', pal: { b1: '#140826', b2: '#1e3a5f', rim: '#c084fc', eye: '#ff3b8e', belly: '#5affc8' } }
    ]
  },
  orc: {
    name: 'GOR-THAK', sub: 'orc · Panglima Orc Vulkanik', elem: 'fire',
    scales: [1.0, 1.24, 1.48],
    tags: ['Panglima Perang', 'Kapak Bara Kembar', 'Titan Magma Murka'],
    cols: ['#ff5a2a', '#ff3b1f', '#ffcc33'],
    moves: {
      basic: { name: 'Hantaman Kapak', kf: 'ph_slash', type: 'melee', reach: 190, dmg: 88, sfx: 'eClub', windows: [[.38, .62]] },
      s1: { name: 'Putaran Kapak Kembar', kf: 'ph_flurry', type: 'flurry', reach: 220, dmg: 64, sfx: 'eClub', windows: [[.22, .36], [.48, .64], [.76, .9]] },
      s2: { name: 'Belahan Tanah Lahar', kf: 'ph_slam', type: 'wave', reach: 520, dmg: 86, sfx: 'eSlam', windows: [[.52, .82]] },
      s3: { name: 'Lompatan Meteor', kf: 'ph_slam', type: 'slam', reach: 300, dmg: 112, sfx: 'eSlam', windows: [[.54, .76]] },
      ult: { name: 'BELAHAN GUNUNG BERAPI', kf: 'ph_ult', type: 'ult', reach: 640, dmg: 225, sfx: 'ultHit', windows: [[.42, .56], [.72, .88]] }
    },
    tiers: [
      { bloom: 14 },
      { kMul: 1.18, bulkMul: 1.18, bloom: 28, evo: 2, fx: 'fire', armor: true, weaponB: 'axe', paul: 14, paulSpike: true, cape: '#3a0a06', capeRim: '#ff5a2a', capeLen: 115, core: '#ff5a2a', pal: { rim: '#ff3b1f', eye: '#ffd24d', skin: '#4f3a2a' } },
      { kMul: 1.34, bulkMul: 1.32, bloom: 42, evo: 4, fx: 'fire', armor: true, weaponB: 'axe', paul: 16, paulSpike: true, cape: '#240404', capeRim: '#ffcc33', capeLen: 145, tatter: true, acc: { crown: '#ffcc33', horns: '#ff3b1f' }, core: '#ffcc33', pal: { b1: '#1a0404', b2: '#5a1a10', rim: '#ffcc33', eye: '#ffffff', skin: '#3b1e14' }, blade: '#ffcc33' }
    ]
  },
  baran: {
    name: 'BARZUL', sub: 'baran · Raja Iblis Kastil Abu', elem: 'hellfire',
    scales: [1.0, 1.24, 1.48],
    tags: ['Pangeran Abu', 'Raja Sayap Neraka', 'Penguasa Gerhana'],
    cols: ['#ff4a1f', '#ff2a55', '#ffcc33'],
    moves: {
      basic: { name: 'Tebasan Tongkat Bara', kf: 'ph_slash', type: 'melee', reach: 205, dmg: 86, sfx: 'eFire', windows: [[.36, .58]] },
      s1: { name: 'Badai Bilah Iblis', kf: 'ph_flurry', type: 'flurry', reach: 235, dmg: 62, sfx: 'eFire', windows: [[.2, .34], [.48, .62], [.76, .9]] },
      s2: { name: 'Pilar Petir Neraka', kf: 'roar', type: 'pillar', reach: 540, dmg: 96, sfx: 'eBolt', windows: [[.44, .68]] },
      s3: { name: 'Gelombang Api Takhta', kf: 'ph_slam', type: 'wave', reach: 560, dmg: 104, sfx: 'eFire', windows: [[.52, .82]] },
      ult: { name: 'GERHANA TAKHTA IBLIS', kf: 'ph_ult', type: 'ult', reach: 660, dmg: 235, sfx: 'ultHit', windows: [[.4, .56], [.72, .88]] }
    },
    tiers: [
      { bloom: 18 },
      { kMul: 1.18, bulkMul: 1.15, bloom: 32, evo: 2, fx: 'fire', weapon: 'great', weaponB: 'sword', paul: 13, capeRim: '#ff2a55', core: '#ff2a55', pal: { rim: '#ff2a55', eye: '#ffea5c' }, blade: '#ff2a55' },
      { kMul: 1.32, bulkMul: 1.28, bloom: 46, evo: 4, fx: 'fire', weapon: 'great', weaponB: 'scepter', paul: 15, capeRim: '#ffcc33', acc: { crown: '#ffcc33' }, core: '#ffcc33', pal: { b1: '#140208', b2: '#580c1a', rim: '#ffcc33', eye: '#fff7d1' }, blade: '#ffcc33' }
    ]
  },
  frost: {
    name: 'RAKSASA ES KUNO', sub: 'frost · Penguasa Gerbang Karmin', elem: 'ice',
    scales: [1.0, 1.22, 1.44],
    tags: ['Penjaga Glasier', 'Pilar Aurora', 'Monark Katedral Beku'],
    cols: ['#bfeaff', '#38bdf8', '#c084fc'],
    moves: {
      basic: { name: 'Pukulan Glasier', kf: 'ph_slash', type: 'melee', reach: 205, dmg: 92, sfx: 'eSlam', windows: [[.38, .62]] },
      s1: { name: 'Hantaman Gema Es', kf: 'ph_slam', type: 'slam', reach: 275, dmg: 94, sfx: 'eIce', windows: [[.5, .74]] },
      s2: { name: 'Sinar Prisma Aurora', kf: 'roar', type: 'beam', reach: 560, dmg: 82, sfx: 'eIce', windows: [[.36, .74]] },
      s3: { name: 'Tombak Kristal Hujan', kf: 'roar', type: 'pillar', reach: 540, dmg: 98, sfx: 'eIce', windows: [[.44, .7]] },
      ult: { name: 'KATEDRAL BEKU', kf: 'ph_ult', type: 'ult', reach: 660, dmg: 230, sfx: 'ultHit', windows: [[.42, .58], [.72, .88]] }
    },
    tiers: [
      { bloom: 16 },
      { kMul: 1.16, bulkMul: 1.14, bloom: 30, evo: 2, fx: 'frost', armor: true, paul: 15, core: '#7dd3fc', cape: '#0c2340', capeRim: '#7dd3fc', capeLen: 120, pal: { rim: '#38bdf8', eye: '#e0f2fe' } },
      { kMul: 1.28, bulkMul: 1.25, bloom: 44, evo: 4, fx: 'frost', armor: true, paul: 17, wings: 'shadow', core: '#c084fc', acc: { crown: '#e0f2fe' }, cape: '#12183a', capeRim: '#c084fc', capeLen: 150, pal: { b1: '#0b1630', b2: '#6ab6e6', rim: '#c084fc', eye: '#ff52d9' } }
    ]
  },
  antqueen: {
    name: 'RATU KAWANAN', sub: 'antqueen · Induk Bawah Karang', elem: 'swarm',
    scales: [1.0, 1.24, 1.50],
    tags: ['Ratu Karapas', 'Induk Sayap Bara', 'Maharani Gerhana'],
    cols: ['#ff6a2a', '#f43f5e', '#e879f9'],
    moves: {
      basic: { name: 'Sabetan Sabit', kf: 'ph_slash', type: 'melee', reach: 185, dmg: 76, sfx: 'eScreech', windows: [[.34, .56]] },
      s1: { name: 'Rentetan Sabit Kilat', kf: 'ph_flurry', type: 'flurry', reach: 215, dmg: 54, sfx: 'eScreech', windows: [[.2, .32], [.46, .58], [.74, .88]] },
      s2: { name: 'Tembakan Asam Emas', kf: 'roar', type: 'proj', reach: 520, dmg: 70, sfx: 'eSpit', hitSfx: 'eAcid', windows: [[.34, .54]] },
      s3: { name: 'Gelombang Kawanan', kf: 'ph_slam', type: 'wave', reach: 540, dmg: 94, sfx: 'eScreech', windows: [[.5, .8]] },
      ult: { name: 'GERHANA SERANGGA', kf: 'ph_ult', type: 'ult', reach: 640, dmg: 220, sfx: 'ultHit', windows: [[.4, .56], [.7, .88]] }
    },
    tiers: [
      { bloom: 14 },
      { kMul: 1.18, bulkMul: 1.15, bloom: 28, evo: 2, fx: 'fire', claws: '#ffb02e', pal: { b2: '#881337', rim: '#f43f5e', eye: '#ffe66d' } },
      { kMul: 1.34, bulkMul: 1.26, bloom: 42, evo: 4, fx: 'shadow', claws: '#ffd6ff', acc: { crown: '#ffcc33' }, core: '#e879f9', pal: { b1: '#120519', b2: '#5b145c', rim: '#e879f9', eye: '#ff2e63' } }
    ]
  },
  boss_igris: {
    name: 'VARGO', sub: 'boss_igris · Ksatria Merah Terakhir', elem: 'blood',
    scales: [1.0, 1.24, 1.50],
    tags: ['Penjaga Takhta', 'Ksatria Darah', 'Sovereign Bulan Darah'],
    cols: ['#ff3355', '#ff1e3c', '#ff5ec8'],
    moves: {
      basic: { name: 'Tebasan Pedang Merah', kf: 'ph_slash', type: 'melee', reach: 205, dmg: 84, sfx: 'eClub', windows: [[.34, .56]] },
      s1: { name: 'Kilat Lima Tebasan', kf: 'ph_flurry', type: 'flurry', reach: 240, dmg: 52, sfx: 'eClub', windows: [[.18, .3], [.38, .5], [.58, .7], [.78, .9]] },
      s2: { name: 'Sabit Bulan Darah', kf: 'ph_slam', type: 'wave', reach: 560, dmg: 88, sfx: 'eSlam', windows: [[.5, .82]] },
      s3: { name: 'Tusukan Blink Bayangan', kf: 'ph_blitz', type: 'lunge', reach: 330, dmg: 106, sfx: 'eClub', windows: [[.32, .56]] },
      ult: { name: 'TEBASAN BULAN DARAH', kf: 'ph_ult', type: 'ult', reach: 680, dmg: 245, sfx: 'ultHit', windows: [[.42, .56], [.72, .88]] }
    },
    tiers: [
      { bloom: 18 },
      { kMul: 1.18, bulkMul: 1.12, bloom: 32, evo: 2, fx: 'fire', paul: 12, weaponB: 'sword', capeRim: '#ffcc33', capeLen: 145, core: '#ff1e3c', pal: { rim: '#ff1e3c', eye: '#ffcc33' }, blade: '#ff1e3c' },
      { kMul: 1.32, bulkMul: 1.24, bloom: 46, evo: 4, fx: 'shadow', wings: 'shadow', paul: 14, weaponB: 'sword', cape: '#2a0414', capeRim: '#ff5ec8', capeLen: 165, acc: { crown: '#ffcc33' }, core: '#ffffff', pal: { b1: '#0a020a', b2: '#5a081e', rim: '#ff003c', eye: '#ffffff' }, blade: '#ffffff' }
    ]
  }
};

  const GATE_BOSS_IDS = ['goblin', 'wolf', 'kasaka', 'orc', 'baran', 'frost', 'antqueen'];
  const CH_BOSS_IDS = ['goblin', 'wolf', 'kasaka', 'boss_igris', 'baran', 'frost', 'antqueen'];
  function fkToBossId(fk) {
    if (!fk) return null;
    if (PHASE_META[fk]) return fk;
    const mb = /^bs_(\d+)$/.exec(fk);
    if (mb) return GATE_BOSS_IDS[+mb[1]] || null;
    const me = /^el_(\d+)$/.exec(fk);
    if (me) return GATE_BOSS_IDS[+me[1]] || null;
    const mc = /^rm_ch(\d+)$/.exec(fk);
    if (mc) return CH_BOSS_IDS[+mc[1] - 1] || null;
    return null;
  }
  function fkToWaveInfo(fk) {
    const m = /^kr_(\d+)_(\d+)$/.exec(fk || '');
    if (!m) return null;
    const gi = +m[1], wi = +m[2];
    const gateId = GATE_BOSS_IDS[gi] || (gi === 7 ? 'boss_igris' : 'goblin');
    return { gi, wi, gateId, wv: window.NOCTIS_KROCO_WAVES ? window.NOCTIS_KROCO_WAVES.get(gateId, wi) : null };
  }

  // ---- 3. Snapshot raw unwrapped RIG.DEFS BEFORE wrapping! ----
  const origDefs = window.NOCTIS_ORIG_DEFS = window.NOCTIS_ORIG_DEFS || {};
  const { rgba, glow } = RIG._priv;
  const wrapTargets = Object.keys(PHASE_META);
  for (let i = 0; i < 7; i++) wrapTargets.push('bs_' + i, 'el_' + i);
  for (let i = 1; i <= 7; i++) wrapTargets.push('rm_ch' + i);
  wrapTargets.forEach(rigId => {
    if (!RIG.DEFS[rigId]) return;
    if (!origDefs[rigId]) origDefs[rigId] = RIG.DEFS[rigId];
    const bossId = fkToBossId(rigId);
    if (!bossId || !PHASE_META[bossId]) return;
    RIG.DEFS[rigId] = function(o) {
      const baseRaw = origDefs[rigId];
      const base = typeof baseRaw === 'function' ? baseRaw(o) : baseRaw;
      if (!base) return base;
      const meta = PHASE_META[bossId];
      const ph = Math.max(1, Math.min(3, (o && o.phase) || NOCTIS_PHASE_STATE[rigId] || NOCTIS_PHASE_STATE[bossId] || 1));
      const tier = meta.tiers[ph - 1] || {};
      const pal = Object.assign({}, base.pal, tier.pal || {});
      const acc = Object.assign({}, base.acc || {}, tier.acc || {});
      return Object.assign({}, base, tier, {
        pal, acc,
        k: (base.k || 1) * (tier.kMul || 1),
        bulk: (base.bulk || 1) * (tier.bulkMul || 1),
        drawBack(c, t, m, A, cf) {
          if (typeof base.drawBack === 'function') base.drawBack(c, t, m, A, cf);
          // Oversized Phase 2/3 halos, rune rings & floating relics render on fullscreen #btAuraV517 (zero box clipping!)
          if (m && m.cv && m.cv.id === 'btF') return;
          const rim = (cf && cf.pal && cf.pal.rim) || meta.cols[ph - 1];
          const cy = -((cf && cf.h) || 200) * 0.45;
          if (ph >= 2) {
            c.save();
            c.translate(0, cy);
            glow(c, 0, 0, 118 + ph * 30, rim, 0.25 + (ph - 1) * 0.1 + Math.sin(t * 4) * 0.05);
            c.save();
            c.rotate(t * (ph === 3 ? 1.25 : 0.65));
            c.globalCompositeOperation = 'lighter';
            c.strokeStyle = rgba(rim, ph === 3 ? 0.78 : 0.5);
            c.lineWidth = ph === 3 ? 2.8 : 2;
            const r = 74 + ph * 18;
            c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
            c.setLineDash([12, 10]);
            c.beginPath(); c.arc(0, 0, r * 1.15, 0, Math.PI * 2); c.stroke();
            c.setLineDash([]);
            c.restore();
            if (ph === 3) {
              const n = bossId === 'boss_igris' ? 6 : 5;
              c.globalCompositeOperation = 'lighter';
              for (let i = 0; i < n; i++) {
                const a = (i / n) * Math.PI * 1.3 - Math.PI * 1.15 + Math.sin(t * 2.5 + i) * 0.09;
                const rx = Math.cos(a) * 114, ry = Math.sin(a) * 94 - 12;
                c.save(); c.translate(rx, ry); c.rotate(a + Math.PI * 0.5);
                c.fillStyle = bossId === 'boss_igris' ? '#ffffff' : rim;
                c.beginPath();
                if (bossId === 'boss_igris') { c.moveTo(0, -34); c.lineTo(5, 8); c.lineTo(0, 18); c.lineTo(-5, 8); }
                else { c.moveTo(0, -22); c.lineTo(10, 0); c.lineTo(0, 16); c.lineTo(-10, 0); }
                c.closePath(); c.fill();
                c.restore();
              }
            }
            c.restore();
          }
        }
      });
    };
  });

  // ---- 4. Register 24 Unique 3-Wave Kroco Rigs (kr_0_0 .. kr_7_2) ----
  window.NOCTIS_KROCO_WAVES = (function(){
  const { rgba, glow } = RIG._priv;
  const P = (b1,b2,rim,eye,metal,metal2) => ({ b1, b2, metal: metal || b2, metal2: metal2 || rim, rim, eye, back: '#04020a' });
  const sp = (b, o) => Object.assign({}, b, o);
  const hum = (base, k, o) => sp(base, Object.assign({ k, h: Math.round(205 * k + 14), w: Math.round(150 * k + 70) }, o));

  const B = id => {
    const raw = (window.NOCTIS_ORIG_DEFS && window.NOCTIS_ORIG_DEFS[id]) || RIG.DEFS[id];
    return typeof raw === 'function' ? raw({ phase: 1 }) : raw;
  };
  const WAVES = {
    goblin: [
      { key: 'kr_0_0', name: 'Goblin Pengintai', role: 'SCOUT', entry: 'dash', hp: 3200, scale: 0.90, col: '#b6ff5a', fxMove: 's1',
        rig: () => sp(hum(B('goblin'), 0.68, { weapon: 'dagger', weaponB: 'dagger', wOffB: -1.1, armor: false, paul: 0, belt: '#3a2412', acc: { scarf: '#82ff3c' }, pal: P('#10220c', '#69a242', '#b6ff5a', '#ffe14d') }), { h: 158, w: 132 }),
        moves: { basic: { name: 'Tusuk Belati', kf: 'ph_slash', type: 'melee', dmg: 46, sfx: 'eClub', windows: [[.28, .48]] }, s1: { name: 'Golok Racun Cepat', kf: 'ph_flurry', type: 'flurry', dmg: 42, sfx: 'eClub', windows: [[.18, .32], [.44, .58]] } } },
      { key: 'kr_0_1', name: 'Goblin Dukun', role: 'RANGED', entry: 'portal', hp: 4100, scale: 1.0, col: '#c084fc', fxMove: 's2',
        rig: () => hum(B('goblin'), 0.80, { weapon: 'staff', cape: '#2a0f44', cape2: '#090314', capeRim: '#b6ff5a', capeLen: 105, tatter: true, fx: 'venom', acc: { hood: '#1e1033', mask: '#7aa84a' }, pal: P('#160a24', '#4a6b35', '#c084fc', '#b6ff5a', '#3b1c5a', '#b6ff5a') }),
        moves: { basic: { name: 'Sabetan Tongkat', kf: 'ph_slash', type: 'melee', dmg: 48, sfx: 'eClub', windows: [[.32, .52]] }, s2: { name: 'Mortar Spora', kf: 'roar', type: 'proj', dmg: 58, sfx: 'eSpit', windows: [[.32, .5]] }, s3: { name: 'Totem Kutukan', kf: 'ph_slam', type: 'pillar', dmg: 76, sfx: 'eBolt', windows: [[.46, .66]] } } },
      { key: 'kr_0_2', name: 'Goblin Algojo', role: 'BRUTE', entry: 'slam', hp: 6200, scale: 1.15, col: '#ff6a3a', fxMove: 's3',
        rig: () => hum(B('goblin'), 0.96, { bulk: 1.68, weapon: 'great', armor: true, paul: 11, paulSpike: true, cape: '#3a0a0a', cape2: '#0a0202', capeRim: '#ff6a3a', capeLen: 110, acc: { horns: '#1a0a06', visor: '#ff6a3a' }, pal: P('#121a0a', '#466a28', '#ff6a3a', '#ffcc33', '#3a3230', '#ff8a4a') }),
        moves: { basic: { name: 'Hantam Algojo', kf: 'ph_slash', type: 'melee', dmg: 74, sfx: 'eClub', windows: [[.34, .56]] }, s1: { name: 'Lempar Golok Berat', kf: 'ph_flurry', type: 'flurry', dmg: 60, sfx: 'eClub', windows: [[.22, .38], [.5, .66]] }, s3: { name: 'Palu Petir Busuk', kf: 'ph_slam', type: 'pillar', dmg: 92, sfx: 'eBolt', windows: [[.48, .7]] } } }
    ],
    wolf: [
      { key: 'kr_1_0', name: 'Anak Serigala Besi', role: 'SCOUT', entry: 'dash', hp: 3500, scale: 0.90, col: '#9fb4c8', fxMove: 's1',
        rig: () => sp(B('wolf'), { k: 0.86, pal: P('#14171e', '#8b95a8', '#cfe8ff', '#ffe66d', '#b0bac8') }),
        moves: { basic: { name: 'Gigitan Kilat', kf: 'ph_blitz', type: 'lunge', dmg: 50, sfx: 'eBite', windows: [[.28, .5]] }, s1: { name: 'Cakar Rantai', kf: 'ph_flurry', type: 'flurry', dmg: 44, sfx: 'eBite', windows: [[.18, .34], [.44, .6]] } } },
      { key: 'kr_1_1', name: 'Serigala Embun', role: 'RANGED', entry: 'portal', hp: 4600, scale: 1.02, col: '#38bdf8', fxMove: 's2',
        rig: () => sp(B('wolf'), { k: 1.02, fx: 'frost', pal: P('#081e30', '#4f8cb8', '#7dd3fc', '#ffffff', '#cfe8ff') }),
        moves: { basic: { name: 'Terkaman Dingin', kf: 'ph_blitz', type: 'lunge', dmg: 56, sfx: 'eBite', windows: [[.3, .52]] }, s2: { name: 'Napas Pecahan Es', kf: 'roar', type: 'beam', dmg: 64, sfx: 'eIce', windows: [[.3, .66]] }, s3: { name: 'Duri Es Berantai', kf: 'roar', type: 'aoe', dmg: 76, sfx: 'eHowl', windows: [[.34, .62]] } } },
      { key: 'kr_1_2', name: 'Alfa Pemburu', role: 'BRUTE', entry: 'slam', hp: 6800, scale: 1.16, col: '#ff3b5c', fxMove: 's3',
        rig: () => hum(B('orc'), 0.96, { head: 'bear', claws: '#ffd0d0', weapon: null, skinHands: '#5a6272', bulk: 1.56, paulSpike: true, paul: 10, cape: '#10141c', capeRim: '#ff3b5c', capeLen: 105, tatter: true, fx: 'red', acc: { crown: '#9fb4c8' }, pal: P('#12151e', '#4c5468', '#ff3b5c', '#ff5050', '#8b95a8', '#ffd0d0') }),
        moves: { basic: { name: 'Cabik Alfa', kf: 'ph_blitz', type: 'lunge', dmg: 76, sfx: 'eBite', windows: [[.3, .54]] }, s1: { name: 'Amuk Rantai Besi', kf: 'ph_flurry', type: 'flurry', dmg: 62, sfx: 'eBite', windows: [[.18, .34], [.44, .6]] }, s3: { name: 'Lolongan Belah', kf: 'roar', type: 'aoe', dmg: 92, sfx: 'eHowl', windows: [[.34, .64]] } } }
    ],
    kasaka: [
      { key: 'kr_2_0', name: 'Ular Pasir Muda', role: 'SCOUT', entry: 'dash', hp: 3800, scale: 0.88, col: '#9aff6a', fxMove: 's1',
        rig: () => sp(B('kasaka'), { evo: 0, k: 0.86, pal: Object.assign(P('#0a1f14', '#4a9a52', '#9aff6a', '#ffe14d'), { belly: '#e8f6b0' }) }),
        moves: { basic: { name: 'Patukan Gesit', kf: 'ph_blitz', type: 'lunge', dmg: 52, sfx: 'eBite', windows: [[.28, .5]] }, s1: { name: 'Cambuk Ekor', kf: 'ph_flurry', type: 'flurry', dmg: 44, sfx: 'eBite', windows: [[.2, .34], [.46, .6]] } } },
      { key: 'kr_2_1', name: 'Vipera Asam', role: 'RANGED', entry: 'portal', hp: 5000, scale: 1.0, col: '#00f5c4', fxMove: 's2',
        rig: () => sp(B('kasaka'), { evo: 1, fx: 'venom', pal: Object.assign(P('#041c18', '#1d8a72', '#00f5c4', '#ffe14d'), { belly: '#b6ff5a' }) }),
        moves: { basic: { name: 'Taring Beracun', kf: 'ph_blitz', type: 'lunge', dmg: 58, sfx: 'eBite', windows: [[.3, .52]] }, s2: { name: 'Semburan Asam', kf: 'roar', type: 'proj', dmg: 68, sfx: 'eSpit', windows: [[.32, .52]] }, s3: { name: 'Belitan Vortex', kf: 'ph_slam', type: 'aoe', dmg: 82, sfx: 'eAcid', windows: [[.44, .68]] } } },
      { key: 'kr_2_2', name: 'Kobra Penjaga', role: 'BRUTE', entry: 'slam', hp: 7200, scale: 1.16, col: '#c084fc', fxMove: 's3',
        rig: () => sp(B('kasaka'), { evo: 2, h: 255, w: 255, fx: 'venom', pal: Object.assign(P('#0e061a', '#265c52', '#c084fc', '#ff3b8e', '#d8f0b0', '#c084fc'), { belly: '#d8f0b0' }) }),
        moves: { basic: { name: 'Hantam Kobra', kf: 'ph_blitz', type: 'lunge', dmg: 76, sfx: 'eBite', windows: [[.3, .52]] }, s1: { name: 'Cambuk Kembar', kf: 'ph_flurry', type: 'flurry', dmg: 62, sfx: 'eAcid', windows: [[.2, .34], [.48, .64]] }, s3: { name: 'Pusaran Racun', kf: 'ph_slam', type: 'aoe', dmg: 96, sfx: 'eAcid', windows: [[.44, .7]] } } }
    ],
    orc: [
      { key: 'kr_3_0', name: 'Orc Perampok', role: 'SCOUT', entry: 'dash', hp: 4600, scale: 0.90, col: '#ff7a3a', fxMove: 's1',
        rig: () => hum(B('orc'), 0.72, { weapon: 'club', armor: false, paul: 0, paulSpike: false, acc: { scarf: '#ff5a2a' }, pal: P('#1a2414', '#6f8a3f', '#ff7a3a', '#ff2a2a') }),
        moves: { basic: { name: 'Pukul Gada', kf: 'ph_slash', type: 'melee', dmg: 60, sfx: 'eClub', windows: [[.32, .54]] }, s1: { name: 'Putar Kapak', kf: 'ph_flurry', type: 'flurry', dmg: 52, sfx: 'eClub', windows: [[.2, .36], [.48, .64]] } } },
      { key: 'kr_3_1', name: 'Orc Dukun Bara', role: 'RANGED', entry: 'portal', hp: 5800, scale: 1.02, col: '#ff4d2e', fxMove: 's2',
        rig: () => hum(B('orc'), 0.86, { weapon: 'axe', fx: 'fire', cape: '#3a1004', capeRim: '#ffcc33', capeLen: 105, tatter: true, acc: { mask: '#ff4d2e', hood: '#240a04' }, pal: P('#1c0c06', '#6b4a2a', '#ff4d2e', '#fde047') }),
        moves: { basic: { name: 'Tebas Bara', kf: 'ph_slash', type: 'melee', dmg: 66, sfx: 'eClub', windows: [[.34, .56]] }, s2: { name: 'Retakan Lahar', kf: 'ph_slam', type: 'wave', dmg: 76, sfx: 'eSlam', windows: [[.48, .76]] }, s3: { name: 'Hujan Meteor', kf: 'ph_slam', type: 'slam', dmg: 92, sfx: 'eSlam', windows: [[.5, .74]] } } },
      { key: 'kr_3_2', name: 'Orc Benteng', role: 'BRUTE', entry: 'slam', hp: 8200, scale: 1.20, col: '#fde047', fxMove: 's3',
        rig: () => hum(B('orc'), 1.02, { weapon: 'axe', armor: true, shield: true, bulk: 1.75, paul: 13, paulSpike: true, cape: '#2a0a06', capeRim: '#ff3d00', capeLen: 118, acc: { horns: '#1a0a04' }, pal: P('#120c06', '#46602a', '#fde047', '#ff3d00', '#3a3230', '#ff8a4a') }),
        moves: { basic: { name: 'Hantam Benteng', kf: 'ph_slash', type: 'melee', dmg: 84, sfx: 'eClub', windows: [[.34, .58]] }, s1: { name: 'Roda Kapak Api', kf: 'ph_flurry', type: 'flurry', dmg: 68, sfx: 'eClub', windows: [[.2, .36], [.48, .64]] }, s3: { name: 'Gempa Vulkanik', kf: 'ph_slam', type: 'slam', dmg: 108, sfx: 'eSlam', windows: [[.48, .74]] } } }
    ],
    baran: [
      { key: 'kr_4_0', name: 'Imp Api', role: 'SCOUT', entry: 'dash', hp: 4800, scale: 0.90, col: '#ffcc33', fxMove: 's1',
        rig: () => hum(B('baran'), 0.70, { weapon: null, cape: null, wings: 'bat', wingCol: '#5a1a08', armor: false, paul: 0, paulSpike: false, pal: P('#2a0a04', '#c04a1a', '#ffcc33', '#fff0a0', '#6a2a0a', '#ffcc33') }),
        moves: { basic: { name: 'Cakar Bara', kf: 'ph_slash', type: 'melee', dmg: 62, sfx: 'eFire', windows: [[.28, .48]] }, s1: { name: 'Sabit Neraka', kf: 'ph_flurry', type: 'flurry', dmg: 54, sfx: 'eFire', windows: [[.18, .32], [.44, .58]] } } },
      { key: 'kr_4_1', name: 'Penyihir Abu', role: 'RANGED', entry: 'portal', hp: 6200, scale: 1.02, col: '#ff2a55', fxMove: 's2',
        rig: () => hum(B('baran'), 0.90, { weapon: 'scepter', wings: 'bat', wingCol: '#3a0414', cape: '#24040e', capeRim: '#ff2a55', capeLen: 120, fx: 'fire', acc: { hood: '#1a020a', visor: '#ffcc33' }, pal: P('#140208', '#520c1a', '#ff2a55', '#ffcc33') }),
        moves: { basic: { name: 'Pukul Tongkat', kf: 'ph_slash', type: 'melee', dmg: 66, sfx: 'eFire', windows: [[.32, .54]] }, s2: { name: 'Segel Petir', kf: 'roar', type: 'pillar', dmg: 84, sfx: 'eBolt', windows: [[.4, .64]] }, s3: { name: 'Dinding Api', kf: 'ph_slam', type: 'wave', dmg: 92, sfx: 'eFire', windows: [[.48, .76]] } } },
      { key: 'kr_4_2', name: 'Ksatria Bara', role: 'BRUTE', entry: 'slam', hp: 8600, scale: 1.18, col: '#ff5e1f', fxMove: 's3',
        rig: () => hum(B('baran'), 1.04, { weapon: 'sword', armor: true, shield: true, paul: 12, paulSpike: true, wings: 'bat', wingCol: '#4a0a12', fx: 'fire', acc: { crown: '#ffcc33' }, pal: P('#120406', '#5a1018', '#ff5e1f', '#ffd24d', '#2a0c10', '#ffcc33') }),
        moves: { basic: { name: 'Tebas Ksatria', kf: 'ph_slash', type: 'melee', dmg: 86, sfx: 'eFire', windows: [[.34, .56]] }, s1: { name: 'Bilah Iblis', kf: 'ph_flurry', type: 'flurry', dmg: 70, sfx: 'eFire', windows: [[.2, .34], [.46, .6]] }, s3: { name: 'Gelombang Takhta', kf: 'ph_slam', type: 'wave', dmg: 108, sfx: 'eFire', windows: [[.48, .78]] } } }
    ],
    frost: [
      { key: 'kr_5_0', name: 'Roh Es Kecil', role: 'SCOUT', entry: 'dash', hp: 4600, scale: 0.92, col: '#7dd3fc', fxMove: 's1',
        rig: () => sp(RIG.DEFS.pet_orb({ evo: 0 }), { ground: 'red', fx: 'frost', pal: P('#0a2a4a', '#bfeaff', '#7fe0ff', '#ffffff', '#ffffff') }),
        moves: { basic: { name: 'Tabrakan Dingin', kf: 'ph_slash', type: 'melee', dmg: 58, sfx: 'eIce', windows: [[.3, .52]] }, s1: { name: 'Duri Es Tajam', kf: 'ph_slam', type: 'slam', dmg: 64, sfx: 'eIce', windows: [[.42, .68]] } } },
      { key: 'kr_5_1', name: 'Prisma Kristal', role: 'RANGED', entry: 'portal', hp: 6200, scale: 1.04, col: '#c084fc', fxMove: 's2',
        rig: () => sp(RIG.DEFS.pet_orb({ evo: 2 }), { ground: 'red', fx: 'frost', pal: P('#140d34', '#c084fc', '#7dd3fc', '#ffffff', '#e0f2fe') }),
        moves: { basic: { name: 'Pecahan Prisma', kf: 'ph_slash', type: 'melee', dmg: 64, sfx: 'eIce', windows: [[.32, .54]] }, s2: { name: 'Sinar Aurora', kf: 'roar', type: 'beam', dmg: 78, sfx: 'eIce', windows: [[.32, .7]] }, s3: { name: 'Hujan Tombak Es', kf: 'roar', type: 'pillar', dmg: 92, sfx: 'eIce', windows: [[.4, .68]] } } },
      { key: 'kr_5_2', name: 'Golem Pengawal Es', role: 'BRUTE', entry: 'slam', hp: 8800, scale: 1.18, col: '#e0f2fe', fxMove: 's3',
        rig: () => hum(B('frost'), 0.98, { head: 'helm', helmT: 'iron', armor: true, weapon: 'icecl', shield: true, paul: 12, paulSpike: true, fx: 'frost', acc: { visor: '#7dd3fc' }, pal: P('#10263c', '#8fc4e6', '#e0f2fe', '#ffffff', '#a8dcf5', '#eafcff') }),
        moves: { basic: { name: 'Hantam Glasier', kf: 'ph_slash', type: 'melee', dmg: 88, sfx: 'eSlam', windows: [[.36, .6]] }, s1: { name: 'Gema Duri Es', kf: 'ph_slam', type: 'slam', dmg: 76, sfx: 'eIce', windows: [[.44, .7]] }, s3: { name: 'Tombak Langit', kf: 'roar', type: 'pillar', dmg: 104, sfx: 'eIce', windows: [[.42, .68]] } } }
    ],
    antqueen: [
      { key: 'kr_6_0', name: 'Semut Pekerja', role: 'SCOUT', entry: 'dash', hp: 5000, scale: 0.90, col: '#ffb02e', fxMove: 's1',
        rig: () => hum(B('antqueen'), 0.62, { abdomen: false, wings: null, crest: false, pal: P('#1a0e06', '#8a5a2a', '#ffb02e', '#ffe14d') }),
        moves: { basic: { name: 'Sabetan Rahang', kf: 'ph_slash', type: 'melee', dmg: 60, sfx: 'eScreech', windows: [[.28, .48]] }, s1: { name: 'Sabit Kilat', kf: 'ph_flurry', type: 'flurry', dmg: 52, sfx: 'eScreech', windows: [[.18, .3], [.44, .58]] } } },
      { key: 'kr_6_1', name: 'Semut Penyembur', role: 'RANGED', entry: 'portal', hp: 6400, scale: 1.02, col: '#f43f5e', fxMove: 's2',
        rig: () => hum(B('antqueen'), 0.80, { abdomen: false, wings: 'insect', claws: '#ffd27a', spikes: true, fx: 'fire', acc: { visor: '#ffb02e' }, pal: P('#1a0606', '#701824', '#f43f5e', '#ffcc33') }),
        moves: { basic: { name: 'Cakar Asam', kf: 'ph_slash', type: 'melee', dmg: 64, sfx: 'eScreech', windows: [[.3, .52]] }, s2: { name: 'Bom Asam Emas', kf: 'roar', type: 'proj', dmg: 76, sfx: 'eSpit', windows: [[.32, .52]] }, s3: { name: 'Kawanan Terbang', kf: 'ph_slam', type: 'wave', dmg: 90, sfx: 'eScreech', windows: [[.46, .76]] } } },
      { key: 'kr_6_2', name: 'Pengawal Ratu', role: 'BRUTE', entry: 'slam', hp: 9200, scale: 1.18, col: '#e879f9', fxMove: 's3',
        rig: () => hum(B('antqueen'), 0.98, { abdomen: true, wings: 'insect', crest: true, spikes: true, claws: '#ffd6ff', fx: 'shadow', acc: { crown: '#ffcc33' }, pal: P('#120416', '#5a145c', '#e879f9', '#ff2e63', '#2a0a06', '#ffcc33') }),
        moves: { basic: { name: 'Sabetan Ratu', kf: 'ph_slash', type: 'melee', dmg: 88, sfx: 'eScreech', windows: [[.34, .56]] }, s1: { name: 'Gunting X-Slash', kf: 'ph_flurry', type: 'flurry', dmg: 72, sfx: 'eScreech', windows: [[.18, .32], [.44, .58]] }, s3: { name: 'Badai Kawanan', kf: 'ph_slam', type: 'wave', dmg: 108, sfx: 'eScreech', windows: [[.48, .78]] } } }
    ],
    boss_igris: [
      { key: 'kr_7_0', name: 'Pengawal Tombak', role: 'SCOUT', entry: 'dash', hp: 5200, scale: 0.92, col: '#ff5c77', fxMove: 's1',
        rig: () => hum(B('boss_igris'), 0.80, { weapon: 'spear', cape: null, paul: 4, paulSpike: false, wings: null, plume: '#ff5c77', pal: P('#14080e', '#46202e', '#ff5c77', '#ffffff', '#6a3848', '#ff8da0') }),
        moves: { basic: { name: 'Tusukan Tombak', kf: 'ph_slash', type: 'melee', dmg: 64, sfx: 'eClub', windows: [[.28, .5]] }, s1: { name: 'Kilat Tusukan', kf: 'ph_flurry', type: 'flurry', dmg: 56, sfx: 'eClub', windows: [[.18, .32], [.42, .56]] } } },
      { key: 'kr_7_1', name: 'Duelist Bayangan', role: 'RANGED', entry: 'portal', hp: 6600, scale: 1.04, col: '#ff2e63', fxMove: 's2',
        rig: () => hum(B('boss_igris'), 0.92, { weapon: 'sword', weaponB: 'dagger', wOffB: -1.2, cape: '#2a0612', capeRim: '#ff2e63', capeLen: 120, tatter: true, fx: 'red', acc: { mask: '#ff2e63' }, pal: P('#0e040c', '#3a1020', '#ff2e63', '#ffcc33', '#2a0a14', '#ff5c77') }),
        moves: { basic: { name: 'Tebas Bayangan', kf: 'ph_slash', type: 'melee', dmg: 68, sfx: 'eClub', windows: [[.3, .52]] }, s2: { name: 'Sabit Bulan Merah', kf: 'ph_slam', type: 'wave', dmg: 82, sfx: 'eSlam', windows: [[.46, .76]] }, s3: { name: 'Blink Dimensi', kf: 'ph_blitz', type: 'lunge', dmg: 96, sfx: 'eClub', windows: [[.3, .54]] } } },
      { key: 'kr_7_2', name: 'Kapten Baja Merah', role: 'BRUTE', entry: 'slam', hp: 9600, scale: 1.18, col: '#ff003c', fxMove: 's3',
        rig: () => hum(B('boss_igris'), 1.04, { weapon: 'great', shield: true, armor: true, bulk: 1.48, paul: 13, paulSpike: true, cape: '#3a040e', capeRim: '#ffcc33', capeLen: 145, fx: 'fire', acc: { crown: '#ff003c' }, pal: P('#0a0208', '#520818', '#ff003c', '#ffffff', '#3a0814', '#ffcc33'), blade: '#ff003c' }),
        moves: { basic: { name: 'Tebas Kapten', kf: 'ph_slash', type: 'melee', dmg: 90, sfx: 'eClub', windows: [[.34, .56]] }, s1: { name: 'Tebasan Berantai', kf: 'ph_flurry', type: 'flurry', dmg: 72, sfx: 'eClub', windows: [[.18, .3], [.42, .56], [.68, .82]] }, s3: { name: 'Tusukan Blink', kf: 'ph_blitz', type: 'lunge', dmg: 112, sfx: 'eClub', windows: [[.3, .54]] } } }
    ]
  };

  // Register all 24 rigs directly into Noctis's real RIG.DEFS + FD
  Object.keys(WAVES).forEach(gateId => {
    WAVES[gateId].forEach((wv, idx) => {
      if (!RIG.DEFS[gateId]) return;
      RIG.DEFS[wv.key] = function(o) {
        const base = wv.rig();
        const prevBack = base.drawBack;
        return Object.assign({}, base, {
          drawBack(c, t, m, A, cf) {
            if (typeof prevBack === 'function') prevBack(c, t, m, A, cf);
            // Oversized Wave 2/3 halos & rune rings render on fullscreen #btAuraV517 (zero box clipping!)
            if (m && m.cv && m.cv.id === 'btF') return;
            if (idx >= 1) {
              const cy = -(cf.h || 180) * 0.45;
              c.save(); c.translate(0, cy);
              glow(c, 0, 0, idx === 2 ? 102 : 76, wv.col, idx === 2 ? 0.24 : 0.16);
              c.rotate(t * (idx === 2 ? 1.1 : -0.7));
              c.globalCompositeOperation = 'lighter';
              c.strokeStyle = rgba(wv.col, idx === 2 ? 0.55 : 0.34);
              c.lineWidth = idx === 2 ? 2.2 : 1.4;
              c.setLineDash(idx === 2 ? [14, 8] : [6, 8]);
              c.beginPath(); c.arc(0, 0, idx === 2 ? 68 : 54, 0, Math.PI * 2); c.stroke();
              c.setLineDash([]); c.restore();
            }
          }
        });
      };
      FD[wv.key] = { hp: wv.hp, atk: 24 + idx * 14, sz: wv.scale, col: wv.col, hitS: 'eClub', roarS: idx === 2 ? 'eRoar' : 'eBite' };
    });
  });

  return { WAVES, get(gateId, waveIdx) { return (WAVES[gateId] || WAVES.goblin)[clamp(waveIdx, 0, 2)]; } };
})();

  // ---- 5. Reactive Audio Extension ----
  const NOCTIS_REACTIVE_AUDIO = window.NOCTIS_REACTIVE_AUDIO = {
    filter: null, phase: 1, intensity: 0.25,
    ensureFilter() {
      try {
        if (!this.filter && typeof AC !== 'undefined' && AC && typeof BGM !== 'undefined' && BGM && typeof MASTER !== 'undefined' && MASTER) {
          this.filter = AC.createBiquadFilter();
          this.filter.type = 'lowpass';
          this.filter.frequency.value = 1800;
          BGM.disconnect();
          BGM.connect(this.filter);
          this.filter.connect(MASTER);
        }
      } catch (e) {}
    },
    update(phase, inten) {
      this.phase = phase; this.intensity = inten;
      try {
        if (typeof BG !== 'undefined' && BG) {
          BG.mode = (phase >= 2 || inten > 0.42) ? 'tense' : 'calm';
          BG.bpm = Math.round(92 + (phase - 1) * 24 + inten * 28);
        }
        if (this.filter && typeof AC !== 'undefined' && AC && AC.state === 'running') {
          const freq = 900 + Math.min(1, inten * 0.72 + (phase - 1) * 0.25) * 3800;
          this.filter.frequency.setTargetAtTime(freq, AC.currentTime, 0.14);
        }
      } catch (e) {}
    }
  };

  // ---- 6. Unique Per-Boss Cutscenes ----
  const NOCTIS_CUTSCENES = {
  active: false, bossId: 'boss_igris', kind: 'ult', title: '', t: 0, dur: 1.85, onDone: null,
  play(bossId, kind, title, onDone) {
    this.active = true; this.bossId = bossId; this.kind = kind; this.title = title;
    this.t = 0; this.dur = kind === 'ult' ? 1.85 : 0.72; this.onDone = onDone || null;
    (document.getElementById('btSkipCutV516') || { classList: { add(){}, remove(){} } }).classList.add('show');
    if (typeof sfx === 'function') sfx(kind === 'ult' ? 'ultStart' : 'eRoar');
  },
  skip() {
    if (!this.active) return;
    this.active = false;
    (document.getElementById('btSkipCutV516') || { classList: { add(){}, remove(){} } }).classList.remove('show');
    const cb = this.onDone; this.onDone = null;
    if (cb) cb();
  },
  update(dt) {
    if (!this.active) return;
    this.t += dt;
    if (this.t >= this.dur) this.skip();
  },
  draw(c, W, H, phase) {
    if (!this.active) return;
    const p = clamp(this.t / this.dur, 0, 1);
    const meta = PHASE_META[this.bossId] || PHASE_META.boss_igris;
    const col = meta.cols[Math.min(2, phase - 1)];
    const alpha = Math.min(clamp(p / 0.12, 0, 1), clamp((1 - p) / 0.18, 0, 1));
    c.save(); c.clearRect(0, 0, W, H);

    // Tactical compact slash cut-in for Skill 3
    if (this.kind === 'skill') {
      const bH = Math.sin(clamp(p / 0.88, 0, 1) * Math.PI) * H * 0.18;
      c.translate(W * 0.5, H * 0.44);
      c.rotate(this.bossId === 'boss_igris' ? -0.14 : this.bossId === 'orc' ? 0.08 : -0.05);
      c.globalAlpha = alpha * 0.94;
      c.fillStyle = '#07080f'; c.fillRect(-W, -bH * 0.5, W * 2, bH);
      c.strokeStyle = col; c.lineWidth = 3;
      c.beginPath(); c.moveTo(-W, -bH * 0.5); c.lineTo(W, -bH * 0.5); c.moveTo(-W, bH * 0.5); c.lineTo(W, bH * 0.5); c.stroke();
      for (let i = 0; i < 8; i++) {
        const sx = ((p * 2400 + i * 260) % (W + 400)) - 200 - W * 0.5;
        c.globalAlpha = alpha * 0.42; c.lineWidth = 2 + (i % 3);
        c.beginPath(); c.moveTo(sx, -bH * 0.3 + (i % 5) * bH * 0.14); c.lineTo(sx + 170, -bH * 0.3 + (i % 5) * bH * 0.14); c.stroke();
      }
      c.globalAlpha = alpha;
      c.font = `900 ${Math.round(clamp(W * 0.036, 22, 42))}px "Cinzel", sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      drawGlow(c, 0, 2, clamp(W * 0.16, 70, 150), col, alpha * 0.45);
      c.strokeStyle = hexRgba(col, 0.85); c.lineWidth = 6; c.lineJoin = 'round';
      c.strokeText(this.title.toUpperCase(), 0, 2);
      c.fillStyle = '#fff';
      c.fillText(this.title.toUpperCase(), 0, 2);
      c.restore(); return;
    }

    // Full unique per-boss Ultimate choreography
    c.fillStyle = `rgba(3,4,8,${alpha * 0.94})`; c.fillRect(0, 0, W, H);
    const cx = W * 0.5, cy = H * 0.5;
    c.save(); c.translate(cx, cy); c.globalAlpha = alpha;

    if (this.bossId === 'boss_igris') {
      const mR = Math.min(W, H) * (0.27 + eo3(clamp(p / 0.45, 0, 1)) * 0.08);
      const mg = c.createRadialGradient(0, 0, mR * 0.2, 0, 0, mR * 1.45);
      mg.addColorStop(0, '#ff1e3c'); mg.addColorStop(0.55, '#7f1d1d'); mg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = mg; c.beginPath(); c.arc(0, 0, mR * 1.45, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ff003c'; c.beginPath(); c.arc(0, 0, mR, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#070309'; c.beginPath(); c.arc(lerp(-mR * 0.4, 0, eo3(clamp(p / 0.55, 0, 1))), 0, mR * 0.86, 0, Math.PI * 2); c.fill();
      c.save(); c.rotate(p * 1.2);
      for (let i = 0; i < 12; i++) {
        c.save(); c.rotate((i / 12) * Math.PI * 2);
        c.translate(0, -mR * lerp(1.6, 1.04, eo3(clamp((p - 0.1) / 0.45, 0, 1))));
        c.fillStyle = '#f8fafc';
        c.beginPath(); c.moveTo(0, -48); c.lineTo(6, 10); c.lineTo(0, 22); c.lineTo(-6, 10); c.closePath(); c.fill();
        c.restore();
      }
      c.restore();
      if (p > 0.58) {
        const sp = clamp((p - 0.58) / 0.14, 0, 1), th = 30 * (1 - clamp((p - 0.72) / 0.25, 0, 1));
        c.rotate(-0.22);
        c.fillStyle = 'rgba(255,0,60,0.42)'; c.fillRect(-W, -th * 1.15, W * 2 * sp, th * 2.3);
        c.fillStyle = '#fff'; c.fillRect(-W, -th * 0.5, W * 2 * sp, th);
      }
    } else if (this.bossId === 'frost') {
      for (let k = 0; k < 3; k++) {
        c.strokeStyle = k === 0 ? '#7dd3fc' : k === 1 ? '#a7f3d0' : '#c084fc';
        c.lineWidth = 42; c.globalAlpha = alpha * 0.18; c.beginPath();
        for (let x = -W * 0.6; x <= W * 0.6; x += 40) {
          const y = Math.sin(x * 0.006 + p * 6 + k) * 90 + (k - 1) * 110;
          if (x === -W * 0.6) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.stroke();
      }
      c.globalAlpha = alpha;
      const rad = Math.min(W, H) * 0.36 * eo3(clamp(p / 0.4, 0, 1));
      c.save(); c.rotate(p * 0.45); drawGlow(c, 0, 0, rad * 1.05, '#38bdf8', alpha * 0.35); c.strokeStyle = '#e0f2fe'; c.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); c.stroke();
        c.beginPath(); c.moveTo(Math.cos(a) * rad * 0.65, Math.sin(a) * rad * 0.65); c.lineTo(Math.cos(a + 0.35) * rad * 0.88, Math.sin(a + 0.35) * rad * 0.88); c.stroke();
      }
      c.beginPath(); c.arc(0, 0, rad * 0.72, 0, Math.PI * 2); c.stroke(); c.restore();
      if (p > 0.62) {
        const sp = (p - 0.62) / 0.38;
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2, d = sp * Math.max(W, H) * 0.7;
          c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d); c.rotate(a + sp * 4);
          c.fillStyle = i % 2 ? '#e0f2fe' : '#38bdf8';
          c.beginPath(); c.moveTo(0, -28); c.lineTo(14, 0); c.lineTo(0, 26); c.lineTo(-10, 0); c.closePath(); c.fill(); c.restore();
        }
      }
    } else if (this.bossId === 'baran') {
      const ws = Math.min(W, H) * 0.65 * eo3(clamp(p / 0.45, 0, 1));
      [-1, 1].forEach(s => {
        c.fillStyle = '#2d0618'; c.strokeStyle = '#ff2a55'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(0, 10); c.lineTo(s * ws * 0.4, -ws * 0.52); c.lineTo(s * ws, -ws * 0.25); c.lineTo(s * ws * 0.7, ws * 0.14); c.lineTo(s * ws * 0.35, -10); c.closePath(); c.fill(); c.stroke();
      });
      const sg = c.createRadialGradient(0, -20, 10, 0, -20, 180);
      sg.addColorStop(0, '#fff7d1'); sg.addColorStop(0.35, '#ffcc33'); sg.addColorStop(0.75, '#ff2a55'); sg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = sg; c.beginPath(); c.arc(0, -20, 180, 0, Math.PI * 2); c.fill();
      if (p > 0.38) for (let i = -3; i <= 3; i++) {
        const lp = clamp((p - 0.38 - Math.abs(i) * 0.04) / 0.22, 0, 1); if (lp <= 0) continue;
        c.fillStyle = `rgba(255,204,51,${0.85 * (1 - clamp((p - 0.72) / 0.25, 0, 1))})`;
        c.fillRect(i * W * 0.13 - 14, -H * 0.6, 28, H * 1.2 * lp);
      }
    } else if (this.bossId === 'kasaka') {
      c.strokeStyle = '#00f5c4'; c.lineWidth = 4; c.beginPath();
      for (let i = 0; i < 120; i++) {
        const a = i * 0.24 - p * 8, r = i * Math.min(W, H) * 0.0052;
        if (i === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r); else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.stroke();
      const eW = Math.min(W, H) * 0.26 * eo3(clamp(p / 0.35, 0, 1));
      drawGlow(c, 0, 0, eW * 1.35, '#00f5c4', alpha * 0.55);
      c.fillStyle = '#00f5c4';
      c.beginPath(); c.ellipse(0, 0, eW, eW * 0.45, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#040910';
      c.beginPath(); c.ellipse(0, 0, eW * 0.16, eW * 0.43, 0, 0, Math.PI * 2); c.fill();
      if (p > 0.52) {
        const fp = eo3(clamp((p - 0.52) / 0.16, 0, 1)); c.fillStyle = '#e0f2fe';
        [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 120 - 24, -H * 0.6); c.lineTo(s * 120 + 24, -H * 0.6); c.lineTo(s * 85, -H * 0.6 + H * 0.88 * fp); c.closePath(); c.fill(); });
      }
    } else if (this.bossId === 'wolf') {
      c.strokeStyle = 'rgba(186,230,253,0.35)'; c.lineWidth = 3;
      for (let i = 0; i < 24; i++) {
        const ly = -H * 0.5 + (i / 24) * H, lx = ((p * 2600 + i * 190) % (W + 400)) - W * 0.6;
        c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + 240, ly - 18); c.stroke();
      }
      const eg = eo3(clamp(p / 0.3, 0, 1));
      [-1, 1].forEach(s => drawGlow(c, s * 90 * eg, -36, 72 * eg, '#ff2a4a', alpha * 0.55));
      c.fillStyle = '#ff2a4a';
      [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 36, -24); c.lineTo(s * 145 * eg, -62); c.lineTo(s * 105 * eg, -12); c.closePath(); c.fill(); });
      if (p > 0.52) {
        const jp = eo3(clamp((p - 0.52) / 0.22, 0, 1)); c.fillStyle = '#e0f2fe';
        for (let i = -3; i <= 3; i++) {
          const tx = i * 95;
          c.beginPath(); c.moveTo(tx - 24, -H * 0.55); c.lineTo(tx + 24, -H * 0.55); c.lineTo(tx, lerp(-H * 0.55, -24, jp) + 115); c.fill();
          c.beginPath(); c.moveTo(tx - 24, H * 0.55); c.lineTo(tx + 24, H * 0.55); c.lineTo(tx, lerp(H * 0.55, 24, jp) - 115); c.fill();
        }
      }
    } else if (this.bossId === 'orc') {
      drawGlow(c, 0, 0, Math.min(W, H) * 0.38, '#ffb703', alpha * 0.35);
      c.strokeStyle = '#ff3d00'; c.lineWidth = 6;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2, r = Math.max(W, H) * 0.58 * eo3(clamp(p / 0.48, 0, 1));
        c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a + 0.08) * r * 0.4, Math.sin(a + 0.08) * r * 0.4); c.lineTo(Math.cos(a - 0.08) * r * 0.72, Math.sin(a - 0.08) * r * 0.72); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke();
      }
      const ax = eob(clamp((p - 0.25) / 0.35, 0, 1)); c.strokeStyle = '#fde047'; c.lineWidth = 18 * ax;
      c.beginPath(); c.moveTo(-260 * ax, -220 * ax); c.lineTo(260 * ax, 220 * ax); c.moveTo(260 * ax, -220 * ax); c.lineTo(-260 * ax, 220 * ax); c.stroke();
    } else if (this.bossId === 'antqueen') {
      for (let i = 0; i < 36; i++) {
        const sx = lerp(-W * 0.6, W * 0.6, ((p * 1.9 + i * 0.07) % 1.3) - 0.15), sy = Math.sin(i * 2.1 + p * 8) * H * 0.38;
        c.fillStyle = '#e879f9'; c.globalAlpha = alpha * 0.35; c.beginPath(); c.ellipse(sx, sy, 22, 8, -0.3, 0, Math.PI * 2); c.fill();
      }
      c.globalAlpha = alpha;
      [[0, -70, 26], [-84, -18, 20], [84, -18, 20]].forEach(([ex, ey, er]) => { const r0 = er * eo3(clamp(p / 0.35, 0, 1)); drawGlow(c, ex, ey, r0 * 2.4, '#e879f9', alpha * 0.55); c.fillStyle = '#ff9e2c'; c.beginPath(); c.arc(ex, ey, r0, 0, Math.PI * 2); c.fill(); });
      if (p > 0.48) {
        const cp = eo3(clamp((p - 0.48) / 0.25, 0, 1)); c.strokeStyle = '#ff2e63'; c.lineWidth = 22;
        c.beginPath(); c.arc(-W * 0.25, 0, W * 0.48 * cp, -0.6, 0.6); c.stroke();
        c.beginPath(); c.arc(W * 0.25, 0, W * 0.48 * cp, Math.PI - 0.6, Math.PI + 0.6); c.stroke();
      }
    } else {
      drawGlow(c, 0, 0, Math.min(W, H) * 0.36, '#2ad68f', alpha * 0.38);
      c.strokeStyle = '#82ff3c'; c.lineWidth = 4;
      const rr = Math.min(W, H) * 0.34;
      c.save(); c.rotate(-p * 1.4); c.beginPath(); c.arc(0, 0, rr, 0, Math.PI * 2); c.stroke();
      c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; if (!i) c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.stroke(); c.restore();
      c.fillStyle = '#092416'; c.beginPath(); c.arc(0, -10, rr * 0.48, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#e5ff5e'; c.beginPath(); c.arc(-44, -22, 18, 0, Math.PI * 2); c.arc(44, -22, 18, 0, Math.PI * 2); c.fill();
      if (p > 0.56) { c.rotate(0.42); c.fillStyle = '#9eff6a'; c.fillRect(-W, -18, W * 2 * clamp((p - 0.56) / 0.16, 0, 1), 36); }
    }
    c.restore();

    const tx = eo3(clamp((p - 0.1) / 0.25, 0, 1));
    c.globalAlpha = alpha * tx; c.textAlign = 'center';
    c.font = `600 12px "JetBrains Mono", monospace`; c.fillStyle = col;
    c.fillText(`ULTIMATE • ${meta.name} • FASE ${rom(phase)}`, cx, H * 0.78);
    c.font = `900 ${Math.round(clamp(W * 0.048, 28, 58))}px "Cinzel", sans-serif`;
    drawGlow(c, cx, H * 0.855, clamp(W * 0.22, 90, 200), col, alpha * tx * 0.5);
    c.strokeStyle = hexRgba(col, 0.85); c.lineWidth = 7; c.lineJoin = 'round';
    c.strokeText(this.title, cx, H * 0.855);
    c.fillStyle = '#fff';
    c.fillText(this.title, cx, H * 0.855);
    c.restore();
  }
};
  window.NOCTIS_CUTSCENES = NOCTIS_CUTSCENES;

  // Sprite-backed glow helper (avoids expensive per-frame shadowBlur on mobile GPUs)
  function drawGlow(c, x, y, r, col, a) {
    if (r <= 0 || a <= 0) return;
    if (window.__glowSprite) {
      const sp = window.__glowSprite(col || '#3fb6ff');
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = Math.min(1, a);
      c.drawImage(sp, x - r, y - r, r * 2, r * 2);
      c.restore();
      return;
    }
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, hexRgba(col || '#3fb6ff', Math.min(1, a)));
    g.addColorStop(1, hexRgba(col || '#3fb6ff', 0));
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }

  function v516Later(ms, fn) {
    if (typeof B !== 'undefined' && B.on && typeof later === 'function') {
      later(ms, fn);
    } else {
      setTimeout(fn, ms);
    }
  }

  // ---- 7B. Passive & Status Effect Visuals + HUD Badges (v5.19) ----
  const ST_META = {
    poison:  { label: 'RACUN',   col: '#39e88c', glow: 'rgba(57,232,140,0.48)',  svg: '<svg viewBox="0 0 16 16"><path d="M8 1.5C6.2 4.3 3.5 7 3.5 9.8a4.5 4.5 0 0 0 9 0C12.5 7 9.8 4.3 8 1.5Z"/></svg>' },
    burn:    { label: 'BAKAR',   col: '#ff7a18', glow: 'rgba(255,122,24,0.52)',  svg: '<svg viewBox="0 0 16 16"><path d="M8.5 1.5C9.2 4.2 6.8 5.2 6.8 7.4c0 1 .7 1.7 1.6 1.7 1 0 1.8-.9 1.6-2.4 1.6 1.1 2.5 2.7 2.5 4.3a4.5 4.5 0 0 1-9 0c0-2.6 2.1-4.8 3.2-6.6.4 1.2 1.2 1.6 1.8-2.9Z"/></svg>' },
    curse:   { label: 'KUTUK',   col: '#c084fc', glow: 'rgba(192,132,252,0.52)', svg: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.2" fill="none" stroke-width="1.6"/><circle cx="8" cy="8" r="2"/></svg>' },
    stun:    { label: 'STUN',    col: '#ffcc33', glow: 'rgba(255,204,51,0.55)',  svg: '<svg viewBox="0 0 16 16"><path d="M9.5 1.5L3.8 9h3.9l-1.2 5.5L12.2 7H8.3l1.2-5.5Z"/></svg>' },
    freeze:  { label: 'BEKU',    col: '#7dd3fc', glow: 'rgba(125,211,252,0.52)', svg: '<svg viewBox="0 0 16 16"><path d="M8 1.5v13M2.2 4.8l11.6 6.4M13.8 4.8L2.2 11.2" fill="none" stroke-width="1.6" stroke-linecap="round"/></svg>' },
    shield:  { label: 'PERISAI', col: '#38bdf8', glow: 'rgba(56,189,248,0.5)',   svg: '<svg viewBox="0 0 16 16"><path d="M8 1.5L2.8 3.6v4.1c0 3.2 2.2 5.6 5.2 6.8 3-1.2 5.2-3.6 5.2-6.8V3.6L8 1.5Z"/></svg>' },
    enrage:  { label: 'AMUK',    col: '#ff2a55', glow: 'rgba(255,42,85,0.56)',   svg: '<svg viewBox="0 0 16 16"><path d="M2 5l4 2 2-4 2 4 4-2-1.5 8h-9L2 5Z"/></svg>' },
    parry:   { label: 'PARRY',   col: '#7ef0ff', glow: 'rgba(126,240,255,0.55)', svg: '<svg viewBox="0 0 16 16"><path d="M3 13L12.5 3.5M10 3h3v3M5 6l5 5" fill="none" stroke-width="1.8" stroke-linecap="round"/></svg>' },
    riposte: { label: 'RIPOSTE', col: '#fde047', glow: 'rgba(253,224,71,0.55)',  svg: '<svg viewBox="0 0 16 16"><path d="M2.5 13.5l4-9.5 3 3.5 4-4-2 8.5-9 1.5Z"/></svg>' },
    domain:  { label: 'WILAYAH', col: '#b46bff', glow: 'rgba(180,107,255,0.55)', svg: '<svg viewBox="0 0 16 16"><path d="M8 1.5l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5L1.5 8 6 6l2-4.5Z"/></svg>' },
    will:    { label: 'TEKAD',   col: '#ff5577', glow: 'rgba(255,85,119,0.55)',  svg: '<svg viewBox="0 0 16 16"><path d="M8 13.5S2.5 10 2.5 5.8A3 3 0 0 1 8 4.1a3 3 0 0 1 5.5 1.7C13.5 10 8 13.5 8 13.5Z"/></svg>' },
    crit:    { label: 'CRIT+',   col: '#ffcc33', glow: 'rgba(255,204,51,0.5)',   svg: '<svg viewBox="0 0 16 16"><path d="M8 1l2 5h5l-4 3 1.5 5L8 11l-4.5 3L5 9 1 6h5l2-5Z"/></svg>' },
    break:   { label: 'RETAS',   col: '#fb7185', glow: 'rgba(251,113,133,0.5)',  svg: '<svg viewBox="0 0 16 16"><path d="M8 1.5L2.8 3.6v4.1c0 3.2 2.2 5.6 5.2 6.8 3-1.2 5.2-3.6 5.2-6.8V3.6L8 1.5Z" fill="none" stroke-width="1.5"/><path d="M9 4l-2 4h2.5l-2 4" fill="none" stroke-width="1.5"/></svg>' }
  };
  const stStore = { mc: Object.create(null), foe: Object.create(null) };
  let mcStRow = null, foeStRow = null, stDomKeyMc = '', stDomKeyFoe = '', stPtClock = 0;

  function applyStatus(side, kind, ms) {
    if (!ST_META[kind]) return;
    const bag = stStore[side === 'mc' ? 'mc' : 'foe'];
    const nowT = (typeof B !== 'undefined' && B.now != null) ? B.now : performance.now();
    bag[kind] = Math.max(bag[kind] || 0, nowT + (ms || 3000));
  }
  function clearStatuses() {
    stStore.mc = Object.create(null);
    stStore.foe = Object.create(null);
    stDomKeyMc = ''; stDomKeyFoe = '';
    if (mcStRow) mcStRow.innerHTML = '';
    if (foeStRow) foeStRow.innerHTML = '';
  }
  function collectActiveStatuses(side) {
    const out = [];
    if (typeof B === 'undefined' || !B.on) return out;
    const nowT = B.now || 0;
    const bag = stStore[side];
    const has = (k) => (bag[k] || 0) > nowT;
    if (side === 'mc') {
      if (B._bab1Poison || has('poison')) out.push({ k: 'poison' });
      if (has('burn')) out.push({ k: 'burn' });
      if (has('curse')) out.push({ k: 'curse' });
      if (has('freeze')) out.push({ k: 'freeze' });
      if (B.parry && B.parry > nowT) out.push({ k: 'parry' });
      if ((B.riposte || 0) > 0) out.push({ k: 'riposte', txt: 'RIPOSTE×' + B.riposte });
      if ((B.shieldN || 0) > 0 || (B.guard && B.guard > nowT)) out.push({ k: 'shield', txt: B.shieldN > 0 ? 'KUBU×' + B.shieldN : 'KUBU' });
      if ((B.dom && B.dom > nowT) || (B.mdom && B.mdom > nowT)) out.push({ k: 'domain' });
      if (B.willB && B.willB > nowT) out.push({ k: 'will' });
      if (B.nextCrit) out.push({ k: 'crit' });
    } else if (B.F && B.F.hp > 0) {
      if (has('poison')) out.push({ k: 'poison' });
      if (has('burn')) out.push({ k: 'burn' });
      if ((B.fear && B.fear > nowT) || has('curse')) out.push({ k: 'curse' });
      if ((B.F.stun && B.F.stun > nowT) || has('stun')) out.push({ k: 'stun' });
      if (has('freeze')) out.push({ k: 'freeze' });
      if (B.armBrk && B.armBrk > nowT) out.push({ k: 'break' });
      if (B.bossShielded && Array.isArray(B.objs) && B.objs.some(o => o && o.hp > 0)) out.push({ k: 'shield' });
      if (B.F.enr) out.push({ k: 'enrage' });
    }
    return out;
  }
  function syncStatusBadges() {
    if (!mcStRow) {
      const hud = document.getElementById('btHud');
      if (hud) {
        mcStRow = document.getElementById('v519McSt');
        if (!mcStRow) { mcStRow = document.createElement('div'); mcStRow.id = 'v519McSt'; mcStRow.className = 'v519StRow'; hud.appendChild(mcStRow); }
      }
    }
    if (!foeStRow) {
      const top = document.getElementById('btTop');
      if (top) {
        foeStRow = document.getElementById('v519FoeSt');
        if (!foeStRow) { foeStRow = document.createElement('div'); foeStRow.id = 'v519FoeSt'; foeStRow.className = 'v519StRow'; top.appendChild(foeStRow); }
      }
    }
    const renderRow = (el, list, prevKey) => {
      if (!el) return prevKey;
      const key = list.map(s => s.k + (s.txt || '')).join('|');
      if (key === prevKey) return prevKey;
      el.innerHTML = list.map(s => {
        const m = ST_META[s.k];
        return `<span class="v519StChip" style="--st-col:${m.col};--st-glow:${m.glow}">${m.svg}${s.txt || m.label}</span>`;
      }).join('');
      return key;
    };
    stDomKeyMc = renderRow(mcStRow, collectActiveStatuses('mc'), stDomKeyMc);
    stDomKeyFoe = renderRow(foeStRow, collectActiveStatuses('foe'), stDomKeyFoe);
  }
  function drawStatusWorldFX(c, dt) {
    if (typeof B === 'undefined' || !B.on || !B.P || !B.F) return;
    stPtClock += dt;
    const tNow = (performance.now ? performance.now() : Date.now()) / 1000;
    const mcList = collectActiveStatuses('mc');
    const foeList = collectActiveStatuses('foe');

    const emitParticles = (x, yBase, h, list) => {
      if (stPtClock < 0.085) return;
      for (const s of list) {
        if (s.k === 'poison') {
          parts.push({ t: 'bubble', x: x + rand(-28, 28), y: yBase - rand(24, h * 0.65), vx: rand(-14, 14), vy: rand(-78, -42), life: rand(0.5, 0.85), max: 0.85, col: '#39e88c', r: rand(3.5, 6.5) });
        } else if (s.k === 'burn') {
          parts.push({ t: 'spark', x: x + rand(-30, 30), y: yBase - rand(18, h * 0.6), vx: rand(-24, 24), vy: rand(-150, -90), life: rand(0.28, 0.52), max: 0.52, col: Math.random() < 0.5 ? '#ff7a18' : '#fde047', len: rand(10, 18), grav: -40, w: rand(2.2, 3.8) });
        } else if (s.k === 'freeze') {
          parts.push({ t: 'shard', x: x + rand(-34, 34), y: yBase - rand(30, h * 0.72), vx: rand(-26, 26), vy: rand(-20, 28), life: rand(0.42, 0.72), max: 0.72, col: '#7dd3fc', r: rand(4, 7), rot: rand(0, 6.28), vr: rand(-4, 4), grav: 40 });
        } else if (s.k === 'enrage') {
          parts.push({ t: 'spark', x: x + rand(-38, 38), y: yBase - rand(15, h * 0.7), vx: rand(-38, 38), vy: rand(-175, -100), life: rand(0.26, 0.45), max: 0.45, col: '#ff2a55', len: rand(12, 22), grav: -60, w: rand(2, 3.4) });
        }
      }
    };

    emitParticles(B.P.x, GY + (B.P.y || 0), B.P.h || 180, mcList);
    if (B.F.hp > 0) emitParticles(B.F.x, GY + (B.F.y || 0) + entryY, B.F.h || 200, foeList);
    if (stPtClock >= 0.085) stPtClock = 0;

    // Persistent crisp aura/rune/star markers around affected units (zero shadowBlur)
    const drawUnitStatus = (x, yBase, h, w, list) => {
      const cy = yBase - h * 0.52;
      for (const s of list) {
        if (s.k === 'poison') {
          drawGlow(c, x, cy, w * 0.42, '#39e88c', 0.16 + Math.sin(tNow * 5) * 0.05);
        } else if (s.k === 'burn') {
          drawGlow(c, x, cy, w * 0.46, '#ff7a18', 0.18 + Math.sin(tNow * 9) * 0.06);
        } else if (s.k === 'curse') {
          drawGlow(c, x, cy, w * 0.45, '#c084fc', 0.16 + Math.sin(tNow * 4) * 0.05);
          c.save(); c.translate(x, cy); c.globalCompositeOperation = 'lighter';
          c.strokeStyle = hexRgba('#c084fc', 0.65); c.lineWidth = 1.8;
          for (let i = 0; i < 3; i++) {
            const a = tNow * 2.1 + i * (Math.PI * 2 / 3);
            const rx = Math.cos(a) * Math.max(28, w * 0.36), ry = Math.sin(a) * Math.max(18, h * 0.18);
            c.beginPath(); c.moveTo(rx, ry - 6); c.lineTo(rx + 5, ry); c.lineTo(rx, ry + 6); c.lineTo(rx - 5, ry); c.closePath(); c.stroke();
          }
          c.restore();
        } else if (s.k === 'stun') {
          const hy = yBase - h * 0.96 - 10;
          c.save(); c.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 3; i++) {
            const a = tNow * 5.2 + i * (Math.PI * 2 / 3);
            const sx = x + Math.cos(a) * 28, sy = hy + Math.sin(a) * 8;
            drawGlow(c, sx, sy, 14, '#ffcc33', 0.72);
            c.fillStyle = '#fff9d6'; c.beginPath(); c.arc(sx, sy, 3.2, 0, Math.PI * 2); c.fill();
          }
          c.restore();
        } else if (s.k === 'freeze') {
          c.save(); c.translate(x, cy); c.globalCompositeOperation = 'lighter';
          c.strokeStyle = hexRgba('#7dd3fc', 0.6); c.lineWidth = 1.8;
          c.beginPath(); c.ellipse(0, h * 0.38, Math.max(30, w * 0.36), 10, 0, 0, Math.PI * 2); c.stroke();
          for (let i = 0; i < 4; i++) {
            const a = tNow * 1.4 + i * (Math.PI / 2);
            const cx0 = Math.cos(a) * Math.max(26, w * 0.34), cy0 = Math.sin(a) * 14;
            c.fillStyle = hexRgba('#bae6fd', 0.75);
            c.beginPath(); c.moveTo(cx0, cy0 - 7); c.lineTo(cx0 + 4, cy0); c.lineTo(cx0, cy0 + 7); c.lineTo(cx0 - 4, cy0); c.closePath(); c.fill();
          }
          c.restore();
        } else if (s.k === 'parry') {
          c.save(); c.globalCompositeOperation = 'lighter';
          c.strokeStyle = hexRgba('#7ef0ff', 0.6 + Math.sin(tNow * 12) * 0.25); c.lineWidth = 2.4;
          c.beginPath(); c.arc(x, cy, Math.max(34, w * 0.34), -Math.PI * 0.45, Math.PI * 0.45); c.stroke();
          c.restore();
        } else if (s.k === 'domain') {
          c.save(); c.globalCompositeOperation = 'lighter';
          c.strokeStyle = hexRgba('#b46bff', 0.38 + Math.sin(tNow * 4) * 0.12); c.lineWidth = 2;
          c.setLineDash([8, 6]);
          c.beginPath(); c.ellipse(x, yBase - 4, Math.max(46, w * 0.5), 14, 0, 0, Math.PI * 2); c.stroke();
          c.setLineDash([]); c.restore();
        }
      }
    };

    drawUnitStatus(B.P.x, GY + (B.P.y || 0), B.P.h || 180, B.P.w || 120, mcList);
    if (B.F.hp > 0) drawUnitStatus(B.F.x, GY + (B.F.y || 0) + entryY, B.F.h || 200, B.F.w || 150, foeList);
  }
  window.NOCTIS_STATUS = { apply: applyStatus, clear: clearStatuses, list: collectActiveStatuses };

  // ---- 8. Dedicated Overlay Canvases ----
  let auraCv = null, auraCtx = null, fxCv = null, fxCtx = null, cutCv = null, cutCtx = null, skipBtn = null, banEl = null, banT = null, badgeEl = null;
  function ensureDOM() {
    const bt = document.getElementById('bt');
    const cam = document.getElementById('btCam');
    if (!bt || !cam) return false;
    if (!auraCv) {
      auraCv = document.getElementById('btAuraV517');
      if (!auraCv) {
        auraCv = document.createElement('canvas');
        auraCv.id = 'btAuraV517';
        const bgEl = document.getElementById('btBg');
        if (bgEl && bgEl.nextSibling) cam.insertBefore(auraCv, bgEl.nextSibling);
        else cam.appendChild(auraCv);
      }
      auraCtx = auraCv.getContext('2d');
    }
    if (!fxCv) {
      fxCv = document.getElementById('btFxV516');
      if (!fxCv) {
        fxCv = document.createElement('canvas');
        fxCv.id = 'btFxV516';
        const after = document.getElementById('btFx');
        if (after && after.nextSibling) cam.insertBefore(fxCv, after.nextSibling);
        else cam.appendChild(fxCv);
      }
      fxCtx = fxCv.getContext('2d');
    }
    if (!cutCv) {
      cutCv = document.getElementById('btCutV516');
      if (!cutCv) { cutCv = document.createElement('canvas'); cutCv.id = 'btCutV516'; bt.appendChild(cutCv); }
      cutCtx = cutCv.getContext('2d');
    }
    if (!skipBtn) {
      skipBtn = document.getElementById('btSkipCutV516');
      if (!skipBtn) {
        skipBtn = document.createElement('button');
        skipBtn.id = 'btSkipCutV516';
        skipBtn.textContent = 'LEWATI [ESC]';
        skipBtn.addEventListener('click', () => NOCTIS_CUTSCENES.skip());
        bt.appendChild(skipBtn);
      }
    }
    if (!banEl) {
      banEl = document.getElementById('btPhaseBanV516');
      if (!banEl) {
        banEl = document.createElement('div');
        banEl.id = 'btPhaseBanV516';
        banEl.innerHTML = '<div class="pvk"></div><div class="pvt"></div><div class="pvs"></div>';
        bt.appendChild(banEl);
      }
    }
    const bfName = document.querySelector('#btTop .bfName');
    if (bfName && !document.getElementById('v516Badge')) {
      badgeEl = document.createElement('span');
      badgeEl.id = 'v516Badge';
      badgeEl.textContent = 'FASE I';
      bfName.appendChild(badgeEl);
    }
    sizeCanvases();
    return true;
  }

  function updateBadge() {
    if (!badgeEl || typeof B === 'undefined' || !B.F) return;
    const bossId = fkToBossId(B.fk);
    if (bossId && PHASE_META[bossId]) {
      const ph = foe.phaseTarget || 1;
      const col = PHASE_META[bossId].cols[Math.min(2, ph - 1)];
      badgeEl.style.setProperty('--v516-bcol', col);
      badgeEl.textContent = 'FASE ' + rom(ph);
      return;
    }
    const wInfo = fkToWaveInfo(B.fk);
    if (wInfo && wInfo.wv) {
      badgeEl.style.setProperty('--v516-bcol', wInfo.wv.col);
      badgeEl.textContent = 'WAVE ' + (wInfo.wi + 1) + '/3 · ' + wInfo.wv.role;
      return;
    }
    badgeEl.style.setProperty('--v516-bcol', '#94a3b8');
    badgeEl.textContent = 'v5.24';
  }

  function sizeCanvases() {
    if (!fxCv || !cutCv || typeof B === 'undefined') return;
    if (auraCv && auraCtx) {
      const aW = B.W || window.innerWidth, aH = B.H || window.innerHeight;
      const ad = Math.min(window.devicePixelRatio || 1, 2);
      if (auraCv.width !== Math.round(aW * ad) || auraCv.height !== Math.round(aH * ad)) {
        auraCv.width = Math.max(1, Math.round(aW * ad));
        auraCv.height = Math.max(1, Math.round(aH * ad));
        auraCtx.setTransform(ad, 0, 0, ad, 0, 0);
      }
    }
    const W0 = B.W || window.innerWidth, H0 = B.H || window.innerHeight;
    const d = Math.min(window.devicePixelRatio || 1, 2);
    if (fxCv.width !== Math.round(W0 * d) || fxCv.height !== Math.round(H0 * d)) {
      fxCv.width = Math.max(1, Math.round(W0 * d));
      fxCv.height = Math.max(1, Math.round(H0 * d));
      fxCtx.setTransform(d, 0, 0, d, 0, 0);
    }
    const vW = window.innerWidth, vH = window.innerHeight;
    if (cutCv.width !== Math.round(vW * d) || cutCv.height !== Math.round(vH * d)) {
      cutCv.width = Math.max(1, Math.round(vW * d));
      cutCv.height = Math.max(1, Math.round(vH * d));
      cutCtx.setTransform(d, 0, 0, d, 0, 0);
    }
  }

  function showBanner(k, t, s, col) {
    if (!banEl) return;
    banEl.style.setProperty('--v516-col', col || '#ff3355');
    banEl.querySelector('.pvk').textContent = k;
    banEl.querySelector('.pvt').textContent = t;
    banEl.querySelector('.pvs').textContent = s;
    banEl.classList.add('show');
    if (banT) clearTimeout(banT);
    banT = setTimeout(() => banEl.classList.remove('show'), 1700);
  }

  // ---- 9. Combat State & Aggressive AI ----
  const AGGRO_LABELS = ['NORMAL', 'GANAS', 'BRUTAL'];
  const AGGRO_SPD = [1.0, 1.15, 1.28];
  const AGGRO_CD_MUL = [0.95, 0.76, 0.62];
  const AGGRO_SKILL_CHANCE = [0.58, 0.72, 0.82];
  let aggroLvl = 1;
  function getEffectiveAggro(isKroco) {
    if (typeof B === 'undefined' || !B.F) return 0;
    const gi = (B.g && B.g.gi != null) ? B.g.gi : 0;
    const tier = (B.g && B.g.tier) || 1;
    const ph = foe.phaseTarget || 1;
    if (isKroco) return (gi >= 5 || tier >= 7) ? 1 : 0;
    if (ph >= 3 && (gi >= 3 || tier >= 5)) return 2;
    if (ph >= 2 || gi >= 2 || tier >= 4) return 1;
    return 0;
  }

  let W = 1280, H = 720, GY = 540, shakeMag = 0;
  let lastTs = performance.now();
  let intensity = 0.3;
  let ultUsedPh3 = false;
  let skillCdAt = 0;
  let entryY = 0, entryVy = 0, entryLanding = false;
  let transActive = false, transT = 0, transDur = 1.08, transBurstDone = false, transTarget = 1;
  let inV516Turn = false;
  let lastSeenFk = null;
  let skillTurnIdx = 0;

  const skillEnts = [], activeHitboxes = [], parts = [], rings = [], bolts = [], cracks = [];
  const bossTipTrail = [], mcTipTrail = [];

  const mc = { x: 320, y: 460, facing: 1 };
  const foe = { id: 'goblin', rigId: 'goblin', phase: 1, phaseTarget: 1, x: 840, facing: -1, scale: 1, _visualScale: 1 };
  let Fcv = null;

  function syncProxies() {
    if (typeof B === 'undefined' || !B.P || !B.F) return;
    W = B.W || window.innerWidth;
    H = B.H || window.innerHeight;
    GY = B.GY || Math.round(H * 0.78);
    mc.x = B.P.x != null ? B.P.x : W * 0.28;
    mc.y = GY + (B.P.y || 0) - (B.P.h || 200) * 0.45;
    mc.facing = (B.F.x >= B.P.x) ? 1 : -1;
    foe.x = B.F.x != null ? B.F.x : W * 0.72;
    foe.facing = (B.P.x < B.F.x) ? -1 : 1;
    foe.rigId = B.fk;
    foe.id = fkToBossId(B.fk) || (fkToWaveInfo(B.fk) && fkToWaveInfo(B.fk).gateId) || 'goblin';
    foe.scale = B.F._v516Scale || 1;
    foe._visualScale = B.F._v516VisualScale || 1;
  }

  function fxSpark(x, y, col, n = 14, spd = 340, len = 16, grav = 420) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), s = rand(spd * 0.35, spd);
      parts.push({ t: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 50, life: rand(0.2, 0.46), max: 0.46, col, len: rand(len * 0.5, len * 1.4), grav, w: rand(1.5, 3.2) });
    }
  }
  function fxSmoke(x, y, col, n = 6, spd = 90, r = 26) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), s = rand(spd * 0.25, spd);
      parts.push({ t: 'smoke', x: x + rand(-12, 12), y: y + rand(-8, 8), vx: Math.cos(a) * s, vy: Math.sin(a) * s - rand(25, 75), life: rand(0.45, 0.95), max: 0.95, col, r: rand(r * 0.65, r * 1.3) });
    }
  }
  function fxRing(x, y, r0, r1, col, dur = 0.42, w = 5, sq = 1) { rings.push({ x, y, r0, r1, col, life: dur, max: dur, w, sq }); }
  function fxPillar(x, gy, w, h, col, dur = 0.44) { parts.push({ t: 'pillar', x, y: gy, w, h, col, life: dur, max: dur }); }
  function fxShard(x, y, col, n = 14, spd = 400, r = 10) {
    for (let i = 0; i < n; i++) {
      const a = rand(-Math.PI, 0.2), s = rand(spd * 0.35, spd);
      parts.push({ t: 'shard', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, life: rand(0.45, 0.9), max: 0.9, col, r: rand(r * 0.5, r * 1.3), rot: rand(0, 6.28), vr: rand(-11, 11), grav: 650 });
    }
  }
  function fxBolt(x1, y1, x2, y2, col, segs = 7, jit = 30, dur = 0.24, w = 3) {
    const pts = [{ x: x1, y: y1 }];
    for (let i = 1; i < segs; i++) { const f = i / segs; pts.push({ x: lerp(x1, x2, f) + rand(-jit, jit), y: lerp(y1, y2, f) + rand(-jit * 0.5, jit * 0.5) }); }
    pts.push({ x: x2, y: y2 }); bolts.push({ pts, col, life: dur, max: dur, w });
  }
  function fxCrack(x, gy, col, span = 120) {
    const lines = [];
    for (let i = 0; i < 6; i++) {
      const a = rand(-0.2, Math.PI + 0.2), len = rand(span * 0.4, span), pts = [{ x, y: gy }];
      let cx = x, cy = gy;
      for (let s = 1; s <= 4; s++) { cx += Math.cos(a) * len * 0.25 + rand(-10, 10); cy += Math.sin(a) * len * 0.08 + rand(-2, 4); pts.push({ x: cx, y: cy }); }
      lines.push(pts);
    }
    cracks.push({ lines, col, life: 2.2, max: 2.2 }); if (cracks.length > 8) cracks.shift();
  }
  function fxBurstPhase(elem, x, cy, gy, col, sc) {
    fxRing(x, cy, 14, 240 * sc, col, 0.55, 8, 1);
    fxRing(x, gy, 18, 280 * sc, '#ffffff', 0.6, 5, 0.26);
    fxCrack(x, gy, col, 145 * sc);
    fxSpark(x, cy, col, 36, 520, 22, 260);
    fxSmoke(x, gy - 14, col, 10, 150, 34 * sc);
    if (elem === 'ice' || elem === 'frost') { fxShard(x, cy, '#e0f2fe', 24, 480, 12); fxPillar(x, gy, 88 * sc, 410 * sc, '#7dd3fc', 0.46); }
    else if (elem === 'fire' || elem === 'hellfire' || elem === 'blood') { fxPillar(x, gy, 108 * sc, 470 * sc, col, 0.5); fxBolt(x - 60, gy - 320 * sc, x, gy, '#ffcc33', 7, 32, 0.28, 3); }
    else { fxPillar(x, gy, 86 * sc, 390 * sc, col, 0.42); fxShard(x, cy, col, 18, 440, 10); for (let i = 0; i < 4; i++) fxBolt(x + rand(-80, 80), gy - 270 * sc, x + rand(-40, 40), gy, col, 7, 28, 0.3, 2.8); }
  }

  function getUnitGeom(cv, isPlayer) {
    const u = isPlayer ? B.P : B.F;
    const cssW = (u && u.w) || cv.offsetWidth || (isPlayer ? 240 : 320);
    const cssH = (u && u.h) || cv.offsetHeight || (isPlayer ? 270 : 330);
    const scale = isPlayer ? 1 : (u && u._v516VisualScale) || 1;
    const cx = (u && u.x != null) ? u.x : (isPlayer ? mc.x : foe.x);
    const footY = GY + ((u && u.y) || 0) + (isPlayer ? 0 : entryY);
    return { cssW, cssH, scale, cx, footY, facing: isPlayer ? mc.facing : foe.facing };
  }
  function getRigTipWorld(cv, isPlayer) {
    const m = cv && cv._rig;
    if (!m || !m.sc) return null;
    const g = getUnitGeom(cv, isPlayer);
    const Draw = RIG.DEFS[m.kind];
    const D = typeof Draw === 'function' ? Draw(m.o) : Draw;
    if (!D) return null;
    const dpr = m.dpr || (cv.width / Math.max(1, g.cssW));
    const fl = isPlayer ? 1 : (m.o.flip ? -1 : 1);
    const tip = m.tip || [45, -88];
    return {
      x: g.cx + (tip[0] - (D.ox || 0)) * (m.sc / dpr) * fl * g.scale,
      y: g.footY + tip[1] * (m.sc / dpr) * g.scale
    };
  }
  function getRigHandWorld(cv, isPlayer) {
    const m = cv && cv._rig;
    const g = getUnitGeom(cv, isPlayer);
    const Draw = m && RIG.DEFS[m.kind];
    const D = Draw ? (typeof Draw === 'function' ? Draw(m.o) : Draw) : null;
    const dpr = (m && m.dpr) || (cv.width / Math.max(1, g.cssW));
    const k = D ? (D.k || 1) : 1;
    const sc = m && m.sc ? (m.sc / dpr) * g.scale : 1;
    const fl = isPlayer ? 1 : (g.facing === -1 ? -1 : 1);
    const ox = (D && D.ox) || 0;
    return { x: g.cx + (14 * k - ox) * sc * fl, y: g.footY - (D && D.h ? Math.min(125, D.h * 0.56) : 112) * sc };
  }
  function getUnitHurtbox(cv, isPlayer) {
    const g = getUnitGeom(cv, isPlayer);
    const m = cv && cv._rig;
    const Draw = m && RIG.DEFS[m.kind];
    const D = Draw ? (typeof Draw === 'function' ? Draw(m.o) : Draw) : null;
    const dpr = (m && m.dpr) || (cv.width / Math.max(1, g.cssW));
    if (D && m && m.sc) {
      const sc = (m.sc / dpr) * g.scale;
      const bodyH = (isPlayer ? 174 : (D.h || 200) * 0.78) * sc;
      const bodyW = (isPlayer ? 56 : Math.max(68, (D.w || 160) * 0.42)) * sc;
      return { x: g.cx - bodyW * 0.5, y: g.footY - bodyH, w: bodyW, h: bodyH };
    }
    const w = (isPlayer ? 54 : 110) * g.scale, h = (isPlayer ? 145 : 190) * g.scale;
    return { x: g.cx - w * 0.5, y: g.footY - h, w, h };
  }
  function rectHit(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
  function circleHitRect(cx, cy, r, box) {
    const nx = clamp(cx, box.x, box.x + box.w), ny = clamp(cy, box.y, box.y + box.h);
    return (cx - nx) * (cx - nx) + (cy - ny) * (cy - ny) <= r * r;
  }
  function capHitRect(x1, y1, x2, y2, r, box) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
    const dist = (px, py) => {
      const t = l2 ? clamp(((px - x1) * dx + (py - y1) * dy) / l2, 0, 1) : 0;
      return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    };
    const cx = box.x + box.w * 0.5, cy = box.y + box.h * 0.5;
    if (dist(cx, cy) <= r + Math.max(box.w, box.h) * 0.34) return true;
    for (const [px, py] of [[box.x, box.y], [box.x + box.w, box.y], [box.x, box.y + box.h], [box.x + box.w, box.y + box.h]]) {
      if (dist(px, py) <= r) return true;
    }
    return false;
  }

  function registerBossHit(dmg, label, cx, cy, heavy, shape) {
    if (typeof B === 'undefined' || !B.on || B.over || !B.F || B.F.hp <= 0) return;
    if (B._v519HitIcd && B.now < B._v519HitIcd) return;
    const meta = PHASE_META[foe.id] || PHASE_META.goblin;
    const col = meta.cols[Math.min(2, foe.phaseTarget - 1)];
    if (B.now < B.inv) {
      if (B.now - B.dodgeT < 300 && typeof perfectDodge === 'function') (window.perfectDodge || perfectDodge)();
      else if (typeof num === 'function') num('MISS', B.P.x, mc.y - 40, 'm');
      fxRing(cx, cy, 8, 92, '#3fb6ff', 0.36, 4);
      fxSpark(cx, cy, '#3fb6ff', 14, 340, 18);
      return;
    }
    if (B.parry && B.now < B.parry) {
      B.parry = 0; B.riposte = 2;
      if (!B._parryStunCd || B.now >= B._parryStunCd) {
        B._parryStunCd = B.now + 4000;
        if (typeof F_stun === 'function') F_stun();
      }
      fxRing(cx, cy, 10, 120, '#ffcc33', 0.36, 6);
      fxSpark(cx, cy, '#fde047', 24, 480, 22);
      if (typeof num === 'function') num('PARRI ' + shape, B.P.x, mc.y - 60, 'm');
      if (typeof sfx === 'function') sfx('slF');
      return;
    }
    B._v519HitIcd = B.now + 240;
    const ratio = heavy ? clamp(dmg / 82, 0.85, 1.55) : clamp(dmg / 115, 0.38, 0.92);
    const phaseMul = 1 + Math.max(0, (foe.phaseTarget || 1) - 1) * 0.10;
    const baseRealDmg = (typeof eDmg === 'function') ? eDmg(ratio * phaseMul) : dmg;
    fxSpark(cx, cy, col, heavy ? 24 : 15, 440, 22);
    fxRing(cx, cy, 8, heavy ? 120 : 72, '#ff3355', 0.34, heavy ? 5 : 4);
    shakeMag = Math.max(shakeMag, heavy ? 13 : 7);
    intensity = clamp(intensity + (heavy ? 0.22 : 0.12), 0, 1);
    // Apply elemental debuff visual + badge to MC based on enemy element / move shape
    const sTag = String(shape || '').toUpperCase();
    if (sTag.includes('ASAM') || sTag.includes('RACUN') || sTag.includes('SPORA') || meta.elem === 'venom') applyStatus('mc', 'poison', 3400);
    else if (sTag.includes('LAVA') || sTag.includes('API') || sTag.includes('METEOR') || sTag.includes('GERH') || meta.elem === 'fire') applyStatus('mc', 'burn', 3200);
    else if (sTag.includes('ES') || sTag.includes('TOMBAK') || sTag.includes('KATEDRAL') || meta.elem === 'ice') applyStatus('mc', 'freeze', 2800);
    else if (sTag.includes('PETIR') || sTag.includes('TOTEM') || sTag.includes('KAWANAN') || sTag.includes('TEBAS') || meta.elem === 'shadow' || meta.elem === 'blood') applyStatus('mc', 'curse', 3200);
    if (typeof pHurt === 'function') {
      pHurt(baseRealDmg, { heavy: !!heavy, ranged: true, kind: 's', v516: true, label });
    }
  }

  // ---- 10. All 32 Unique Animated Skill Effects ----
  function spawnBossSkillFX(id, key, ph, mv) {
  const col = PHASE_META[id].cols[Math.min(2, ph - 1)];
  const acc = PHASE_META[id].cols[2];
  const dir = foe.facing;
  const hand = getRigHandWorld(Fcv, false);
  const tx = mc.x;
  const nScale = ph === 1 ? 0 : ph === 2 ? 1 : 2;

  if (id === 'goblin') {
    if (key === 's1') {
      // Spinning poisoned cleaver boomerangs + toxic puddles
      const cnt = 2 + nScale;
      for (let i = 0; i < cnt; i++) {
        skillEnts.push({ t: 'spin_cleaver', x: hand.x, y: GY - 82 - (i % 2) * 34, vx: dir * (410 + i * 75 + ph * 40), vy: 0, r: 30 + ph * 5, rot: 0, delay: i * 0.14, life: 1.15, max: 1.15, col, acc, dmg: mv.dmg, name: mv.name, hit: false });
      }
    } else if (key === 's2') {
      // Arcing spore mortar bombs -> billowing toxic gas clouds
      const cnt = 2 + nScale;
      for (let i = 0; i < cnt; i++) {
        const destX = clamp(tx + (i - (cnt - 1) * 0.5) * 90, 90, W - 90);
        const flight = 0.52 + i * 0.09;
        skillEnts.push({ t: 'spore_bomb', x: hand.x, y: hand.y - 20, sx: hand.x, sy: hand.y - 20, dx: destX, dy: GY - 10, flight, elapsed: 0, life: flight + 0.95, max: flight + 0.95, col, acc, r: 58 + ph * 10, dmg: mv.dmg, name: mv.name, detonated: false, hit: false });
      }
    } else if (key === 's3') {
      // Carved Shaman Totems rising out of ground + emerald lightning chains
      const xs = ph === 1 ? [tx - 105, tx + 105] : ph === 2 ? [tx - 140, tx, tx + 140] : [tx - 175, tx - 60, tx + 60, tx + 175];
      xs.forEach((px, i) => skillEnts.push({ t: 'totem', x: clamp(px, 75, W - 75), y: GY, delay: i * 0.08, life: 1.35, max: 1.35, col, acc, r: 44, dmg: mv.dmg, name: mv.name, hit: false, struck: false }));
    } else if (key === 'ult') {
      [-150, 0, 150].forEach((ox, i) => skillEnts.push({ t: 'totem', x: clamp(tx + ox, 75, W - 75), y: GY, delay: 0.12 + i * 0.08, life: 1.5, max: 1.5, col: '#82ff3c', acc: '#ffcc33', r: 52, dmg: mv.dmg * 0.45, name: mv.name, hit: false, struck: false }));
      skillEnts.push({ t: 'blink_slash', x: tx, y: GY - 95, ang: 0.42, len: 520, delay: 0.55, life: 0.72, max: 0.72, col: '#9eff6a', acc: '#fff', dmg: mv.dmg, name: mv.name, hit: false });
      skillEnts.push({ t: 'blink_slash', x: tx, y: GY - 95, ang: -0.42, len: 520, delay: 0.65, life: 0.72, max: 0.72, col: '#ffcc33', acc: '#fff', dmg: mv.dmg * 0.6, name: mv.name, hit: false });
    }
  } else if (id === 'wolf') {
    if (key === 's1') {
      // Iron chain whip + 3-claw rip marks on MC
      skillEnts.push({ t: 'chain_whip', ox: hand.x, oy: GY - 92, tx: tx + dir * 48, ty: GY - 92, delay: 0.14, life: 0.68, max: 0.68, col, acc, dmg: mv.dmg, name: mv.name, hit: false, ph });
      if (ph >= 2) skillEnts.push({ t: 'claw_rip', x: tx, y: GY - 95, dir, delay: 0.34, life: 0.55, max: 0.55, col: '#ff3b5c', dmg: mv.dmg * 0.6, name: mv.name, hit: false });
    } else if (key === 's2') {
      // Blizzard breath cone filled with high-speed jagged ice shards
      skillEnts.push({ t: 'frost_cone', x: hand.x, y: GY - 115, dir, reach: 440 + ph * 50, life: 0.88, max: 0.88, delay: 0.14, col: '#7dd3fc', acc: '#ffffff', dmg: mv.dmg, name: mv.name, hit: false });
    } else if (key === 's3') {
      // Sonic howl rings + sequential icicle stalagmites erupting toward MC
      const cnt = 4 + nScale * 2;
      for (let i = 0; i < cnt; i++) {
        const ix = clamp(foe.x + dir * (95 + i * 76), 70, W - 70);
        skillEnts.push({ t: 'icicle_spike', x: ix, y: GY, h: 120 + (i % 2) * 46 + ph * 22, delay: 0.16 + i * 0.085, life: 0.88, max: 0.88, col: '#7dd3fc', acc: '#fff', dmg: mv.dmg, name: mv.name, hit: false });
      }
      skillEnts.push({ t: 'sonic_howl', x: hand.x, y: GY - 125, dir, delay: 0.08, life: 0.72, max: 0.72, col, dmg: mv.dmg * 0.5, name: mv.name, hit: false });
    } else if (key === 'ult') {
      // Giant spectral wolf jaw snapping shut around MC inside blizzard
      skillEnts.push({ t: 'frost_cone', x: foe.x, y: GY - 110, dir, reach: 560, life: 1.0, max: 1.0, delay: 0.1, col: '#7dd3fc', acc: '#ff3b5c', dmg: mv.dmg * 0.4, name: mv.name, hit: false });
      skillEnts.push({ t: 'wolf_jaw', x: tx, y: GY - 95, size: 175 + ph * 25, delay: 0.34, life: 0.92, max: 0.92, col: '#e0f2fe', acc: '#ff2a4a', dmg: mv.dmg, name: mv.name, hit: false });
    }
  } else if (id === 'kasaka') {
    if (key === 's1') {
      // Undulating sine-wave serpentine venom whip
      skillEnts.push({ t: 'venom_whip', ox: hand.x, oy: GY - 92, dir, len: 390 + ph * 55, delay: 0.14, life: 0.78, max: 0.78, col, acc, dmg: mv.dmg, name: mv.name, hit: false });
      if (ph === 3) skillEnts.push({ t: 'venom_whip', ox: hand.x, oy: GY - 135, dir, len: 480, delay: 0.32, life: 0.78, max: 0.78, col: acc, acc: col, dmg: mv.dmg * 0.7, name: mv.name, hit: false });
    } else if (key === 's2') {
      // Acid globules arcing down -> bubbling corrosive pools
      const cnt = 2 + nScale;
      for (let i = 0; i < cnt; i++) {
        const px = clamp(tx + (i - (cnt - 1) * 0.5) * 95, 90, W - 90);
        skillEnts.push({ t: 'acid_pool', x: px, y: GY, w: 96 + ph * 14, delay: 0.16 + i * 0.1, life: 1.45, max: 1.45, col: '#00f5c4', acc: '#b6ff5a', dmg: mv.dmg * 0.65, name: mv.name, hit: false });
      }
    } else if (key === 's3') {
      // Double-helix venom vortex tornado wrapping directly around MC
      skillEnts.push({ t: 'vortex_helix', x: tx, y: GY, w: 112 + ph * 16, h: 310 + ph * 30, delay: 0.18, life: 1.25, max: 1.25, col: '#00f5c4', acc: '#c084fc', dmg: mv.dmg, name: mv.name, hit: false });
    } else if (key === 'ult') {
      skillEnts.push({ t: 'vortex_helix', x: tx, y: GY, w: 165, h: 380, delay: 0.12, life: 1.25, max: 1.25, col: '#00f5c4', acc: '#ff3b8e', dmg: mv.dmg * 0.45, name: mv.name, hit: false });
      skillEnts.push({ t: 'twin_fangs', x: tx, y: GY - 95, size: 170 + ph * 20, delay: 0.42, life: 0.9, max: 0.9, col: '#e0f2fe', acc: '#00f5c4', dmg: mv.dmg, name: mv.name, hit: false });
    }
  } else if (id === 'orc') {
    if (key === 's1') {
      // Blazing double-axe vortex wheel tearing across stage
      const cnt = ph >= 3 ? 2 : 1;
      for (let i = 0; i < cnt; i++) {
        skillEnts.push({ t: 'axe_wheel', x: hand.x, y: GY - 82, vx: dir * (430 + i * 110 + ph * 45), r: 58 + ph * 10, rot: 0, delay: 0.14 + i * 0.2, life: 1.1, max: 1.1, col: '#ff4d2e', acc: '#fde047', dmg: mv.dmg, name: mv.name, hit: false });
      }
    } else if (key === 's2') {
      // Sequential zigzag magma geyser eruptions cracking outward
      const cnt = 4 + nScale * 2;
      for (let i = 0; i < cnt; i++) {
        const lx = clamp(foe.x + dir * (95 + i * 82), 70, W - 70);
        skillEnts.push({ t: 'lava_geyser', x: lx, y: GY, w: 68 + ph * 8, h: 195 + (i % 2) * 55 + ph * 28, delay: 0.16 + i * 0.095, life: 0.88, max: 0.88, col: '#ff3d00', acc: '#fde047', dmg: mv.dmg, name: mv.name, hit: false });
      }
    } else if (key === 's3') {
      // Volcanic flaming boulders raining diagonally from sky
      const cnt = 3 + nScale;
      for (let i = 0; i < cnt; i++) {
        const destX = clamp(tx + (i - (cnt - 1) * 0.5) * 95, 80, W - 80);
        skillEnts.push({ t: 'meteor', x: destX - dir * 240, y: -90 - i * 40, sx: destX - dir * 240, sy: -90, dx: destX, dy: GY - 12, flight: 0.44 + i * 0.09, elapsed: 0, life: 0.92 + i * 0.09, max: 0.92 + i * 0.09, r: 34 + ph * 6, col: '#ff3d00', acc: '#fde047', dmg: mv.dmg, name: mv.name, hit: false, boom: false });
      }
    } else if (key === 'ult') {
      [-120, 0, 120].forEach((ox, i) => skillEnts.push({ t: 'lava_geyser', x: clamp(tx + ox, 75, W - 75), y: GY, w: 96, h: 320, delay: 0.16 + i * 0.09, life: 1.05, max: 1.05, col: '#ff2400', acc: '#fff08a', dmg: mv.dmg * 0.45, name: mv.name, hit: false }));
      skillEnts.push({ t: 'blink_slash', x: tx, y: GY - 105, ang: 0.72, len: 500, delay: 0.45, life: 0.76, max: 0.76, col: '#ff3d00', acc: '#fff08a', dmg: mv.dmg, name: mv.name, hit: false });
      skillEnts.push({ t: 'blink_slash', x: tx, y: GY - 105, ang: -0.72, len: 500, delay: 0.52, life: 0.76, max: 0.76, col: '#fde047', acc: '#fff', dmg: mv.dmg * 0.7, name: mv.name, hit: false });
    }
  } else if (id === 'baran') {
    if (key === 's1') {
      // Rapid fan of demonic hellfire crescent slashes
      const cnt = 3 + nScale;
      for (let i = 0; i < cnt; i++) {
        skillEnts.push({ t: 'blood_crescent', x: foe.x + dir * 70, y: GY - 96 + (i - 1) * 28, vx: dir * (560 + ph * 60), vy: (i - (cnt - 1) * 0.5) * 45, r: 74 + ph * 10, ang: (i % 2 ? 0.3 : -0.25), delay: 0.1 + i * 0.13, life: 0.9, max: 0.9, col: '#ff2a55', acc: '#ffcc33', dmg: mv.dmg, name: mv.name, hit: false });
      }
    } else if (key === 's2') {
      // Hell-seal pentagram ground circles + branching white-crimson sky lightning
      const cnt = 2 + nScale;
      for (let i = 0; i < cnt; i++) {
        const px = clamp(tx + (i - (cnt - 1) * 0.5) * 115, 85, W - 85);
        skillEnts.push({ t: 'seal_bolt', x: px, y: GY, w: 92 + ph * 12, delay: 0.1 + i * 0.14, life: 1.05, max: 1.05, col: '#ff2a55', acc: '#ffcc33', dmg: mv.dmg, name: mv.name, hit: false, fired: false });
      }
    } else if (key === 's3') {
      // Towering rolling wall of golden-crimson hellfire
      skillEnts.push({ t: 'fire_wall', x: foe.x + dir * 80, y: GY, vx: dir * (340 + ph * 45), w: 96 + ph * 18, h: 250 + ph * 35, delay: 0.2, life: 1.35, max: 1.35, col: '#ff3b1f', acc: '#ffcc33', dmg: mv.dmg, name: mv.name, hit: false });
    } else if (key === 'ult') {
      // Descending burning eclipse orb firing radial lightning beams + giant cleave
      skillEnts.push({ t: 'eclipse_orb', x: tx, y: GY - 230, r: 78 + ph * 14, delay: 0.12, life: 1.35, max: 1.35, col: '#ffcc33', acc: '#ff2a55', dmg: mv.dmg, name: mv.name, hit: false, fired: false });
      [-150, 0, 150].forEach((ox, i) => skillEnts.push({ t: 'seal_bolt', x: clamp(tx + ox, 85, W - 85), y: GY, w: 96, delay: 0.34 + i * 0.08, life: 0.95, max: 0.95, col: '#ffcc33', acc: '#ff2a55', dmg: mv.dmg * 0.45, name: mv.name, hit: false, fired: false }));
    }
  } else if (id === 'frost') {
    if (key === 's1') {
      // Cascading crystalline ice-spike ridge
      const cnt = 5 + nScale * 2;
      for (let i = 0; i < cnt; i++) {
        skillEnts.push({ t: 'icicle_spike', x: clamp(foe.x + dir * (90 + i * 68), 70, W - 70), y: GY, h: 115 + (i % 3) * 40 + ph * 22, delay: 0.16 + i * 0.065, life: 0.95, max: 0.95, col: '#38bdf8', acc: '#e0f2fe', dmg: mv.dmg, name: mv.name, hit: false });
      }
    } else if (key === 's2') {
      // Multi-layered refracting aurora prism laser beam
      skillEnts.push({ t: 'prism_beam', x: hand.x, y: GY - 102, dir, len: 640 + ph * 60, h: 48 + ph * 12, delay: 0.22, life: 0.95, max: 0.95, col: '#7dd3fc', acc: '#c084fc', dmg: mv.dmg, name: mv.name, hit: false });
    } else if (key === 's3') {
      // Floating geometric ice spears materializing in sky above MC and firing down
      const cnt = 3 + nScale * 2;
      for (let i = 0; i < cnt; i++) {
        const sx = clamp(tx + (i - (cnt - 1) * 0.5) * 68, 70, W - 70);
        skillEnts.push({ t: 'sky_spear', x: sx, y: GY - 340, tx: sx, ty: GY, delay: 0.1 + i * 0.08, life: 0.92, max: 0.92, col: '#7dd3fc', acc: '#fff', dmg: mv.dmg * 0.72, name: mv.name, hit: false, dropped: false });
      }
    } else if (key === 'ult') {
      // Translucent snowflake cathedral lattice shattering around MC
      skillEnts.push({ t: 'cathedral_shatter', x: tx, y: GY - 125, r: 190 + ph * 26, delay: 0.14, life: 1.25, max: 1.25, col: '#e0f2fe', acc: '#c084fc', dmg: mv.dmg, name: mv.name, hit: false, shattered: false });
    }
  } else if (id === 'antqueen') {
    if (key === 's1') {
      // Rapid magenta/amber X-scissor razor arcs
      const cnt = 3 + nScale;
      for (let i = 0; i < cnt; i++) {
        skillEnts.push({ t: 'blink_slash', x: tx + rand(-24, 24), y: GY - 96 + rand(-28, 28), ang: (i % 2 ? 0.52 : -0.52) + rand(-0.15, 0.15), len: 310 + ph * 35, delay: 0.12 + i * 0.12, life: 0.62, max: 0.62, col: i % 2 ? '#e879f9' : '#ffb02e', acc: '#fff', dmg: mv.dmg * 0.75, name: mv.name, hit: false });
      }
    } else if (key === 's2') {
      // Honeycomb cluster of golden corrosive acid orbs
      const cnt = 4 + nScale * 2;
      for (let i = 0; i < cnt; i++) {
        const destX = clamp(tx + (i - (cnt - 1) * 0.5) * 58, 70, W - 70);
        skillEnts.push({ t: 'spore_bomb', x: hand.x, y: hand.y - 30, sx: hand.x, sy: hand.y - 30, dx: destX, dy: GY - 10, flight: 0.36 + i * 0.06, elapsed: 0, life: 0.92 + i * 0.06, max: 0.92 + i * 0.06, col: '#ffb02e', acc: '#e879f9', r: 44 + ph * 6, dmg: mv.dmg * 0.6, name: mv.name, detonated: false, hit: false });
      }
    } else if (key === 's3') {
      // Animated flapping chitin insect swarm wave surging across arena
      skillEnts.push({ t: 'swarm_wave', x: foe.x, y: GY - 96, vx: dir * (510 + ph * 55), w: 180 + ph * 25, h: 170, delay: 0.12, life: 1.35, max: 1.35, col: '#e879f9', acc: '#ff9e2c', dmg: mv.dmg, name: mv.name, hit: false, seed: Math.random() * 100 });
    } else if (key === 'ult') {
      skillEnts.push({ t: 'swarm_wave', x: foe.x, y: GY - 100, vx: dir * 560, w: 220, h: 210, delay: 0.1, life: 1.25, max: 1.25, col: '#e879f9', acc: '#ff2e63', dmg: mv.dmg * 0.45, name: mv.name, hit: false, seed: 7 });
      [-0.55, 0.55].forEach((a, i) => skillEnts.push({ t: 'blink_slash', x: tx, y: GY - 95, ang: a, len: 500, delay: 0.48 + i * 0.08, life: 0.72, max: 0.72, col: '#ff2e63', acc: '#ff9e2c', dmg: mv.dmg, name: mv.name, hit: false }));
    }
  } else if (id === 'boss_igris') {
    if (key === 's1') {
      // 5 blazing high-contrast crimson/white blink slashes crisscrossing MC
      const cnt = 4 + nScale;
      const angs = [-0.45, 0.35, -1.05, 0.92, 0.04, -0.22];
      for (let i = 0; i < cnt; i++) {
        skillEnts.push({ t: 'blink_slash', x: tx + rand(-28, 28), y: GY - 98 + rand(-26, 26), ang: angs[i % angs.length], len: 390 + ph * 45, delay: 0.1 + i * 0.095, life: 0.66, max: 0.66, col: '#ff003c', acc: '#ffffff', dmg: mv.dmg * 0.65, name: mv.name, hit: false });
      }
    } else if (key === 's2') {
      // Massive spinning vertical Blood-Moon Crescent blade crossing the arena
      skillEnts.push({ t: 'blood_crescent', x: foe.x + dir * 70, y: GY - 102, vx: dir * (580 + ph * 70), vy: 0, r: 96 + ph * 16, ang: 0, delay: 0.18, life: 1.05, max: 1.05, col: '#ff003c', acc: '#ff99b8', dmg: mv.dmg, name: mv.name, hit: false });
    } else if (key === 's3') {
      // Blink dash-through crimson dimension-rend horizontal lance!
      skillEnts.push({ t: 'blink_slash', x: tx, y: GY - 96, ang: 0, len: 680, delay: 0.22, life: 0.78, max: 0.78, col: '#ff003c', acc: '#ffffff', dmg: mv.dmg, name: mv.name, hit: false });
      foe.x = clamp(tx + dir * 180, 120, W - 120);
      foe.facing = mc.x < foe.x ? -1 : 1;
      if (Fcv._rig) Fcv._rig.o.flip = foe.facing === -1;
      fxSpark(tx, GY - 96, '#ff003c', 26, 520, 26);
    } else if (key === 'ult') {
      // 8 floating spectral swords form a rotating ring around MC, fire inward, then eclipse cross-slash!
      const cnt = 6 + nScale * 2;
      for (let i = 0; i < cnt; i++) {
        const a = (i / cnt) * Math.PI * 2;
        skillEnts.push({ t: 'mandala_sword', cx: tx, cy: GY - 98, ang: a, r0: 175 + ph * 18, delay: 0.08 + i * 0.04, life: 1.15, max: 1.15, col: '#ff003c', acc: '#ffffff', dmg: mv.dmg * 0.35, name: mv.name, hit: false, fired: false });
      }
      skillEnts.push({ t: 'blink_slash', x: tx, y: GY - 98, ang: -0.22, len: 740, delay: 0.62, life: 0.85, max: 0.85, col: '#ff003c', acc: '#ffffff', dmg: mv.dmg, name: mv.name, hit: false });
    }
  }
}
  function updateAndCheckSkillEnts(dt, mcBox) {
  for (let i = skillEnts.length - 1; i >= 0; i--) {
    const e = skillEnts[i];
    if (e.delay > 0) { e.delay -= dt; continue; }
    e.life -= dt;
    if (e.life <= 0) { skillEnts.splice(i, 1); continue; }
    const p = 1 - clamp(e.life / e.max, 0, 1);

    if (e.t === 'spin_cleaver' || e.t === 'axe_wheel') {
      e.x += e.vx * dt; e.y += (e.vy || 0) * dt; e.rot += dt * (e.t === 'axe_wheel' ? 18 : 22);
      if (Math.random() < 0.55) fxSpark(e.x, e.y, e.acc, 1, 180, 12);
      activeHitboxes.push({ t: 'circle', x: e.x, y: e.y, r: e.r, act: true });
      if (!e.hit && circleHitRect(e.x, e.y, e.r, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, e.x, e.y, e.t === 'axe_wheel', 'BLADE'); }
    } else if (e.t === 'spore_bomb' || e.t === 'meteor') {
      if (!e.detonated && !e.boom) {
        e.elapsed += dt;
        const k = clamp(e.elapsed / e.flight, 0, 1);
        const arc = e.t === 'spore_bomb' ? -Math.sin(k * Math.PI) * 180 : 0;
        e.x = lerp(e.sx, e.dx, k); e.y = lerp(e.sy, e.dy, k) + arc;
        if (e.t === 'meteor' && Math.random() < 0.7) fxSmoke(e.x, e.y, e.col, 1, 60, 22);
        if (k >= 1) {
          e.detonated = e.boom = true;
          fxRing(e.x, GY, 12, e.r * 1.45, e.col, 0.45, 6, 0.3);
          fxSmoke(e.x, GY - 18, e.col, 8, 120, e.r * 0.55);
          fxCrack(e.x, GY, e.col, e.r);
          fxSpark(e.x, GY - 16, e.acc, 16, 420, 18);
          sfx(e.t === 'meteor' ? 'eSlam' : 'eAcid'); shakeMag = Math.max(shakeMag, e.t === 'meteor' ? 11 : 6);
        }
      } else {
        activeHitboxes.push({ t: 'circle', x: e.x, y: GY - 22, r: e.r, act: true });
        if (!e.hit && circleHitRect(e.x, GY - 22, e.r, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, e.x, GY - 48, e.t === 'meteor', e.t === 'meteor' ? 'METEOR' : 'SPORA'); }
      }
    } else if (e.t === 'totem') {
      const box = { x: e.x - e.r * 0.55, y: GY - 290, w: e.r * 1.1, h: 290 };
      const act = p > 0.25 && p < 0.72;
      activeHitboxes.push({ t: 'rect', ...box, act });
      if (act && !e.struck) {
        e.struck = true;
        fxBolt(e.x, GY - 340, e.x, GY, e.col, 8, 22, 0.32, 3.5);
        fxRing(e.x, GY, 10, 95, e.acc, 0.4, 5, 0.28);
        sfx('eBolt');
      }
      if (act && !e.hit && rectHit(box, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, e.x, GY - 90, true, 'TOTEM'); }
    } else if (e.t === 'chain_whip') {
      const ext = p < 0.45 ? eo3(p / 0.45) : 1 - clamp((p - 0.55) / 0.45, 0, 1);
      const ex = lerp(e.ox, e.tx, ext), ey = lerp(e.oy, e.ty, ext);
      activeHitboxes.push({ t: 'cap', x1: e.ox, y1: e.oy, x2: ex, y2: ey, r: 22, act: ext > 0.35 });
      if (!e.hit && ext > 0.35 && capHitRect(e.ox, e.oy, ex, ey, 22, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, ex, ey, false, 'RANTAI'); }
    } else if (e.t === 'claw_rip' || e.t === 'wolf_jaw' || e.t === 'twin_fangs') {
      const act = p > 0.35 && p < 0.68;
      const rad = (e.size || 120) * 0.55;
      activeHitboxes.push({ t: 'circle', x: e.x, y: e.y, r: rad, act });
      if (act && !e.hit) {
        if (circleHitRect(e.x, e.y, rad, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, e.x, e.y, true, e.t === 'claw_rip' ? 'CAKAR' : 'RAHANG'); }
      }
    } else if (e.t === 'frost_cone' || e.t === 'prism_beam') {
      const act = p > 0.14 && p < 0.85;
      const rx = e.dir === 1 ? e.x : e.x - (e.reach || e.len);
      const w = e.reach || e.len, h = e.t === 'frost_cone' ? 115 : (e.h || 54);
      const box = { x: rx, y: e.y - h * 0.5, w, h };
      activeHitboxes.push({ t: 'rect', ...box, act });
      if (act && Math.random() < 0.65) fxShard(e.x + e.dir * rand(60, w * 0.85), e.y + rand(-h * 0.4, h * 0.4), '#e0f2fe', 1, 280, 7);
      if (act && !e.hit && rectHit(box, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, mc.x, e.y, false, e.t === 'prism_beam' ? 'PRISMA' : 'ES'); }
    } else if (e.t === 'icicle_spike' || e.t === 'lava_geyser') {
      const act = p > 0.1 && p < 0.68;
      const w = e.w || 58, h = e.h * (act ? 1 : 0.4);
      const box = { x: e.x - w * 0.5, y: GY - h, w, h };
      activeHitboxes.push({ t: 'rect', ...box, act });
      if (act && !e.hit && rectHit(box, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, e.x, GY - h * 0.5, true, e.t === 'lava_geyser' ? 'LAHAR' : 'ES'); }
    } else if (e.t === 'sonic_howl') {
      const r = lerp(24, 340, eo3(p));
      activeHitboxes.push({ t: 'circle', x: e.x, y: e.y, r: Math.min(r, 260), act: p > 0.15 && p < 0.65 });
      if (!e.hit && p > 0.25 && circleHitRect(e.x, e.y, r * 0.85, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, mc.x, mc.y || GY - 80, false, 'LOLONG'); }
    } else if (e.t === 'venom_whip') {
      const ext = Math.sin(p * Math.PI);
      const ex = e.ox + e.dir * e.len * ext;
      activeHitboxes.push({ t: 'cap', x1: e.ox, y1: e.oy, x2: ex, y2: e.oy + Math.sin(p * 12) * 26, r: 24, act: ext > 0.35 });
      if (!e.hit && ext > 0.35 && capHitRect(e.ox, e.oy, ex, e.oy, 24, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, mc.x, e.oy, false, 'CAMBUK'); }
    } else if (e.t === 'acid_pool' || e.t === 'vortex_helix') {
      const box = e.t === 'acid_pool' ? { x: e.x - e.w * 0.5, y: GY - 42, w: e.w, h: 42 } : { x: e.x - e.w * 0.5, y: GY - e.h, w: e.w, h: e.h };
      const act = p > 0.15 && p < 0.88;
      activeHitboxes.push({ t: 'rect', ...box, act });
      if (act && !e.hit && rectHit(box, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, e.x, GY - (e.t === 'acid_pool' ? 24 : 110), e.t === 'vortex_helix', e.t === 'acid_pool' ? 'ASAM' : 'VORTEX'); }
    } else if (e.t === 'blood_crescent' || e.t === 'fire_wall' || e.t === 'swarm_wave') {
      e.x += e.vx * dt; if (e.vy) e.y += e.vy * dt;
      if (e.t === 'blood_crescent') {
        activeHitboxes.push({ t: 'circle', x: e.x, y: e.y, r: e.r * 0.72, act: true });
        if (!e.hit && circleHitRect(e.x, e.y, e.r * 0.72, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, e.x, e.y, true, 'SABIT'); }
      } else {
        const box = { x: e.x - e.w * 0.5, y: (e.t === 'fire_wall' ? GY - e.h : e.y - e.h * 0.5), w: e.w, h: e.h };
        activeHitboxes.push({ t: 'rect', ...box, act: true });
        if (!e.hit && rectHit(box, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, e.x, GY - 90, true, e.t === 'fire_wall' ? 'API' : 'KAWANAN'); }
      }
    } else if (e.t === 'seal_bolt') {
      const act = p > 0.44 && p < 0.78;
      const box = { x: e.x - e.w * 0.45, y: GY - 360, w: e.w * 0.9, h: 360 };
      activeHitboxes.push({ t: 'rect', ...box, act });
      if (act && !e.fired) {
        e.fired = true; fxBolt(e.x, GY - 420, e.x, GY, e.acc, 9, 34, 0.34, 4.5); fxCrack(e.x, GY, e.col, 100); fxRing(e.x, GY, 10, 110, e.acc, 0.4, 6, 0.28); sfx('eBolt'); shakeMag = Math.max(shakeMag, 10);
      }
      if (act && !e.hit && rectHit(box, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, e.x, GY - 90, true, 'PETIR'); }
    } else if (e.t === 'eclipse_orb') {
      const act = p > 0.36 && p < 0.85;
      if (act && !e.fired) { e.fired = true; fxRing(e.x, e.y, 16, 260, e.col, 0.5, 8); fxBolt(e.x, e.y, e.x, GY, e.acc, 8, 28, 0.38, 5); sfx('ultHit'); shakeMag = Math.max(shakeMag, 16); }
      activeHitboxes.push({ t: 'circle', x: e.x, y: GY - 95, r: e.r * 1.4, act });
      if (act && !e.hit && circleHitRect(e.x, GY - 95, e.r * 1.4, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, e.x, GY - 95, true, 'GERHANA'); }
    } else if (e.t === 'sky_spear') {
      const dropP = clamp((p - 0.38) / 0.22, 0, 1);
      e.y = lerp(GY - 340, GY - 18, dropP);
      const act = p >= 0.52 && p < 0.82;
      if (act && !e.dropped) { e.dropped = true; fxShard(e.x, GY - 16, e.col, 10, 340, 9); fxRing(e.x, GY, 6, 65, e.acc, 0.3, 4, 0.28); sfx('eIce'); }
      const box = { x: e.x - 26, y: e.y - 90, w: 52, h: 110 };
      activeHitboxes.push({ t: 'rect', ...box, act });
      if (act && !e.hit && rectHit(box, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, e.x, GY - 60, false, 'TOMBAK ES'); }
    } else if (e.t === 'cathedral_shatter') {
      const act = p > 0.45 && p < 0.78;
      if (act && !e.shattered) { e.shattered = true; fxShard(e.x, e.y, '#e0f2fe', 34, 560, 14); fxShard(e.x, e.y, '#c084fc', 18, 480, 11); fxRing(e.x, e.y, 20, e.r * 1.4, '#7dd3fc', 0.55, 8); sfx('eIce'); shakeMag = Math.max(shakeMag, 16); }
      activeHitboxes.push({ t: 'circle', x: e.x, y: e.y, r: e.r * 0.88, act });
      if (act && !e.hit && circleHitRect(e.x, e.y, e.r * 0.88, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, e.x, e.y, true, 'KATEDRAL'); }
    } else if (e.t === 'blink_slash') {
      const act = p > 0.22 && p < 0.56;
      const dx = Math.cos(e.ang) * e.len * 0.5, dy = Math.sin(e.ang) * e.len * 0.5;
      activeHitboxes.push({ t: 'cap', x1: e.x - dx, y1: e.y - dy, x2: e.x + dx, y2: e.y + dy, r: 22, act });
      if (act && !e.hit && capHitRect(e.x - dx, e.y - dy, e.x + dx, e.y + dy, 22, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, e.x, e.y, true, 'TEBASAN'); }
    } else if (e.t === 'mandala_sword') {
      const spin = p < 0.48 ? e.ang + p * 3.2 : e.ang + 0.48 * 3.2;
      const rad = p < 0.48 ? e.r0 : lerp(e.r0, 18, clamp((p - 0.48) / 0.2, 0, 1));
      const sx = e.cx + Math.cos(spin) * rad, sy = e.cy + Math.sin(spin) * rad;
      const act = p > 0.56 && p < 0.82;
      if (act && !e.fired) { e.fired = true; fxSpark(e.cx, e.cy, e.col, 8, 360, 16); sfx('slF'); }
      activeHitboxes.push({ t: 'circle', x: sx, y: sy, r: 26, act });
      if (act && !e.hit && circleHitRect(sx, sy, 26, mcBox)) { e.hit = true; registerBossHit(e.dmg, e.name, e.cx, e.cy, false, 'PEDANG'); }
    }
  }
}
  function drawSkillEnts(c) {
  for (const e of skillEnts) {
    if (e.delay > 0) continue;
    const p = 1 - clamp(e.life / e.max, 0, 1);
    const a = Math.min(clamp(p / 0.12, 0, 1), clamp((1 - p) / 0.2, 0, 1));
    c.save(); c.globalAlpha = a;

    if (e.t === 'spin_cleaver' || e.t === 'axe_wheel') {
      c.translate(e.x, e.y); c.rotate(e.rot); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = e.col; c.lineWidth = e.t === 'axe_wheel' ? 14 : 9;
      c.beginPath(); c.arc(0, 0, e.r * 0.78, 0, Math.PI * 2); c.stroke();
      for (let i = 0; i < (e.t === 'axe_wheel' ? 4 : 3); i++) {
        c.rotate(Math.PI * 2 / (e.t === 'axe_wheel' ? 4 : 3));
        c.fillStyle = i % 2 ? e.acc : e.col;
        c.beginPath(); c.moveTo(0, -e.r * 0.2); c.quadraticCurveTo(e.r * 0.85, -e.r * 0.55, e.r, 0); c.quadraticCurveTo(e.r * 0.5, e.r * 0.28, 0, e.r * 0.1); c.closePath(); c.fill();
      }
      c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 7, 0, Math.PI * 2); c.fill();
    } else if (e.t === 'spore_bomb' || e.t === 'meteor') {
      if (!e.detonated && !e.boom) {
        const mr = e.t === 'meteor' ? e.r * 0.75 : 14;
        drawGlow(c, e.x, e.y, mr * 2.1, e.col, a * 0.6);
        c.fillStyle = e.col;
        c.beginPath(); c.arc(e.x, e.y, mr, 0, Math.PI * 2); c.fill();
        c.fillStyle = e.acc; c.beginPath(); c.arc(e.x - 3, e.y - 3, e.t === 'meteor' ? e.r * 0.35 : 6, 0, Math.PI * 2); c.fill();
      } else {
        const g = c.createRadialGradient(e.x, GY - 18, 6, e.x, GY - 18, e.r);
        g.addColorStop(0, hexRgba(e.acc, 0.55)); g.addColorStop(0.6, hexRgba(e.col, 0.32)); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.beginPath(); c.ellipse(e.x, GY - 12, e.r, e.r * 0.5, 0, 0, Math.PI * 2); c.fill();
      }
    } else if (e.t === 'totem') {
      const rise = eo3(clamp(p / 0.22, 0, 1)), h = 110 * rise;
      c.fillStyle = '#182418'; c.strokeStyle = e.col; c.lineWidth = 2.5;
      c.fillRect(e.x - 16, GY - h, 32, h); c.strokeRect(e.x - 16, GY - h, 32, h);
      if (rise > 0.7) { drawGlow(c, e.x, GY - h + 22, 24, e.col, a * 0.65); c.fillStyle = e.acc; c.beginPath(); c.arc(e.x - 6, GY - h + 22, 4, 0, Math.PI * 2); c.arc(e.x + 6, GY - h + 22, 4, 0, Math.PI * 2); c.fill(); }
    } else if (e.t === 'chain_whip') {
      const ext = p < 0.45 ? eo3(p / 0.45) : 1 - clamp((p - 0.55) / 0.45, 0, 1);
      const ex = lerp(e.ox, e.tx, ext), ey = lerp(e.oy, e.ty, ext);
      c.strokeStyle = '#cbd5e1'; c.lineWidth = 5; c.setLineDash([12, 6]);
      c.beginPath(); c.moveTo(e.ox, e.oy); c.lineTo(ex, ey); c.stroke(); c.setLineDash([]);
      drawGlow(c, ex, ey, 28, e.col, a * 0.65);
      c.fillStyle = e.acc;
      c.beginPath(); c.moveTo(ex + 22 * Math.sign(e.tx - e.ox || 1), ey); c.lineTo(ex - 8 * Math.sign(e.tx - e.ox || 1), ey - 14); c.lineTo(ex - 8 * Math.sign(e.tx - e.ox || 1), ey + 14); c.closePath(); c.fill();
    } else if (e.t === 'claw_rip') {
      c.translate(e.x, e.y); c.globalCompositeOperation = 'lighter';
      [-26, 0, 26].forEach(oy => {
        c.strokeStyle = e.col; c.lineWidth = 8 * (1 - p * 0.7); c.beginPath(); c.moveTo(-64, oy - 34); c.quadraticCurveTo(0, oy, 64, oy + 34); c.stroke();
        c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke();
      });
    } else if (e.t === 'wolf_jaw' || e.t === 'twin_fangs') {
      const close = eo3(clamp(p / 0.36, 0, 1)), gap = lerp(e.size * 0.9, 6, close);
      drawGlow(c, e.x, e.y, e.size * 0.9, e.acc, a * 0.45);
      c.translate(e.x, e.y); c.fillStyle = e.col;
      if (e.t === 'wolf_jaw') {
        for (let i = -3; i <= 3; i++) {
          const tx = i * 32;
          c.beginPath(); c.moveTo(tx - 12, -gap - 65); c.lineTo(tx + 12, -gap - 65); c.lineTo(tx, -gap + 14); c.fill();
          c.beginPath(); c.moveTo(tx - 12, gap + 65); c.lineTo(tx + 12, gap + 65); c.lineTo(tx, gap - 14); c.fill();
        }
      } else {
        [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 60 - 24, -gap - 120); c.lineTo(s * 60 + 24, -gap - 120); c.lineTo(s * 34, -gap + 38); c.closePath(); c.fill(); });
      }
    } else if (e.t === 'frost_cone' || e.t === 'prism_beam') {
      c.globalCompositeOperation = 'lighter';
      const w = e.reach || e.len, h = e.t === 'prism_beam' ? e.h * (0.6 + 0.4 * Math.sin(p * Math.PI)) : 120;
      const g = c.createLinearGradient(e.x, e.y, e.x + e.dir * w, e.y);
      g.addColorStop(0, hexRgba('#ffffff', 0.9)); g.addColorStop(0.55, hexRgba(e.col, 0.72)); g.addColorStop(1, hexRgba(e.acc, 0));
      c.fillStyle = g;
      if (e.t === 'frost_cone') {
        c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(e.x + e.dir * w, e.y - h * 0.65); c.lineTo(e.x + e.dir * w, e.y + h * 0.65); c.closePath(); c.fill();
      } else {
        const rx = e.dir === 1 ? e.x : e.x - w;
        c.fillRect(rx, e.y - h * 0.5, w, h);
        c.fillStyle = '#fff'; c.fillRect(rx, e.y - h * 0.16, w, h * 0.32);
      }
    } else if (e.t === 'icicle_spike' || e.t === 'lava_geyser') {
      const h = e.h * Math.sin(clamp(p / 0.85, 0, 1) * Math.PI);
      const w = e.w || 58;
      if (e.t === 'icicle_spike') {
        c.fillStyle = e.col; c.strokeStyle = '#fff'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(e.x - w * 0.45, GY); c.lineTo(e.x, GY - h); c.lineTo(e.x + w * 0.45, GY); c.closePath(); c.fill(); c.stroke();
      } else {
        c.globalCompositeOperation = 'lighter';
        const g = c.createLinearGradient(e.x, GY, e.x, GY - h);
        g.addColorStop(0, '#fff08a'); g.addColorStop(0.45, e.col); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.fillRect(e.x - w * 0.45, GY - h, w * 0.9, h);
      }
    } else if (e.t === 'sonic_howl') {
      c.strokeStyle = e.col; c.lineWidth = 5 * (1 - p);
      for (let i = 0; i < 3; i++) {
        const r = lerp(24, 340, eo3(clamp(p - i * 0.12, 0, 1)));
        c.beginPath(); c.arc(e.x, e.y, r, e.dir === 1 ? -0.7 : Math.PI - 0.7, e.dir === 1 ? 0.7 : Math.PI + 0.7); c.stroke();
      }
    } else if (e.t === 'venom_whip') {
      const ext = Math.sin(p * Math.PI), ex = e.ox + e.dir * e.len * ext;
      c.strokeStyle = e.col; c.lineWidth = 10; c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
      c.beginPath();
      for (let i = 0; i <= 14; i++) {
        const f = i / 14, px = lerp(e.ox, ex, f), py = e.oy + Math.sin(f * Math.PI * 3 - p * 16) * 28 * f;
        if (!i) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke();
    } else if (e.t === 'acid_pool') {
      c.fillStyle = hexRgba(e.col, 0.52); c.beginPath(); c.ellipse(e.x, GY, e.w * 0.52, 16, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = e.acc; c.lineWidth = 2; c.stroke();
      for (let i = 0; i < 4; i++) {
        const bx = e.x + Math.sin(p * 12 + i * 2) * e.w * 0.34, by = GY - ((p * 80 + i * 18) % 34);
        c.fillStyle = e.acc; c.beginPath(); c.arc(bx, by, 4, 0, Math.PI * 2); c.fill();
      }
    } else if (e.t === 'vortex_helix') {
      c.globalCompositeOperation = 'lighter';
      for (let s = 0; s < 2; s++) {
        c.strokeStyle = s === 0 ? e.col : e.acc; c.lineWidth = 7; c.beginPath();
        for (let i = 0; i <= 24; i++) {
          const f = i / 24, px = e.x + Math.sin(f * Math.PI * 4 + p * 18 + s * Math.PI) * (e.w * 0.48 * (0.4 + f * 0.6));
          const py = GY - f * e.h; if (!i) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.stroke();
      }
    } else if (e.t === 'blood_crescent') {
      c.translate(e.x, e.y); c.scale(e.vx < 0 ? -1 : 1, 1); c.rotate(e.ang); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = e.col; c.lineWidth = 20; c.lineCap = 'round';
      c.beginPath(); c.arc(-20, 0, e.r, -1.05, 1.05); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke();
    } else if (e.t === 'fire_wall') {
      c.globalCompositeOperation = 'lighter';
      const g = c.createLinearGradient(e.x, GY, e.x, GY - e.h);
      g.addColorStop(0, '#fff08a'); g.addColorStop(0.4, e.col); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(e.x - e.w * 0.5, GY - e.h, e.w, e.h);
      for (let i = 0; i < 4; i++) {
        const fx = e.x + Math.sin(p * 16 + i) * e.w * 0.35;
        c.fillStyle = e.acc; c.beginPath(); c.moveTo(fx - 16, GY - 20); c.lineTo(fx, GY - e.h * (0.7 + (i % 2) * 0.3)); c.lineTo(fx + 16, GY - 20); c.closePath(); c.fill();
      }
    } else if (e.t === 'swarm_wave') {
      for (let i = 0; i < 20; i++) {
        const sx = e.x + Math.sin(i * 1.9 + e.seed) * e.w * 0.55;
        const sy = e.y + Math.cos(i * 2.3 + p * 14) * e.h * 0.45;
        const flap = Math.sin(p * 42 + i) * 7;
        c.fillStyle = i % 2 ? e.col : e.acc;
        c.beginPath(); c.ellipse(sx, sy, 14, 5 + Math.abs(flap) * 0.4, -0.25, 0, Math.PI * 2); c.fill();
      }
    } else if (e.t === 'seal_bolt') {
      c.strokeStyle = e.col; c.lineWidth = 3;
      c.beginPath(); c.ellipse(e.x, GY, e.w * 0.52, 16, 0, 0, Math.PI * 2); c.stroke();
      c.fillStyle = hexRgba(e.acc, p < 0.44 ? 0.16 : 0.35); c.fill();
    } else if (e.t === 'eclipse_orb') {
      const g = c.createRadialGradient(e.x, e.y, 12, e.x, e.y, e.r * 1.6);
      g.addColorStop(0, '#fff7d1'); g.addColorStop(0.4, e.col); g.addColorStop(0.75, e.acc); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.beginPath(); c.arc(e.x, e.y, e.r * 1.6, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#09030a'; c.beginPath(); c.arc(e.x, e.y, e.r * 0.58, 0, Math.PI * 2); c.fill();
    } else if (e.t === 'sky_spear') {
      drawGlow(c, e.x, e.y, 44, e.col, a * 0.5);
      c.fillStyle = e.col; c.strokeStyle = '#fff'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(e.x, e.y + 34); c.lineTo(e.x - 10, e.y - 44); c.lineTo(e.x, e.y - 68); c.lineTo(e.x + 10, e.y - 44); c.closePath(); c.fill(); c.stroke();
    } else if (e.t === 'cathedral_shatter') {
      drawGlow(c, e.x, e.y, e.r * 1.1, '#38bdf8', a * 0.4);
      c.translate(e.x, e.y); c.rotate(p * 0.8); c.strokeStyle = e.col; c.lineWidth = 3;
      const rad = e.r * eo3(clamp(p / 0.35, 0, 1)) * (p > 0.55 ? 1.25 : 1);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad); c.stroke();
      }
      c.beginPath(); c.arc(0, 0, rad * 0.72, 0, Math.PI * 2); c.stroke();
    } else if (e.t === 'blink_slash') {
      c.translate(e.x, e.y); c.rotate(e.ang); c.globalCompositeOperation = 'lighter';
      const w = (p > 0.22 && p < 0.56 ? 26 : 6) * (1 - p * 0.55);
      c.fillStyle = hexRgba(e.col, 0.36);
      c.fillRect(-e.len * 0.5, -w * 1.05, e.len, w * 2.1);
      c.fillStyle = e.col;
      c.fillRect(-e.len * 0.5, -w * 0.5, e.len, w);
      c.fillStyle = e.acc; c.fillRect(-e.len * 0.5, -w * 0.16, e.len, w * 0.32);
    } else if (e.t === 'mandala_sword') {
      const spin = p < 0.48 ? e.ang + p * 3.2 : e.ang + 0.48 * 3.2;
      const rad = p < 0.48 ? e.r0 : lerp(e.r0, 18, clamp((p - 0.48) / 0.2, 0, 1));
      c.translate(e.cx + Math.cos(spin) * rad, e.cy + Math.sin(spin) * rad); c.rotate(spin - Math.PI * 0.5);
      drawGlow(c, 0, -4, 34, e.col, a * 0.55);
      c.fillStyle = e.acc;
      c.beginPath(); c.moveTo(0, -34); c.lineTo(5, 10); c.lineTo(0, 20); c.lineTo(-5, 10); c.closePath(); c.fill();
    }
    c.restore();
  }
}

  function syncFoeXToNoctis() {
    if (typeof B !== 'undefined' && B.F && Math.abs(foe.x - B.F.x) > 12) {
      B.F.x = clamp(foe.x, 85, (B.W || 1280) - 85);
    }
  }

  function clearAllFX() {
    skillEnts.length = 0; activeHitboxes.length = 0; parts.length = 0; rings.length = 0;
    bolts.length = 0; cracks.length = 0; bossTipTrail.length = 0; mcTipTrail.length = 0;
    if (fxCtx && fxCv) fxCtx.clearRect(0, 0, W, H);
    if (cutCtx && cutCv) { cutCtx.clearRect(0, 0, window.innerWidth, window.innerHeight); cutCv.classList.remove('on'); }
    entryY = 0; entryVy = 0; entryLanding = false;
    transActive = false; transT = 0; transBurstDone = false;
    ultUsedPh3 = false; inV516Turn = false;
    clearStatuses();
  }

  function getVisualScaleCap(targetScale) {
    if (typeof B === 'undefined' || !B.F) return targetScale;
    const h = B.F.h || 240;
    const avail = Math.max(150, (B.GY || 520) - 84);
    const maxSc = Math.max(0.95, avail / Math.max(140, h * 0.94));
    return Math.min(targetScale, maxSc);
  }

  function triggerPhaseTransition(targetPhase, force) {
    if (typeof B === 'undefined' || !B.F) return;
    const bossId = fkToBossId(B.fk);
    if (!bossId || !PHASE_META[bossId]) return;
    if (!force && targetPhase === foe.phaseTarget) return;
    const meta = PHASE_META[bossId];
    transActive = true; transT = 0; transDur = 1.05; transBurstDone = false; transTarget = targetPhase;
    foe.phaseTarget = targetPhase;
    NOCTIS_PHASE_STATE[bossId] = targetPhase;
    NOCTIS_PHASE_STATE[B.fk] = targetPhase;
    try { if (typeof cancelFoe === 'function') cancelFoe(); } catch (e) {}
    try { RIG.act(B.F.cv, 'ph_morph', 1); } catch (e) {}
    try { if (typeof sfx === 'function') sfx('evoCharge'); } catch (e) {}
    try { if (typeof flash === 'function') flash(meta.cols[targetPhase - 1], 0.3, 360); } catch (e) {}
    intensity = clamp(intensity + 0.36, 0, 1);
    updateBadge();
    showBanner('TRANSISI FASE', 'FASE ' + rom(targetPhase), meta.tags[targetPhase - 1], meta.cols[targetPhase - 1]);
  }

  function triggerV516Skill(moveKey, isKroco) {
    if (typeof B === 'undefined' || !B.on || B.over || !B.F || B.F.hp <= 0) return false;
    syncProxies();
    const wInfo = isKroco ? fkToWaveInfo(B.fk) : null;
    const bossId = isKroco ? wInfo.gateId : fkToBossId(B.fk);
    if (!bossId || !PHASE_META[bossId]) return false;
    const meta = PHASE_META[bossId];
    const mv = (wInfo && wInfo.wv && wInfo.wv.moves && wInfo.wv.moves[moveKey]) || meta.moves[moveKey];
    if (!mv) return false;
    const effAggro = getEffectiveAggro(isKroco);
    const ph = isKroco ? (wInfo.wi + 1) : (foe.phaseTarget || 1);
    const spd = (ph === 1 ? 1.0 : ph === 2 ? 1.16 : 1.30) * AGGRO_SPD[effAggro];
    const kfDef = (RIG._priv.KF && RIG._priv.KF[mv.kf]) || { d: 0.72 };
    const durMs = Math.max(460, (kfDef.d / spd) * 1000);
    Fcv = B.F.cv;
    inV516Turn = true;
    B.F.state = 'atk';
    B.lastWarn = B.now;
    try { if (typeof warn === 'function') warn(moveKey === 'ult' || moveKey === 's3'); } catch (_) {}
    B.F.next = Math.max(B.F.next || 0, B.now + durMs + Math.round(1050 * AGGRO_CD_MUL[effAggro]));
    skillCdAt = B.now + durMs + Math.round((isKroco ? 1320 : 1080) * AGGRO_CD_MUL[effAggro]);
    v516Later(Math.min(1800, durMs + 220), () => { if (B.on && B.F && !NOCTIS_CUTSCENES.active) { B.F.state = 'idle'; inV516Turn = false; } });

    if (moveKey === 'ult' && !isKroco) {
      try { if (typeof cancelFoe === 'function') cancelFoe(); } catch (e) {}
      inV516Turn = true;
      NOCTIS_CUTSCENES.play(bossId, 'ult', mv.name, () => {
        if (!B.on || B.over || !B.F || B.F.hp <= 0) { inV516Turn = false; return; }
        syncProxies();
        try { RIG.act(B.F.cv, mv.kf, spd); } catch (e) {}
        try { if (typeof sfx === 'function') sfx('ultHit'); } catch (e) {}
        try { if (typeof quake === 'function') quake(14, 520); } catch (e) {}
        fxBurstPhase(meta.elem, foe.x, GY - 110, GY, meta.cols[Math.min(2, ph - 1)], foe._visualScale * 0.92);
        spawnBossSkillFX(bossId, 'ult', ph, mv);
        syncFoeXToNoctis();
        v516Later(750, () => { if (B.on && B.F) { B.F.state = 'idle'; inV516Turn = false; } });
      });
      return true;
    }
    if (moveKey === 's3' && !isKroco && ph >= 2) {
      try { if (typeof cancelFoe === 'function') cancelFoe(); } catch (e) {}
      inV516Turn = true;
      NOCTIS_CUTSCENES.play(bossId, 'skill', mv.name, () => {
        if (!B.on || B.over || !B.F || B.F.hp <= 0) { inV516Turn = false; return; }
        syncProxies();
        try { RIG.act(B.F.cv, mv.kf, spd); } catch (e) {}
        try { if (typeof sfx === 'function') sfx(mv.sfx || 'eClub'); } catch (e) {}
        spawnBossSkillFX(bossId, 's3', ph, mv);
        syncFoeXToNoctis();
        v516Later(650, () => { if (B.on && B.F) { B.F.state = 'idle'; inV516Turn = false; } });
      });
      return true;
    }

    try { RIG.act(B.F.cv, mv.kf, spd); } catch (e) {}
    try { if (typeof sfx === 'function') sfx(mv.sfx || 'eClub'); } catch (e) {}
    const _seBefore = skillEnts.length;
    spawnBossSkillFX(bossId, moveKey, ph, mv);
    const _minDelay = moveKey === 's3' ? 0.34 : 0.26;
    for (let k = _seBefore; k < skillEnts.length; k++) {
      if ((skillEnts[k].delay || 0) < _minDelay) skillEnts[k].delay = (skillEnts[k].delay || 0) + (_minDelay - 0.08);
    }
    syncFoeXToNoctis();
    if (typeof num === 'function') {
      num(mv.name.toUpperCase(), B.F.x, GY - (B.F.h || 200) * 0.72, 'm');
    }
    return true;
  }

  // ---- 11. Plan & Wave Hooks (called directly from inside Script #25 IIFE!) ----
  function onPlanBuilt(plan, g) {
    if (!plan || !plan.length) return;
    const gi = (g && g.gi != null) ? g.gi : (typeof GATES !== 'undefined' ? GATES.indexOf(g) : 0);
    const wGi = (gi >= 0 && gi <= 7) ? gi : 0;
    const gateId = GATE_BOSS_IDS[wGi] || (wGi === 7 ? 'boss_igris' : 'goblin');
    let kIdx = 0;
    for (let i = 0; i < plan.length; i++) {
      const w = plan[i];
      if (w.k === 'k') {
        const roleIdx = kIdx % 3;
        const wv = window.NOCTIS_KROCO_WAVES.get(gateId, roleIdx);
        if (wv && RIG.DEFS[wv.key] && FD[wv.key]) {
          w.fk = wv.key;
          w.name = wv.name;
          w.role = wv.role;
          w.entry = wv.entry;
          w.waveIdx = roleIdx;
        }
        kIdx++;
      }
    }
  }

  function onWaveSpawned(i, w) {
    ensureDOM();
    clearAllFX();
    if (!B.F || !w) return;
    lastSeenFk = w.fk;
    const bossId = fkToBossId(w.fk);
    if (bossId && PHASE_META[bossId]) {
      NOCTIS_PHASE_STATE[bossId] = 1;
      NOCTIS_PHASE_STATE[w.fk] = 1;
      foe.phase = foe.phaseTarget = 1;
      B.F._v516Scale = PHASE_META[bossId].scales[0];
      B.F._v516VisualScale = getVisualScaleCap(B.F._v516Scale);
      ultUsedPh3 = false;
      updateBadge();
      showBanner(w.k === 'E' ? 'ELITE BOSS' : 'BOSS DUNGEON', w.name.toUpperCase(), PHASE_META[bossId].tags[0], PHASE_META[bossId].cols[0]);
    } else {
      const wInfo = fkToWaveInfo(w.fk);
      if (wInfo && wInfo.wv) {
        const wv = wInfo.wv;
        B.F._v516Scale = 1;
        B.F._v516VisualScale = 1;
        const col = wv.col;
        const fxX = B.F.x != null ? B.F.x : (B.W || 1280) * 0.7;
        const gy = B.GY || 520;
        if (wv.entry === 'dash') {
          B.F.x = Math.min((B.W || 1280) - 90, fxX + 140);
          fxSpark(B.F.x, gy - 80, col, 26, 480, 22);
          fxSmoke(B.F.x, gy - 18, col, 8, 160, 28);
          try { RIG.act(B.F.cv, 'ph_blitz', 1.45); sfx('dodge'); } catch (e) {}
        } else if (wv.entry === 'portal') {
          fxRing(fxX, gy - 95, 12, 175, col, 0.55, 8, 0.65);
          fxSmoke(fxX, gy - 85, col, 14, 190, 36);
          fxPillar(fxX, gy, 84, 350, col, 0.48);
          try { RIG.act(B.F.cv, 'roar', 1.3); sfx('evoCharge'); } catch (e) {}
        } else {
          entryY = -280; entryVy = 0; entryLanding = true;
          fxPillar(fxX, gy, 78, 370, col, 0.4);
          try { RIG.act(B.F.cv, 'ph_slam', 1.3); sfx('eRoar'); } catch (e) {}
        }
        updateBadge();
        showBanner('GELOMBANG ' + (wInfo.wi + 1) + '/3 · ' + wv.role, wv.name.toUpperCase(), AGGRO_LABELS[getEffectiveAggro(true)], col);
      }
    }
    try {
      const restX = (window.NOCTIS && NOCTIS.combat && typeof NOCTIS.combat.restForFoe === 'function')
        ? NOCTIS.combat.restForFoe()
        : (typeof foeRest === 'function' ? foeRest() : null);
      if (typeof restX === 'number' && isFinite(restX)) B.F.home = restX;
    } catch (_) {}
    skillCdAt = (B.now || 0) + 1150;
    B.F.next = Math.max(B.F.next || 0, (B.now || 0) + 1150);
  }

  // ---- 12. Intercept foeAtk so our 32 unique skills ACTUALLY FIRE instead of getting starved! ----
  if (typeof foeAtk === 'function') {
    const _foeAtkOrig = foeAtk;
    foeAtk = function() {
      if (typeof B === 'undefined' || !B.on || B.over || !B.started || !B.F || B.F.hp <= 0) return;
      if (NOCTIS_CUTSCENES.active || transActive || inV516Turn) return;
      const bossId = fkToBossId(B.fk);
      const wInfo = fkToWaveInfo(B.fk);
      const chance = AGGRO_SKILL_CHANCE[getEffectiveAggro(!bossId)];
      if (bossId && PHASE_META[bossId] && Math.random() < chance) {
        const ph = foe.phaseTarget || 1;
        if (ph === 3 && !ultUsedPh3) {
          ultUsedPh3 = true;
          if (triggerV516Skill('ult', false)) return;
        }
        const pool = ph === 1 ? ['s1', 's2'] : ['s1', 's2', 's3'];
        const pick = pool[skillTurnIdx % pool.length];
        skillTurnIdx++;
        if (triggerV516Skill(pick, false)) return;
      } else if (wInfo && wInfo.wv && wInfo.wv.moves && Math.random() < chance) {
        const mks = Object.keys(wInfo.wv.moves).filter(k => k !== 'basic');
        if (mks.length) {
          const pick = mks[skillTurnIdx % mks.length];
          skillTurnIdx++;
          if (triggerV516Skill(pick, true)) return;
        }
      }
      _foeAtkOrig();
    };
  }

  // ---- 13. Wrap place() for smooth Phase 2/3 scaling & Brute drop ----
  if (typeof place === 'function') {
    const _placeOrig = place;
    place = function(o) {
      if (typeof B !== 'undefined' && o && o.cv && BT_PAD_IDS[o.cv.id]) {
        const isF = o === B.F;
        const x = o.x - o.w * 0.5 - o.w * BT_PAD.x;
        const y = B.GY - o.h * 0.95 + (o.y || 0) - o.h * BT_PAD.t + (isF ? entryY : 0);
        const sc = isF ? (o._v516VisualScale || 1) : 1;
        o.cv.style.transformOrigin = '50% ' + BT_FOOT_PCT;
        o.cv.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)' + (isF ? (' scale(' + sc.toFixed(3) + ')') : '');
        return;
      }
      _placeOrig(o);
    };
  }

  // ---- 14. Wrap btLayout, enterGate, closeBattle ----
  if (typeof btLayout === 'function') {
    const _blOrig = btLayout;
    btLayout = function() {
      _blOrig.apply(this, arguments);
      if (typeof B !== 'undefined') {
        applyUnitCanvasPad(B.P);
        applyUnitCanvasPad(B.F);
        applyUnitCanvasPad(B.S);
        applyUnitCanvasPad(B.Pt);
      }
      sizeCanvases();
      if (typeof B !== 'undefined' && B.F) {
        B.F._v516VisualScale = getVisualScaleCap(B.F._v516Scale || 1);
      }
    };
  }
  if (typeof petInit === 'function') {
    const _piOrig = petInit;
    petInit = function() {
      _piOrig.apply(this, arguments);
      if (typeof B !== 'undefined') applyUnitCanvasPad(B.Pt);
    };
  }
  if (typeof enterGate === 'function') {
    const _egOrig = enterGate;
    enterGate = function(g) {
      clearAllFX();
      _egOrig(g);
      ensureDOM();
      NOCTIS_REACTIVE_AUDIO.ensureFilter();
      skillCdAt = 1200;
      if (B.F) B.F.next = Math.max(B.F.next || 0, (B.now || 0) + 1200);
      updateBadge();
    };
  }
  if (typeof closeBattle === 'function') {
    const _cbOrig = closeBattle;
    closeBattle = function() {
      if (NOCTIS_CUTSCENES.active) NOCTIS_CUTSCENES.skip();
      clearAllFX();
      _cbOrig();
    };
  }

  window.addEventListener('keydown', e => {
    if (e.code === 'Escape' && NOCTIS_CUTSCENES.active) NOCTIS_CUTSCENES.skip();
  });

  // ---- 15. Render Particles, Trails, Skill FX & Cutscenes ----

  function updateAndDrawV516(dt) {
    if (!ensureDOM() || !fxCtx || !cutCtx) return;
    if (NOCTIS_CUTSCENES.active) {
      cutCv.classList.add('on');
      NOCTIS_CUTSCENES.update(dt);
      NOCTIS_CUTSCENES.draw(cutCtx, window.innerWidth, window.innerHeight, foe.phaseTarget || 1);
    } else if (cutCv.classList.contains('on')) {
      cutCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      cutCv.classList.remove('on');
    }

    if (auraCtx && auraCv) {
      auraCtx.clearRect(0, 0, W, H);
      const fm = B.F && B.F.cv && B.F.cv._rig;
      if (fm && fm.sc && !fm.dead && B.F.hp > 0) {
        const fDefRaw = RIG.DEFS[fm.kind];
        const fDef = typeof fDefRaw === 'function' ? fDefRaw(fm.o) : fDefRaw;
        const sc = (fm.sc / (fm.dpr || 1)) * (B.F._v516VisualScale || 1);
        const cx = B.F.x;
        const cy = GY + (B.F.y || 0) + entryY - ((fDef && fDef.h) || 200) * 0.45 * sc;
        const tSec = (performance.now ? performance.now() : Date.now()) / 1000;
        const bId = fkToBossId(B.fk);
        const wInfoA = fkToWaveInfo(B.fk);
        if (wInfoA && wInfoA.wi >= 1) {
          const wvCol = wInfoA.wv.col;
          const rad = (wInfoA.wi === 2 ? 102 : 76) * sc;
          auraCtx.save(); auraCtx.translate(cx, cy); auraCtx.globalCompositeOperation = 'lighter';
          const hg = auraCtx.createRadialGradient(0, 0, 0, 0, 0, rad);
          hg.addColorStop(0, hexRgba(wvCol, wInfoA.wi === 2 ? 0.28 : 0.18));
          hg.addColorStop(0.55, hexRgba(wvCol, wInfoA.wi === 2 ? 0.10 : 0.06));
          hg.addColorStop(1, hexRgba(wvCol, 0));
          auraCtx.fillStyle = hg; auraCtx.beginPath(); auraCtx.arc(0, 0, rad, 0, Math.PI * 2); auraCtx.fill();
          auraCtx.rotate(tSec * (wInfoA.wi === 2 ? 1.1 : -0.7));
          auraCtx.strokeStyle = hexRgba(wvCol, wInfoA.wi === 2 ? 0.55 : 0.34);
          auraCtx.lineWidth = (wInfoA.wi === 2 ? 2.2 : 1.4) * Math.max(0.7, sc);
          auraCtx.setLineDash(wInfoA.wi === 2 ? [14 * sc, 8 * sc] : [6 * sc, 8 * sc]);
          auraCtx.beginPath(); auraCtx.arc(0, 0, (wInfoA.wi === 2 ? 68 : 54) * sc, 0, Math.PI * 2); auraCtx.stroke();
          auraCtx.setLineDash([]); auraCtx.restore();
        } else if (bId && PHASE_META[bId]) {
          const ph = foe.phaseTarget || 1;
          if (ph >= 2) {
            const rim = (fDef && fDef.pal && fDef.pal.rim) || PHASE_META[bId].cols[ph - 1];
            const rad = (118 + ph * 30) * sc;
            const a0 = 0.25 + (ph - 1) * 0.1 + Math.sin(tSec * 4) * 0.05;
            auraCtx.save(); auraCtx.translate(cx, cy); auraCtx.globalCompositeOperation = 'lighter';
            const hg = auraCtx.createRadialGradient(0, 0, 0, 0, 0, rad);
            hg.addColorStop(0, hexRgba(rim, a0));
            hg.addColorStop(0.45, hexRgba(rim, a0 * 0.42));
            hg.addColorStop(1, hexRgba(rim, 0));
            auraCtx.fillStyle = hg; auraCtx.beginPath(); auraCtx.arc(0, 0, rad, 0, Math.PI * 2); auraCtx.fill();
            auraCtx.save();
            auraCtx.rotate(tSec * (ph === 3 ? 1.25 : 0.65));
            auraCtx.strokeStyle = hexRgba(rim, ph === 3 ? 0.78 : 0.5);
            auraCtx.lineWidth = (ph === 3 ? 2.8 : 2) * Math.max(0.7, sc);
            const rr = (74 + ph * 18) * sc;
            auraCtx.beginPath(); auraCtx.arc(0, 0, rr, 0, Math.PI * 2); auraCtx.stroke();
            auraCtx.setLineDash([12 * sc, 10 * sc]);
            auraCtx.beginPath(); auraCtx.arc(0, 0, rr * 1.15, 0, Math.PI * 2); auraCtx.stroke();
            auraCtx.setLineDash([]); auraCtx.restore();
            if (ph === 3) {
              const n = bId === 'boss_igris' ? 6 : 5;
              for (let i = 0; i < n; i++) {
                const a = (i / n) * Math.PI * 1.3 - Math.PI * 1.15 + Math.sin(tSec * 2.5 + i) * 0.09;
                const rx = Math.cos(a) * 114 * sc, ry = Math.sin(a) * 94 * sc - 12 * sc;
                auraCtx.save(); auraCtx.translate(rx, ry); auraCtx.rotate(a + Math.PI * 0.5);
                auraCtx.fillStyle = bId === 'boss_igris' ? '#ffffff' : rim;
                auraCtx.beginPath();
                if (bId === 'boss_igris') { auraCtx.moveTo(0, -34 * sc); auraCtx.lineTo(5 * sc, 8 * sc); auraCtx.lineTo(0, 18 * sc); auraCtx.lineTo(-5 * sc, 8 * sc); }
                else { auraCtx.moveTo(0, -22 * sc); auraCtx.lineTo(10 * sc, 0); auraCtx.lineTo(0, 16 * sc); auraCtx.lineTo(-10 * sc, 0); }
                auraCtx.closePath(); auraCtx.fill(); auraCtx.restore();
              }
            }
            auraCtx.restore();
          }
        }
      }
    }

    const c = fxCtx;
    c.clearRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';

    for (let i = cracks.length - 1; i >= 0; i--) {
      const cr = cracks[i]; cr.life -= dt;
      if (cr.life <= 0) { cracks.splice(i, 1); continue; }
      c.save(); c.globalAlpha = Math.min(1, cr.life / 0.8) * 0.88; c.strokeStyle = cr.col; c.lineWidth = 2.6;
      for (const pts of cr.lines) { c.beginPath(); c.moveTo(pts[0].x, pts[0].y); for (let j = 1; j < pts.length; j++) c.lineTo(pts[j].x, pts[j].y); c.stroke(); }
      c.restore();
    }

    const drawTrail = (arr, col) => {
      for (let i = arr.length - 1; i >= 0; i--) { arr[i].life -= dt; if (arr[i].life <= 0) arr.splice(i, 1); }
      if (arr.length < 2) return;
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (let i = 1; i < arr.length; i++) {
        const a = arr[i - 1], b = arr[i], q = clamp(b.life / 0.22, 0, 1);
        c.strokeStyle = hexRgba(col, q * 0.62); c.lineWidth = 9 * q + 1;
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
      }
      c.restore();
    };
    const meta = PHASE_META[foe.id] || PHASE_META.goblin;
    const wInfo = fkToWaveInfo(B.fk);
    const foeCol = (wInfo && wInfo.wv) ? wInfo.wv.col : meta.cols[Math.min(2, (foe.phaseTarget || 1) - 1)];
    drawTrail(bossTipTrail, foeCol);
    drawTrail(mcTipTrail, B.bc || '#7dd3fc');

    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i]; r.life -= dt;
      if (r.life <= 0) { rings.splice(i, 1); continue; }
      const p = 1 - r.life / r.max;
      c.save(); c.translate(r.x, r.y); c.scale(1, r.sq || 1);
      c.globalCompositeOperation = 'lighter'; c.strokeStyle = hexRgba(r.col, 1 - p);
      c.lineWidth = r.w * (1 - p * 0.6);
      c.beginPath(); c.arc(0, 0, lerp(r.r0, r.r1, eo3(p)), 0, Math.PI * 2); c.stroke();
      c.restore();
    }

    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i]; b.life -= dt;
      if (b.life <= 0) { bolts.splice(i, 1); continue; }
      const a = b.life / b.max;
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = hexRgba(b.col, a); c.lineWidth = b.w + 2;
      c.beginPath(); c.moveTo(b.pts[0].x, b.pts[0].y); for (let j = 1; j < b.pts.length; j++) c.lineTo(b.pts[j].x, b.pts[j].y); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,' + a + ')'; c.lineWidth = Math.max(1, b.w * 0.45); c.stroke();
      c.restore();
    }

    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      const q = p.life / p.max;
      c.save();
      if (p.t === 'spark') {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt;
        const ang = Math.atan2(p.vy, p.vx);
        c.globalCompositeOperation = 'lighter'; c.strokeStyle = hexRgba(p.col, q); c.lineWidth = p.w * q;
        c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - Math.cos(ang) * p.len, p.y - Math.sin(ang) * p.len); c.stroke();
      } else if (p.t === 'bubble') {
        p.x += (p.vx + Math.sin(p.life * 10) * 14) * dt; p.y += p.vy * dt;
        drawGlow(c, p.x, p.y, p.r * 2.2, p.col, q * 0.45);
        c.strokeStyle = hexRgba(p.col, q * 0.85); c.lineWidth = 1.4;
        c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.stroke();
        c.fillStyle = hexRgba('#ecfdf5', q * 0.6);
        c.beginPath(); c.arc(p.x - p.r * 0.3, p.y - p.r * 0.3, Math.max(1, p.r * 0.28), 0, Math.PI * 2); c.fill();
      } else if (p.t === 'smoke') {
        p.x += p.vx * dt; p.y += p.vy * dt;
        c.fillStyle = hexRgba(p.col, q * 0.3);
        c.beginPath(); c.arc(p.x, p.y, p.r * (1.25 - q * 0.4), 0, Math.PI * 2); c.fill();
      } else if (p.t === 'shard') {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt; p.rot += p.vr * dt;
        c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = hexRgba(p.col, q);
        c.beginPath(); c.moveTo(0, -p.r); c.lineTo(p.r * 0.55, 0); c.lineTo(0, p.r); c.lineTo(-p.r * 0.55, 0); c.closePath(); c.fill();
      } else if (p.t === 'pillar') {
        c.globalCompositeOperation = 'lighter';
        const g = c.createLinearGradient(p.x, p.y, p.x, p.y - p.h);
        g.addColorStop(0, hexRgba(p.col, q * 0.78)); g.addColorStop(0.5, hexRgba('#ffffff', q * 0.48)); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.fillRect(p.x - p.w * 0.5 * q, p.y - p.h, p.w * q, p.h);
      }
      c.restore();
    }

    // Shield tether beams connecting live arena objects to the shielded boss
    if (typeof B !== 'undefined' && B.on && B.F && B.F.hp > 0 && B.bossShielded && Array.isArray(B.objs) && B.objs.length) {
      const liveObjs = B.objs.filter(o => o && o.hp > 0);
      if (liveObjs.length) {
        const bx = B.F.x, by = GY + (B.F.y || 0) - (B.F.h || 200) * 0.48;
        const tNow = (performance.now ? performance.now() : Date.now()) / 1000;
        c.save();
        c.globalCompositeOperation = 'lighter';
        for (const ob of liveObjs) {
          const ox = ob.x, oy = (ob.y == null ? GY : ob.y) - (ob.h || 54) * 0.52;
          const col = ob.col || '#38bdf8';
          const pulse = 0.55 + Math.sin(tNow * 6 + ox * 0.02) * 0.25;
          c.strokeStyle = hexRgba(col, 0.35 * pulse);
          c.lineWidth = 7;
          c.beginPath();
          const mx = (ox + bx) * 0.5, my = Math.min(oy, by) - 24 + Math.sin(tNow * 4) * 8;
          c.moveTo(ox, oy); c.quadraticCurveTo(mx, my, bx, by); c.stroke();
          c.strokeStyle = hexRgba('#ffffff', 0.72 * pulse);
          c.lineWidth = 2;
          c.setLineDash([10, 8]);
          c.lineDashOffset = -tNow * 70;
          c.beginPath(); c.moveTo(ox, oy); c.quadraticCurveTo(mx, my, bx, by); c.stroke();
          c.setLineDash([]);
          drawGlow(c, ox, oy, 26, col, 0.45 * pulse);
        }
        drawGlow(c, bx, by, (B.F.w || 140) * 0.55, '#38bdf8', 0.26 + Math.sin(tNow * 5) * 0.08);
        c.strokeStyle = hexRgba('#7dd3fc', 0.52);
        c.lineWidth = 2.5;
        c.beginPath();
        c.arc(bx, by, Math.max(46, (B.F.w || 140) * 0.38), -Math.PI * 0.85, Math.PI * 0.85);
        c.stroke();
        c.restore();
      }
    }

    drawStatusWorldFX(c, dt);
    syncStatusBadges();
    c.globalCompositeOperation = 'source-over';
    drawSkillEnts(c);
  }

  // ---- 16. Main Hook Inside btLoop ----
  const _btlV516 = btLoop;
  btLoop = function(ts) {
    // Keep legacy foeAtk paused during cutscene / phase morph / active v516 turn
    if (typeof B !== 'undefined' && B.on && B.F && (NOCTIS_CUTSCENES.active || transActive || inV516Turn)) {
      B.F.next = Math.max(B.F.next || 0, (B.now || 0) + 900);
    }
    _btlV516(ts);
    const realDt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    if (typeof B === 'undefined' || !B.on || !B.P || !B.F) return;

    syncProxies();
    Fcv = B.F.cv;

    if (B.paused) {
      updateAndDrawV516(0);
      return;
    }

    const simDt = realDt * (B.ts != null ? B.ts : 1);

    if (B.fk && B.fk !== lastSeenFk) {
      lastSeenFk = B.fk;
      updateBadge();
    }

    if (simDt > 0.0001) {
      const bTip = getRigTipWorld(B.F.cv, false);
      if (bTip && B.F.state !== 'idle') { bossTipTrail.push({ x: bTip.x, y: bTip.y, life: 0.22 }); if (bossTipTrail.length > 14) bossTipTrail.shift(); }
      const pTip = getRigTipWorld(B.P.cv, true);
      if (pTip && B.now < B.busy + 120) { mcTipTrail.push({ x: pTip.x, y: pTip.y, life: 0.2 }); if (mcTipTrail.length > 12) mcTipTrail.shift(); }
    }

    if (entryLanding) {
      entryVy += 1900 * simDt;
      entryY += entryVy * simDt;
      if (entryY >= 0) {
        entryY = 0; entryVy = 0; entryLanding = false;
        const wInfo = fkToWaveInfo(B.fk);
        const col = (wInfo && wInfo.wv) ? wInfo.wv.col : '#ff6a3a';
        fxRing(foe.x, GY, 16, 220, col, 0.52, 7, 0.26);
        fxCrack(foe.x, GY, col, 140);
        fxSmoke(foe.x, GY - 10, col, 10, 180, 32);
        try { if (typeof quake === 'function') quake(12, 340); sfx('eSlam'); } catch (e) {}
      }
    }

    const bossId = fkToBossId(B.fk);
    const isBossUnit = !!bossId && !!PHASE_META[bossId];
    if (isBossUnit && B.started && !B.over && B.F.hp > 0 && B.F.max > 0) {
      const hpPct = B.F.hp / B.F.max;
      const wanted = hpPct <= 0.35 ? 3 : hpPct <= 0.68 ? 2 : 1;
      if (wanted > (foe.phaseTarget || 1) && !transActive && !NOCTIS_CUTSCENES.active) {
        triggerPhaseTransition(wanted, false);
      }
      if (transActive) {
        transT += simDt;
        const p = clamp(transT / transDur, 0, 1);
        const meta = PHASE_META[bossId];
        if (!transBurstDone && p >= 0.48) {
          transBurstDone = true;
          NOCTIS_PHASE_STATE[bossId] = transTarget;
          NOCTIS_PHASE_STATE[B.fk] = transTarget;
          foe.phase = transTarget;
          try {
            RIG.mount(B.F.cv, B.fk, { flip: true, phase: transTarget });
            B.F.cv._rig.o.phase = transTarget;
            B.F.cv._rig.sc = null;
          } catch (e) {}
          fxBurstPhase(meta.elem, foe.x, GY - 110, GY, meta.cols[transTarget - 1], 1.1);
          try { if (typeof sfx === 'function') sfx(meta.elem === 'ice' ? 'eIce' : 'eRoar'); quake(14, 420); } catch (e) {}
        }
        if (p >= 1) {
          transActive = false;
          if (transTarget === 3 && !ultUsedPh3 && !B.over) {
            ultUsedPh3 = true;
            v516Later(420, () => { if (B.on && !B.over && B.F && B.F.hp > 0) triggerV516Skill('ult', false); });
          }
        }
      }
      const targetSc = PHASE_META[bossId].scales[Math.min(2, (foe.phaseTarget || 1) - 1)];
      B.F._v516Scale = damp(B.F._v516Scale || 1, targetSc, 5.5, simDt);
      B.F._v516VisualScale = getVisualScaleCap(B.F._v516Scale);
    }

    if (!NOCTIS_CUTSCENES.active && !transActive && !B.over) {
      activeHitboxes.length = 0;
      const mcBox = getUnitHurtbox(B.P.cv, true);
      updateAndCheckSkillEnts(simDt, mcBox);
    }

    intensity = damp(intensity, isBossUnit ? 0.3 + ((foe.phaseTarget || 1) - 1) * 0.24 : 0.38, 0.7, simDt);
    NOCTIS_REACTIVE_AUDIO.update(isBossUnit ? (foe.phaseTarget || 1) : (B.wi || 0) + 1, intensity);

    if (shakeMag > 0.1) shakeMag = damp(shakeMag, 0, 12, simDt);
    updateAndDrawV516(simDt);
  };

  window.NOCTIS_V516 = window.NOCTIS_V517 = {
    version: '5.24',
    onPlanBuilt,
    onWaveSpawned,
    triggerSkill: triggerV516Skill,
    setPhase: (p) => triggerPhaseTransition(p, true),
    setAggro(lvl) { aggroLvl = clamp(lvl | 0, 0, 2); },
    getAggro: () => aggroLvl,
    fkToBossId,
    fkToWaveInfo
  };
})();
;
