
/* === id="noctis-tujuh-nyala-f0" === */
/* =====================================================================
   NOCTIS v5.1 — FASE 0: TUJUH NYALA FOUNDATION
   - PR-0.1: Skema ST.prog & ST.echo + migrasi aman save lama (legacyArchive)
   - PR-0.2: Tabel CHAPTERS terpisah dari GATES
   - PR-0.3: API Kunci Progres Tunggal (NOCTIS.prog)
   - PR-0.5: Ekstensi Battle Engine: B.objs, B.zones, & PhaseLock
   ===================================================================== */
(function(){
  'use strict';
  if (!window.NOCTIS) return;

  // --- PR-0.2: Data Master CHAPTERS (Tujuh Nyala Bab 1-8) ---
  var CHAPTERS = [
    { id: 1, gateIndex: 0, title: 'Raja Goblin Kutukan', bossId: 'ch1_goblin_king', bossName: 'Raja Goblin Kutukan', eliteTk5: 'Goblin Dukun Bara', bossTk10: 'Penjaga Takhta Terkutuk', mechanics: ['totem_bara', 'poison_floor', 'dark_phase'], phases: [0.7, 0.3], echoId: 'echo_crownless', echoName: 'Raja Tanpa Takhta', evoUnlock: 1, examNext: 1, nextGate: 1 },
    { id: 2, gateIndex: 1, title: 'Lorong yang Bernapas', bossId: 'ch2_threshold', bossName: 'Penjaga Ambang', eliteTk5: 'Serigala Kabut Gua', bossTk10: 'Fenrir Besi, Penjaga Gua', mechanics: ['wall_zones', 'dust_telegraph'], phases: [0.7, 0.3], echoId: 'echo_breath', echoName: 'Napas di Dinding', evoUnlock: null, examNext: 2, nextGate: 2 },
    { id: 3, gateIndex: 2, title: 'Sumur Ingatan', bossId: 'ch3_vipera_mem', bossName: 'Vipera Ingatan', eliteTk5: 'Vipera Muda Bermata Dua', bossTk10: 'Vipera Raksasa', mechanics: ['illusion_objs', 'morgath_cutscene_1'], phases: [0.7, 0.35], echoId: 'echo_illusion', echoName: 'Ilusi yang Tersisa', evoUnlock: null, examNext: 3, nextGate: 3 },
    { id: 4, gateIndex: 3, title: 'Takhta Merah Vargo', bossId: 'ch4_vargo', bossName: 'Vargo, Ksatria Terakhir', eliteTk5: 'Orc Perisai Tulang', bossTk10: 'Gor-Thak, Panglima Orc', mechanics: ['honor_duel', 'parry_stance'], phases: [0.65, 0.3], echoId: 'echo_vargo', echoName: 'Ksatria Terakhir', evoUnlock: 2, examNext: 4, nextGate: 4 },
    { id: 5, gateIndex: 4, title: 'Menara yang Tidak Punya Puncak', bossId: 'ch5_barzul', bossName: 'Barzul dan Menara Abu', eliteTk5: 'Iblis Penjaga Abu', bossTk10: 'Barzul, Raja Iblis', mechanics: ['crumble_zones', 'keep_flame'], phases: [0.7, 0.3], echoId: 'echo_ash', echoName: 'Raja Abu', evoUnlock: null, examNext: 5, nextGate: 5 },
    { id: 6, gateIndex: 5, title: 'Regu yang Terkubur', bossId: 'ch6_frost_giant', bossName: 'Raksasa Es & Regu Terkubur', eliteTk5: 'Ksatria Es yang Membeku', bossTk10: 'Raksasa Es Kuno', mechanics: ['frozen_hunters', 'ice_crystals', 'morgath_cutscene_2'], phases: [0.7, 0.3], echoId: 'echo_frost', echoName: 'Penjaga yang Membeku', evoUnlock: 3, examNext: 6, nextGate: 6 },
    { id: 7, gateIndex: 6, title: 'Nyala di Bawah Karang', bossId: 'ch7_swarm_queen', bossName: 'Ratu Kawanan', eliteTk5: 'Ratu Kawanan Muda', bossTk10: 'Ratu Kawanan, Induk Bawah Karang', mechanics: ['hive_holes_objs', 'swarm_flood', 'morgath_assist'], phases: [0.7, 0.3], echoId: 'echo_queen', echoName: 'Induk Bawah Karang', evoUnlock: null, examNext: 5, nextGate: null },
    { id: 8, gateIndex: null, title: 'Pembuka Gerbang', bossId: null, bossName: null, eliteTk5: null, bossTk10: null, mechanics: ['twist_reveal', 'unlock_tower'], phases: [], echoId: null, echoName: null, evoUnlock: 4, examNext: null, nextGate: null }
  ];

  var FLAME_NAMES = [
    'Nyala Pertama — Bara Stasiun',
    'Nyala Kedua — Napas Batu',
    'Nyala Ketiga — Embun Sumur',
    'Nyala Keempat — Sumpah Ksatria',
    'Nyala Kelima — Abu Puncak',
    'Nyala Keenam — Pelindung Beku',
    'Nyala Ketujuh — Api Karang'
  ];

  // --- PR-0.1: Default ST.prog & ST.echo + migrasi aman save lama ---
  function defaultProg() {
    return {
      gateMax: [0, 0, 0, 0, 0, 0, 0],
      chapterClear: 0,
      examPass: 0,
      flameCount: 0,
      dewCount: 0,
      memoriesLost: 0,
      seoahEvent: 0,
      moralBab1: null,
      moralBab6: null,
      moralBab7: null,
      ending: null,
      legacyArchive: false,
      seenSeq: {}
    };
  }

  function ensureProgState(st) {
    if (!st || typeof st !== 'object') return;
    var hadLegacyStory = (st.story > 0 && !st.prog);
    var d = defaultProg();
    if (!st.prog || typeof st.prog !== 'object') {
      st.prog = d;
    } else {
      for (var k in d) {
        if (st.prog[k] === undefined) st.prog[k] = Array.isArray(d[k]) ? d[k].slice() : d[k];
      }
      if (!Array.isArray(st.prog.gateMax) || st.prog.gateMax.length !== 7) {
        st.prog.gateMax = d.gateMax.slice();
      }
    }
    if (hadLegacyStory) {
      // Pertahankan seluruh level, gold, gem, inv, pet, shadow, & rank!
      // Hanya progres cerita lama diarsipkan agar pemain ikut alur Tujuh Nyala.
      st.prog.legacyArchive = true;
      st.prog.chapterClear = 0;
      st.story = 0;
    }
    st.prog.flameCount = Math.max(0, Math.min(7, Number(st.prog.flameCount) || 0));
    st.prog.dewCount = Math.max(0, Math.min(7, Number(st.prog.dewCount) || 0));
    st.prog.chapterClear = Math.max(0, Math.min(8, Number(st.prog.chapterClear) || 0));
    st.prog.examPass = Math.max(0, Math.min(7, Number(st.prog.examPass) || 0));
    st.penalty = 0;
    if (!st.echo || typeof st.echo !== 'object' || Array.isArray(st.echo)) st.echo = {};
    st.sv = Math.max(Number(st.sv) || 0, NOCTIS.meta.saveVer);
  }

  // Jalankan saat boot pada save aktif
  try {
    if (window.ST) {
      ensureProgState(window.ST);
      if (typeof save === 'function') save();
    }
  } catch (e) {
    NOCTIS.logError('ensureProgState', e);
  }

  // --- PR-0.3: API Kunci Progres Tunggal (Anti-Loncat) ---
  var progAPI = {
    CHAPTERS: CHAPTERS,
    FLAME_NAMES: FLAME_NAMES,
    defaultProg: defaultProg,
    ensure: ensureProgState,

    getGateReqs: function(gi) {
      if (gi <= 0) return [];
      var prevNames = ['Gerbang E', 'Gerbang D', 'Gerbang C', 'Gerbang B', 'Gerbang A', 'Gerbang Karmin'];
      var examNames = ['Rank D', 'Rank C', 'Rank B', 'Rank A', 'Rank S', 'Rank S+'];
      var p = (window.ST && ST.prog) || defaultProg();
      var prevG = gi - 1;
      var gCleared = Math.max(p.gateMax[prevG] || 0, (window.ST && ST.gt && ST.gt[prevG]) || 0);
      return [
        { label: 'Selesaikan ' + (prevNames[prevG] || ('Gerbang ' + gi)) + ' (Tk.10)', done: gCleared >= 10 },
        { label: 'Selesaikan Bab ' + gi, done: (p.chapterClear || 0) >= gi },
        { label: 'Lulus Ujian ' + (examNames[prevG] || ('Rank ' + gi)), done: (p.examPass || 0) >= gi }
      ];
    },

    getGateLockText: function(gi) {
      var reqs = progAPI.getGateReqs(gi);
      var miss = reqs.filter(function(r){ return !r.done; }).map(function(r){ return '• ' + r.label; });
      return miss.length ? miss.join('\n') : '';
    },

    isGateUnlocked: function(gi) {
      if (gi === 0) return true;
      var reqs = progAPI.getGateReqs(gi);
      return reqs.every(function(r){ return r.done; });
    },

    isTierUnlocked: function(gi, tier) {
      if (!progAPI.isGateUnlocked(gi)) return { ok: false, why: progAPI.getGateLockText(gi).replace(/\n/g, ' • ') };
      if (tier <= 1) return { ok: true, why: '' };
      var p = (window.ST && ST.prog) || defaultProg();
      var cleared = Math.max(p.gateMax[gi] || 0, (ST.gt && ST.gt[gi]) || 0);
      if (tier === 6 && cleared < 5) return { ok: false, why: 'Kalahkan Elite Tingkat 5 untuk mendapat Kunci Tingkat 6.' };
      if (cleared < tier - 1) return { ok: false, why: 'Selesaikan Tingkat ' + (tier - 1) + ' terlebih dahulu.' };
      return { ok: true, why: '' };
    },

    isChapterUnlocked: function(chId) {
      var p = (window.ST && ST.prog) || defaultProg();
      if (chId === 8) {
        return p.flameCount >= 7 && p.examPass >= 5
          ? { ok: true, why: '' }
          : { ok: false, why: 'Kumpulkan 7 Nyala & lulus Ujian Rank S.' };
      }
      var ch = CHAPTERS.find(function(c){ return c.id === chId; });
      if (!ch) return { ok: false, why: 'Bab tidak ditemukan.' };
      var gCleared = Math.max(p.gateMax[ch.gateIndex] || 0, (ST.gt && ST.gt[ch.gateIndex]) || 0);
      if (gCleared < 10) return { ok: false, why: 'Selesaikan Gerbang ' + (ch.gateIndex + 1) + ' Tingkat 10 terlebih dahulu.' };
      if (chId > 1 && p.chapterClear < chId - 1) return { ok: false, why: 'Selesaikan Bab ' + (chId - 1) + ' terlebih dahulu.' };
      return { ok: true, why: '' };
    },

    isExamUnlocked: function(rankIdx) {
      if (rankIdx <= 0) return { ok: true, why: '' };
      var p = (window.ST && ST.prog) || defaultProg();
      if (p.chapterClear < rankIdx) return { ok: false, why: 'Selesaikan Bab ' + rankIdx + ' terlebih dahulu.' };
      return { ok: true, why: '' };
    },

    isTowerUnlocked: function() {
      var p = (window.ST && ST.prog) || defaultProg();
      return p.chapterClear >= 8
        ? { ok: true, why: '' }
        : { ok: false, why: 'Selesaikan Bab 8 (Pembuka Gerbang) untuk membuka Menara Fajar.' };
    },

    canUseEcho: function(echoId, currentChapterId) {
      var e = window.ST && ST.echo && ST.echo[echoId];
      if (!e || !e.unlocked) return { ok: false, why: 'Echo belum terbuka.' };
      if (!e.named) return { ok: false, why: 'Selesaikan dialog Mengingat Nama Boss dulu.' };
      var origin = CHAPTERS.find(function(c){ return c.echoId === echoId; });
      if (origin && origin.id === currentChapterId) return { ok: false, why: 'Echo tidak dapat dipakai di Bab asalnya.' };
      return { ok: true, why: '' };
    },

    getFlameSummary: function() {
      var p = (window.ST && ST.prog) || defaultProg();
      return {
        flames: p.flameCount,
        dews: p.dewCount,
        memoriesLost: p.memoriesLost,
        items: FLAME_NAMES.map(function(n, i){ return { idx: i + 1, name: n, lit: i < p.flameCount }; })
      };
    }
  };

  // --- PR-0.5: Ekstensi Battle Engine (B.objs, B.zones, PhaseLock) ---
  var battleExt = {
    reset: function() {
      if (!window.B) return;
      B.objs = [];            // { id, kind, x, y, hp, max, col, label, timer, onDestroy }
      B.targetObj = null;     // id objek arena yang sedang ditarget (null = boss)
      B.zone = 1;             // 0=Kiri, 1=Tengah, 2=Kanan
      B.zones = [
        { id: 0, label: 'KIRI', active: true, hazard: null },
        { id: 1, label: 'TENGAH', active: true, hazard: null },
        { id: 2, label: 'KANAN', active: true, hazard: null }
      ];
      B.phaseLock = null;     // { thresholds: [0.7, 0.3], hit: {}, onPhase: fn }
    },

    addObj: function(def) {
      if (!window.B || !def) return null;
      if (!Array.isArray(B.objs)) B.objs = [];
      var obj = {
        id: def.id || ('obj_' + Date.now() + '_' + Math.floor(Math.random()*999)),
        kind: def.kind || 'totem',
        x: typeof def.x === 'number' ? def.x : (B.W || 360) * 0.5,
        y: typeof def.y === 'number' ? def.y : (B.GY || 260),
        hp: def.hp || 100,
        max: def.max || def.hp || 100,
        col: def.col || '#ff6a3a',
        label: def.label || 'OBJEK',
        timer: def.timer || 0,
        onDestroy: typeof def.onDestroy === 'function' ? def.onDestroy : null
      };
      B.objs.push(obj);
      return obj;
    },

    damageObj: function(id, dmg) {
      if (!window.B || !Array.isArray(B.objs)) return false;
      var idx = B.objs.findIndex(function(o){ return o.id === id; });
      if (idx === -1) return false;
      var o = B.objs[idx];
      o.hp = Math.max(0, o.hp - Math.max(1, Math.round(dmg || 1)));
      if (o.hp <= 0) {
        B.objs.splice(idx, 1);
        if (B.targetObj === id) B.targetObj = B.objs.length ? B.objs[0].id : null;
        if (o.onDestroy) try { o.onDestroy(o); } catch (e) { NOCTIS.logError('objDestroy', e); }
        return true;
      }
      return false;
    },

    toggleTarget: function() {
      if (!window.B || !Array.isArray(B.objs) || !B.objs.length) { B.targetObj = null; return null; }
      if (!B.targetObj) B.targetObj = B.objs[0].id;
      else {
        var idx = B.objs.findIndex(function(o){ return o.id === B.targetObj; });
        B.targetObj = (idx >= 0 && idx + 1 < B.objs.length) ? B.objs[idx + 1].id : null;
      }
      return B.targetObj;
    },

    setZone: function(z) {
      if (!window.B || !Array.isArray(B.zones)) return 1;
      var nz = Math.max(0, Math.min(2, Number(z) || 0));
      if (B.zones[nz] && B.zones[nz].active) B.zone = nz;
      return B.zone;
    },

    setupPhaseLock: function(thresholds, onPhase) {
      if (!window.B) return;
      B.phaseLock = {
        thresholds: Array.isArray(thresholds) ? thresholds.slice().sort(function(a,b){ return b - a; }) : [],
        hit: {},
        onPhase: typeof onPhase === 'function' ? onPhase : null
      };
    },

    // Dipanggil sebelum damage diterapkan ke B.F agar damage raksasa tidak melewati ambang fase
    applyPhaseLock: function(boss, rawDmg) {
      if (!boss || !window.B || !B.phaseLock || !B.phaseLock.thresholds.length) return rawDmg;
      var max = boss.max || 1;
      var curPct = boss.hp / max;
      var nextHp = boss.hp - rawDmg;
      for (var i = 0; i < B.phaseLock.thresholds.length; i++) {
        var th = B.phaseLock.thresholds[i];
        if (!B.phaseLock.hit[th] && curPct > th && (nextHp / max) <= th) {
          B.phaseLock.hit[th] = true;
          var capped = Math.max(0, boss.hp - Math.ceil(max * th));
          if (B.phaseLock.onPhase) {
            try { B.phaseLock.onPhase(i + 2, th, boss); } catch (e) { NOCTIS.logError('phaseLock', e); }
          }
          return capped;
        }
      }
      return rawDmg;
    },

    drawOverlay: function(ctx) {
      if (!ctx || !window.B || !B.on) return;
      // Gambar B.objs + HP bar mini
      if (Array.isArray(B.objs) && B.objs.length) {
        for (var i = 0; i < B.objs.length; i++) {
          var o = B.objs[i];
          var isT = B.targetObj === o.id;
          ctx.save();
          ctx.translate(o.x, o.y);
          ctx.fillStyle = o.col;
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(-16, -42, 32, 42, 6) : ctx.rect(-16, -42, 32, 42);
          ctx.fill();
          if (isT) {
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(-20, -46, 40, 50);
          }
          // HP bar mini
          var bw = 42, pct = Math.max(0, Math.min(1, o.hp / Math.max(1, o.max)));
          ctx.fillStyle = 'rgba(0,0,0,0.75)';
          ctx.fillRect(-bw/2, -54, bw, 6);
          ctx.fillStyle = o.col;
          ctx.fillRect(-bw/2, -54, bw * pct, 6);
          ctx.fillStyle = '#fff';
          ctx.font = '700 9px Orbitron, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(o.label, 0, -58);
          ctx.restore();
        }
      }
    }
  };

  // Ekspos ke namespace global NOCTIS (tanpa monkey-patch fungsi lama!)
  NOCTIS.prog = progAPI;
  NOCTIS.battleExt = battleExt;
  window.CHAPTERS = CHAPTERS;

  // Hook ringan untuk reset battleExt saat battle dimulai & pasang tombol target objek
  if (typeof enterGate === 'function') {
    var _origEnterF0 = enterGate;
    enterGate = function(g) {
      battleExt.reset();
      var r = _origEnterF0.apply(this, arguments);
      if (g && Array.isArray(g.phases) && g.phases.length) {
        battleExt.setupPhaseLock(g.phases, g.onPhase);
      }
      return r;
    };
  }

  // Clamp damage lewat PhaseLock bila aktif
  if (typeof hit === 'function') {
    var _origHitF0 = hit;
    hit = function(base, o) {
      if (window.B && B.on && B.F && B.targetObj && Array.isArray(B.objs) && B.objs.length) {
        if (!o || !o.toBoss) {
          var _dm = (typeof dmgM === 'function' ? dmgM() : 1);
          var _fx = (typeof fxSum === 'function' ? 1 + fxSum('dmg') / 100 : 1);
          var _bf = (window.ST && ST.prog && ST.prog.baraForge ? 1 + ST.prog.baraForge * 0.03 : 1);
          var _oDmg = Math.max(1, Math.round(base * 10 * _dm * _fx * _bf));
          var _tObj = B.objs.find(function(x){ return x.id === B.targetObj; });
          battleExt.damageObj(B.targetObj, _oDmg);
          try { if (_tObj && typeof num === 'function') num(fmt(_oDmg), _tObj.x, _tObj.y - 38, 's'); if (_tObj && typeof spark === 'function') spark(_tObj.x, _tObj.y - 20, _tObj.col || '#ffaa33', 8, 5); if (typeof sfx === 'function') sfx('hit'); } catch(_){}
          try { if (typeof syncTargetBtn === 'function') syncTargetBtn(); } catch(_){}
          return;
        }
      }
      if (window.B && B.on && B.F && B.phaseLock) {
        var preHp = B.F.hp;
        var maxHpF = B.F.max || 1;
        var res = _origHitF0.apply(this, arguments);
        var postHp = B.F.hp;
        if (postHp < preHp && B.phaseLock.thresholds) {
          for (var _pi = 0; _pi < B.phaseLock.thresholds.length; _pi++) {
            var _th = B.phaseLock.thresholds[_pi];
            if (!B.phaseLock.hit[_th] && (preHp / maxHpF) > _th && (postHp / maxHpF) <= _th) {
              B.phaseLock.hit[_th] = true;
              B.F.hp = Math.ceil(maxHpF * _th);
              if (B.phaseLock.onPhase) { try { B.phaseLock.onPhase(_pi + 2, _th, B.F); } catch (e) { NOCTIS.logError('phaseLock', e); } }
              break;
            }
          }
        }
        return res;
      }
      return _origHitF0.apply(this, arguments);
    };
  }

  // Gambar overlay B.objs setiap frame battle saat aktif
  if (typeof btLoop === 'function') {
    var _origBtF0 = btLoop;
    btLoop = function(ts) {
      var res = _origBtF0.apply(this, arguments);
      if (window.B && B.on && B.fxc && Array.isArray(B.objs) && B.objs.length) {
        try { battleExt.drawOverlay(B.fxc); } catch (e) { NOCTIS.logError('drawObjs', e); }
      }
      return res;
    };
  }

  // Sinkronkan NOCTIS.migrateSave agar selalu jalankan ensureProgState
  var _origMig = NOCTIS.migrateSave;
  NOCTIS.migrateSave = function(st, defaults) {
    var out = _origMig(st, defaults);
    ensureProgState(out);
    return out;
  };
})();
;

/* === id="noctis-tujuh-nyala-f1" === */
/* =====================================================================
   NOCTIS v5.1 — FASE 1: VERTICAL SLICE TUJUH NYALA
   - PR-1.1: Komik reader 1-panel ringan HP (40 panel: Prolog + Gerbang E + Bab 1)
   - PR-1.2: Gerbang E Tk.5 (Goblin Dukun Bara + 3 Totem Bara + Perisai Bara)
   - PR-1.3: Gerbang E Tk.10 (Penjaga Takhta Terkutuk + PhaseLock)
   - PR-1.4: Bab 1 (Raja Goblin Kutukan 3 Fase + Moral Bagi Nyala + Echo #1)
   - PR-1.5: Pelacak 7 Nyala, Embun Fajar, Echo & tombol TARGET HP di battle
   ===================================================================== */
(function(){
  'use strict';
  if (!window.NOCTIS || !NOCTIS.prog) return;

  // 1) Daftarkan material baru Serpihan Bara (PR-1.2) via Registry bersih
  NOCTIS.registry.addItem('m_bara', {
    n: 'Serpihan Bara',
    type: 'mat',
    r: 'B',
    price: 350,
    icon: 'flame',
    desc: 'Pecahan bara hangat dari altar Goblin Dukun Bara. Bahan evolusi senjata & kunci segel.'
  });

  var rgc = window.rgc || function(k, f, css){ return '<canvas data-rig="' + k + '" ' + (f ? 'data-flip="1"' : '') + ' style="' + (css || '') + '"></canvas>'; };
  // Helper props SVG ringan & tajam untuk latar/objek panel komik visual
  var svgBg = function(inner) {
    return '<svg viewBox="0 0 360 260" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none">' + inner + '</svg>';
  };
  var propRain = svgBg(
    '<rect width="360" height="260" fill="url(#g1)"/>' +
    '<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071124"/><stop offset="1" stop-color="#020308"/></linearGradient></defs>' +
    '<rect x="20" y="65" width="46" height="145" fill="#0d1b33"/><rect x="76" y="40" width="58" height="170" fill="#10213d"/>' +
    '<rect x="210" y="50" width="52" height="160" fill="#0e1d36"/><rect x="272" y="82" width="66" height="128" fill="#0b172b"/>' +
    '<g fill="#7fd3ff" opacity=".6"><rect x="86" y="54" width="6" height="8"/><rect x="102" y="54" width="6" height="8"/><rect x="86" y="72" width="6" height="8"/><rect x="224" y="66" width="6" height="8"/><rect x="240" y="84" width="6" height="8"/></g>' +
    '<rect x="130" y="162" width="100" height="80" fill="#03050a" stroke="#3fb6ff55" stroke-width="2"/>' +
    '<g stroke="#93c5fd" stroke-opacity=".35" stroke-width="1.2"><line x1="40" y1="0" x2="10" y2="90"/><line x1="120" y1="0" x2="90" y2="95"/><line x1="200" y1="0" x2="170" y2="110"/><line x1="290" y1="0" x2="260" y2="100"/><line x1="340" y1="40" x2="310" y2="150"/></g>'
  );
  var propSeven = svgBg(
    '<rect width="360" height="260" fill="#090c14"/>' +
    '<g transform="translate(36,92)">' +
    [0,1,2,3,4,5,6].map(function(i){
      var crack = (i===2||i===4||i===5) ? '<path d="M12,5 L8,26 L16,38" stroke="#000" stroke-width="2" fill="none"/>' : '';
      return '<g transform="translate('+(i*42)+',0)"><path d="M12,0 Q26,22 12,44 Q-2,22 12,0Z" fill="'+(i===0?'#ffcc33':'#1f2c42')+'" stroke="#7fd3ff88" stroke-width="1.5"/>'+crack+'</g>';
    }).join('') +
    '</g>'
  );
  var propPhone = svgBg(
    '<rect width="360" height="260" fill="#040a16"/>' +
    '<rect x="116" y="34" width="128" height="196" rx="18" fill="#0c1526" stroke="#3fb6ff" stroke-width="3"/>' +
    '<rect x="128" y="54" width="104" height="148" rx="6" fill="#081326"/>' +
    '<rect x="136" y="96" width="88" height="44" rx="8" fill="#1b2d4d" stroke="#7fd3ff88"/>' +
    '<text x="180" y="114" fill="#ffcf5a" font-size="10" font-family="Orbitron,sans-serif" text-anchor="middle" font-weight="900">SEO-AH</text>' +
    '<text x="180" y="130" fill="#eef4ff" font-size="10" font-family="Rajdhani,sans-serif" text-anchor="middle">Kak, obatnya habis...</text>'
  );
  var propFlame = svgBg(
    '<radialGradient id="fg" cx="50%" cy="52%" r="48%"><stop offset="0" stop-color="#fff4b0"/><stop offset=".35" stop-color="#ffae2b"/><stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient>' +
    '<circle cx="180" cy="134" r="95" fill="url(#fg)"/>' +
    '<path d="M180,68 Q214,122 180,174 Q146,122 180,68Z" fill="#ffd966" stroke="#ff6a00" stroke-width="2"/>'
  );
  var propPortal = svgBg(
    '<ellipse cx="180" cy="138" rx="76" ry="102" fill="#031a29" stroke="#3fb6ff" stroke-width="4"/>' +
    '<ellipse cx="180" cy="138" rx="54" ry="76" fill="#07324a" stroke="#7fd3ff" stroke-width="2" stroke-dasharray="10 6"/>'
  );
  var propTotems = svgBg(
    [76,180,284].map(function(x){
      return '<g transform="translate('+x+',116)"><rect x="-14" y="0" width="28" height="86" rx="4" fill="#2a1610" stroke="#ff6a2a" stroke-width="2.5"/><path d="M0,-28 Q16,-6 0,10 Q-16,-6 0,-28Z" fill="#ff9d2e"/></g>';
    }).join('')
  );
  var propCrown = svgBg(
    '<g transform="translate(180,126)"><path d="M-56,28 L-44,-22 L-16,4 L0,-34 L16,4 L44,-22 L56,28 Z" fill="#1e140c" stroke="#ffcc33" stroke-width="3"/><circle cx="0" cy="-6" r="7" fill="#ff3355"/></g>'
  );
  var propPoison = svgBg(
    '<ellipse cx="180" cy="212" rx="160" ry="38" fill="#18ff7244" stroke="#39ff88" stroke-width="2"/>' +
    '<g fill="#46f0a066"><circle cx="110" cy="184" r="10"/><circle cx="240" cy="176" r="14"/><circle cx="185" cy="158" r="8"/></g>'
  );
  var propHospital = svgBg(
    '<rect width="360" height="260" fill="#1a1814"/>' +
    '<rect x="64" y="138" width="232" height="44" rx="8" fill="#e2d9c8"/><rect x="78" y="120" width="46" height="24" rx="6" fill="#fff"/>' +
    '<line x1="252" y1="62" x2="252" y2="148" stroke="#93c5fd" stroke-width="3"/><circle cx="252" cy="82" r="10" fill="#7fd3ff88"/>' +
    '<text x="180" y="76" fill="#ff8a96" font-size="22" font-family="Orbitron,sans-serif" text-anchor="middle" font-weight="900">♥</text>'
  );

  // 2) Naskah Komik VISUAL ASLI 40 Panel menggunakan engine comic() + RIG.scan()!
  //    (Prolog: 9 | E Tk.1: 4 | E Tk.5: 5 | E Tk.10: 6 | Bab 1: 16 = 40 Panel)
  var COMICS = {
    prolog: {
      title: 'PROLOG • SUAR YANG PADAM',
      count: 9,
      pages: [
        { title: 'PROLOG', sub: 'SUAR YANG PADAM', tag: 'NOCTIS • 03.12 DINI HARI', col: '#3fb6ff' },
        { lay: 'v3', p: [
          { bg: '#060c18', h: propRain, sfx: ['TIK... TIK...', 'right:8px;top:8px', '#7fd3ff'], cap: ['Arsip Kota, 03.12 dini hari. Atap Seoul diguyur hujan.'] },
          { bg: 'linear-gradient(#0b162a,#03050a)', h: rgc('player', 0, 'height:98%;width:68%'), cap: ['Kang Do-yun. Juru arsip. Bukan hunter.'], say: ['DO-YUN', 'Lorong ini tidak ada di denah.', 'right:6px;top:8px'] },
          { bg: '#090c14', h: propSeven, sfx: ['KREEEK', 'right:8px;bottom:8px', '#ffcc33'], cap: ['Ukiran tujuh nyala di dinding. Tiga di antaranya retak.'] }
        ]},
        { lay: 't3', p: [
          { bg: 'radial-gradient(circle at 50% 45%,#1a2e4d,#03050a 75%)', h: rgc('oraclesil', 1, 'height:105%;width:72%'), cap: ['Suar Malam. Padam sejak sebelum Asosiasi berdiri.'] },
          { bg: 'radial-gradient(circle at 50% 50%,#1d4ed8,#020610 75%)', cls: 'flash', h: rgc('oraclesil', 1, 'height:150%;width:120%;bottom:-35%'), sfx: ['TING', 'right:6px;top:6px', '#7fd3ff'], say: ['ORACLE', 'Akhirnya. Kau datang.', 'left:6px;bottom:8px', 'sys'], s: 'gong' },
          { bg: 'linear-gradient(#051428,#02040a)', cls: 'spd', h: rgc('player', 0, 'height:95%;width:66%'), say: ['DO-YUN', 'Kau... bicara?', 'left:6px;top:8px'] }
        ]},
        { lay: 'v3', p: [
          { bg: '#040914', h: propPhone, sfx: ['BRRRT', 'right:8px;top:8px', '#ffcc33'], cap: ['Ponsel bergetar di saku.'], v: [80, 40, 80] },
          { bg: '#1e1912', cls: 'sepia', h: propHospital, cap: ['Penyakit mana. Hanya bisa ditahan, belum bisa disembuhkan.'], say: ['SEO-AH (V.O.)', 'Aku baik-baik saja. Jangan pulang cepat.', 'left:6px;bottom:6px', 'thk'] },
          { bg: 'radial-gradient(circle at 50% 50%,#3d2807,#03050a 75%)', cls: 'spd', h: propFlame + rgc('player', 0, 'height:96%;width:64%'), say: ['ORACLE', 'Terima tugas ini, akses khusus terbuka.', 'left:6px;top:6px', 'sys'], cap: ['Tanpa tahu, ia menyalakan kunci pertama.', 'right:0;left:auto;bottom:0;top:auto'], s: 'arise' }
        ]}
      ]
    },
    e_tk1: {
      title: 'GERBANG E TK.1 • JEJAK DI LANTAI',
      count: 4,
      pages: [
        { title: 'GERBANG E', sub: 'JEJAK DI LANTAI', tag: 'TINGKAT 1', col: '#3fb6ff' },
        { lay: 'q4', p: [
          { bg: '#041222', h: propPortal + rgc('player', 0, 'height:86%;width:64%'), say: ['ORACLE', 'Gerbang E. Kau tetap bisa mati di sini.', 'left:4px;top:6px;max-width:90%', 'sys'], s: 'suck' },
          { bg: 'radial-gradient(circle,#1e2a1e,#050806 75%)', cls: 'spd', h: rgc('goblin', 1, 'height:96%;width:72%'), sfx: ['GRRRK!', 'right:4px;top:4px', '#ff4d6a'], say: ['ORACLE', 'Hindar, lalu serang!', 'left:4px;bottom:6px', 'sys'] },
          { bg: 'linear-gradient(#0b1829,#03060a)', cls: 'spd flash', h: rgc('player', 0, 'height:98%;width:70%'), sfx: ['BLAM!', 'right:6px;top:6px', '#ffcc33'], s: 'slash', v: [120] },
          { bg: 'radial-gradient(circle,#362506,#04060a 75%)', h: propFlame, say: ['ORACLE', 'Mereka mencuri nyala dan membawanya ke bawah.', 'left:4px;top:6px;max-width:90%', 'sys'], cap: ['Bara emas hangat di lantai.', 'right:0;left:auto;bottom:0;top:auto'] }
        ]}
      ]
    },
    e_tk5: {
      title: 'GERBANG E TK.5 • GOBLIN DUKUN BARA',
      count: 5,
      pages: [
        { title: 'ELITE TK.5', sub: 'GOBLIN DUKUN BARA', tag: 'HANCURKAN 3 TOTEM', col: '#ff6a2a' },
        { lay: 't3', p: [
          { bg: 'radial-gradient(circle at 50% 60%,#401506,#080302 75%)', cls: 'red', h: propTotems + rgc('goblin', 1, 'height:98%;width:66%'), say: ['DUKUN BARA', 'Pulang, manusia. Api ini bukan untukmu.', 'left:6px;top:6px', 'vil'], s: 'eWarn' },
          { bg: 'linear-gradient(#381408,#090302)', cls: 'spd shk', h: propTotems, sfx: ['KRANG!', 'right:6px;top:8px', '#ffcc33'], cap: ['Totem Bara hancur. Perisai melemah.'], s: 'slF', v: [160] },
          { bg: 'radial-gradient(circle,#26140c,#060303 80%)', h: rgc('goblin', 1, 'height:102%;width:72%'), say: ['DUKUN BARA', 'Raja kami... menjaga kami...', 'left:4px;top:6px', 'vil'] }
        ]},
        { lay: 'v2', p: [
          { bg: 'linear-gradient(#1a0f0a,#060405)', h: rgc('goblin', 1, 'height:125%;width:92%;bottom:-22%'), say: ['DUKUN BARA', 'Jangan biarkan anak-anak kami kembali ke gelap.', 'left:6px;top:8px;max-width:88%', 'vil'], cap: ['Ia meraih kaki Do-yun.'] },
          { bg: 'radial-gradient(circle,#2e200a,#04060b 80%)', h: propFlame + rgc('player', 0, 'height:92%;width:64%'), say: ['DO-YUN', '...Dia bicara seperti orang.', 'left:6px;top:8px'], cap: ['Kunci Tingkat 6 & Serpihan Bara didapat.', 'right:0;left:auto;bottom:0;top:auto'], s: 'loot' }
        ]}
      ]
    },
    e_tk10: {
      title: 'GERBANG E TK.10 • PENJAGA TAKHTA TERKUTUK',
      count: 6,
      pages: [
        { title: 'BOSS TK.10', sub: 'PENJAGA TAKHTA TERKUTUK', tag: 'PINTU MENUJU BAB 1', col: '#ff3355' },
        { lay: 'v3', p: [
          { bg: 'linear-gradient(#1c1218,#050406)', h: propCrown + rgc('sh_iron', 1, 'height:102%;width:68%'), cap: ['Aula takhta retak. Algojo tulang menunggu.'] },
          { bg: 'radial-gradient(circle,#3d0814,#060204 75%)', cls: 'red', h: rgc('sh_iron', 1, 'height:120%;width:82%;bottom:-14%'), say: ['PENJAGA', 'Takhta hanya mengenal penjaga.', 'left:6px;top:6px', 'vil'], s: 'gong' },
          { bg: 'linear-gradient(#24080e,#050204)', cls: 'spd shk', h: rgc('player', 0, 'height:96%;width:66%'), sfx: ['KRAAK!', 'right:6px;top:6px', '#ff3355'], s: 'slash', v: [180] }
        ]},
        { lay: 't3', p: [
          { bg: 'linear-gradient(#160c12,#050305)', h: rgc('player', 0, 'height:96%;width:66%'), say: ['DO-YUN', 'Aku membawa janji.', 'right:6px;top:6px'] },
          { bg: 'radial-gradient(circle,#360812,#030203 80%)', cls: 'flash', h: rgc('sh_iron', 1, 'height:104%;width:72%'), sfx: ['GLEG', 'right:6px;bottom:6px', '#ffcc33'], say: ['PENJAGA', 'Di bawah... dia masih lapar.', 'left:4px;top:6px', 'vil'] },
          { bg: 'radial-gradient(circle,#3a2806,#04060c 80%)', h: propFlame + propPortal, say: ['ORACLE', 'Bab 1 terbuka di CERITA.', 'left:4px;top:6px;max-width:90%', 'sys'], s: 'arise' }
        ]}
      ]
    },
    bab1: {
      title: 'BAB 1 • RAJA GOBLIN KUTUKAN',
      count: 16,
      pages: [
        { title: 'BAB 1', sub: 'RAJA GOBLIN KUTUKAN', tag: 'NYALA PERTAMA', col: '#ffcc33' },
        { lay: 'q4', p: [
          { bg: 'radial-gradient(circle,#261b0e,#050403 80%)', h: propFlame, cap: ['Bukan sarang monster. Ini tempat tinggal.'] },
          { bg: 'linear-gradient(#12141c,#050609)', h: rgc('goblin', 1, 'height:78%;width:58%'), say: ['DO-YUN', 'Ada pemukiman di sini...', 'left:4px;top:6px'] },
          { bg: 'radial-gradient(circle,#3d1a08,#070302 75%)', cls: 'red', h: propCrown + rgc('sh_goblin', 1, 'height:104%;width:76%'), say: ['RAJA GOBLIN', 'Penjaga. Kau datang lebih cepat.', 'left:4px;top:6px', 'vil'], s: 'eRoar' },
          { bg: 'linear-gradient(#260d0a,#060303)', h: rgc('sh_goblin', 1, 'height:138%;width:104%;bottom:-30%'), say: ['RAJA GOBLIN', 'Kaumku sekarat. Aku mengambil satu nyala.', 'left:4px;top:4px;max-width:90%', 'vil'] }
        ]},
        { lay: 'q4', p: [
          { bg: 'radial-gradient(circle,#4a0e10,#060203 75%)', cls: 'spd shk', h: rgc('sh_goblin', 1, 'height:100%;width:72%'), sfx: ['GRAAA!', 'right:4px;top:4px', '#ff4d6a'], cap: ['Fase 1: Dua pengawal muncul.'], s: 'slash' },
          { bg: 'linear-gradient(#0b1628,#03050a)', cls: 'spd', h: rgc('player', 0, 'height:96%;width:68%'), sfx: ['SWISH!', 'left:6px;top:6px', '#7fd3ff'] },
          { bg: 'linear-gradient(#1c1010,#060405)', h: rgc('sh_goblin', 1, 'height:100%;width:70%'), say: ['RAJA GOBLIN', 'Kau juga ingin menyelamatkan seseorang, kan?', 'left:4px;top:6px;max-width:92%', 'vil'] },
          { bg: 'radial-gradient(circle,#08301c,#030706 75%)', h: propPoison + propCrown, say: ['ORACLE', 'Racun! Fase 2 aktif!', 'left:4px;top:6px', 'sys'], cap: ['Mahkota Busuk menyebar racun.'] }
        ]},
        { lay: 'q4', p: [
          { bg: '#0c1018', cls: 'sepia', h: propPhone, say: ['SEO-AH (V.O.)', 'Kak, aku mimpi menara tinggi...', 'left:4px;top:6px', 'thk'] },
          { bg: 'radial-gradient(circle,#382a08,#03050a 75%)', cls: 'spd', h: propFlame + rgc('player', 0, 'height:98%;width:66%'), say: ['DO-YUN', 'Aku tak akan mengambil nyawa orang lain.', 'left:4px;top:6px;max-width:92%'] },
          { bg: 'radial-gradient(circle,#5a0510,#040102 75%)', cls: 'red shk', h: rgc('sh_goblin', 1, 'height:112%;width:80%'), sfx: ['ROAAAR!', 'right:4px;top:4px', '#ff1e3c'], cap: ['Fase 3: Arena gelap!'], v: [220] },
          { bg: 'linear-gradient(#09182c,#020408)', cls: 'flash spd', h: rgc('player', 0, 'height:100%;width:72%'), sfx: ['SCHLIK', 'right:6px;top:6px', '#ffcc33'], s: 'slF', v: [160] }
        ]},
        { lay: 'q4', p: [
          { bg: 'radial-gradient(circle,#261a0c,#060403 80%)', h: propFlame + rgc('sh_goblin', 1, 'height:92%;width:64%'), say: ['RAJA GOBLIN', 'Biarkan mereka melihat cahaya sekali lagi.', 'left:4px;top:6px;max-width:92%', 'vil'] },
          { bg: 'linear-gradient(#0d1018,#040508)', h: rgc('goblin', 1, 'height:76%;width:52%'), say: ['DO-YUN', '...', 'left:8px;top:8px'], cap: ['Anak-anak goblin mengintip.'] },
          { bg: 'radial-gradient(circle,#4a3408,#05060b 75%)', h: propFlame, say: ['ORACLE', 'Bagi nyala atau ambil seluruhnya.', 'left:4px;top:6px', 'sys'], cap: ['Momen Moral Bab 1.'] },
          { bg: 'radial-gradient(circle,#102642,#03050a 75%)', h: propPortal + propFlame, say: ['ORACLE', 'Nyala pertama kembali. Satu kunci terbuka.', 'left:4px;top:6px;max-width:92%', 'sys'], cap: ['Ujian Rank D tersedia.', 'right:0;left:auto;bottom:0;top:auto'], s: 'arise' }
        ]}
      ]
    }
  };

  function playComic(seqKey, opts, onDone) {
    var seq = COMICS[seqKey];
    if (!seq || !seq.pages || !seq.pages.length) { onDone && onDone(); return; }
    var force = opts && opts.force;
    if (window.ST && ST.prog) {
      ST.prog.seenSeq = ST.prog.seenSeq || {};
      if (!force && ST.prog.seenSeq[seqKey]) { onDone && onDone(); return; }
      ST.prog.seenSeq[seqKey] = 1;
      try { if (typeof save === 'function') save(); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
    }
    if (typeof window.comic === 'function') {
      window.comic(seq.pages).then(function(){ if (onDone) onDone(); });
    } else {
      if (onDone) onDone();
    }
  }

  // 3) Tombol TARGET OBJEK / BOSS di layar battle (ramah jempol HP)
  function ensureTargetBtn() {
    var btn = document.getElementById('btnTargetObj');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'btnTargetObj';
      btn.onclick = function(e) {
        e.stopPropagation();
        var t = NOCTIS.battleExt.toggleTarget();
        try { if (typeof sfx === 'function') sfx('click'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
        syncTargetBtn();
        if (t && window.B && B.objs) {
          var obj = B.objs.find(function(o){ return o.id === t; });
          if (obj && typeof sys === 'function') sys('Target: ' + obj.label, 1200);
        } else if (typeof sys === 'function') {
          sys('Target: Boss', 1200);
        }
      };
      document.body.appendChild(btn);
    }
    return btn;
  }

  function syncTargetBtn() {
    var btn = document.getElementById('btnTargetObj');
    if (!btn) return;
    if (!window.B || !B.on || !Array.isArray(B.objs) || !B.objs.length) {
      btn.classList.remove('on', 'boss');
      return;
    }
    btn.classList.add('on');
    if (B.targetObj) {
      var obj = B.objs.find(function(o){ return o.id === B.targetObj; });
      btn.classList.remove('boss');
      btn.textContent = '🎯 ' + (obj ? obj.label : 'OBJEK');
    } else {
      btn.classList.add('boss');
      btn.textContent = '🎯 BOSS (' + B.objs.length + ' OBJEK)';
    }
  }

  NOCTIS.scheduler.every('f1TargetBtn', 250, syncTargetBtn, { runWhileHidden: false });

  // 4) Modal Pilihan Moral Bab 1 (bagi nyala vs ambil semua)
  function askMoralBab1(onDone) {
    var old = document.getElementById('moralOv');
    if (old) old.remove();
    var ov = document.createElement('div');
    ov.id = 'moralOv';
    ov.innerHTML =
      '<div class="mb">' +
        '<h3>MOMEN MORAL • BAB 1</h3>' +
        '<p>Anak-anak goblin menggigil di balik pilar setelah Raja Goblin Kutukan tumbang. Nyala Pertama berdenyut di telapakmu—cukup hangat untuk dibagi.</p>' +
        '<div class="mbtns">' +
          '<button class="btn gold" id="mShare">BAGI NYALA KE ANAK GOBLIN<br><small style="opacity:.85">+150 Gem • +5% Heal Permanen</small></button>' +
          '<button class="btn" id="mTake">AMBIL SEMUA UNTUK SUAR<br><small style="opacity:.8">+1.000 Gold • +6% DMG Permanen</small></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
    ov.querySelector('#mShare').onclick = function() {
      if (window.ST && ST.prog) ST.prog.moralBab1 = 'share';
      if (typeof addGem === 'function') addGem(150);
      try { if (typeof save === 'function') save(); if (typeof notify === 'function') notify('reward', 'NYALA DIBAGI', 'Anak-anak goblin mendapat api hangat (+150 Gem).'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
      ov.remove(); onDone && onDone('share');
    };
    ov.querySelector('#mTake').onclick = function() {
      if (window.ST && ST.prog) ST.prog.moralBab1 = 'take';
      if (typeof addGold === 'function') addGold(1000);
      try { if (typeof save === 'function') save(); if (typeof notify === 'function') notify('info', 'NYALA DIAMBIL PENUH', 'Seluruh energi kembali ke Suar (+1.000 Gold).'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
      ov.remove(); onDone && onDone('take');
    };
  }

  // 5) Hook Battle: Gerbang E Tk.5 (3 Totem Bara), Tk.10 (Penjaga Takhta), Bab 1 (3 Fase)
  if (typeof enterGate === 'function') {
    var _origEnterF1 = enterGate;
    enterGate = function(g) {
      ensureTargetBtn();
      var res = _origEnterF1.apply(this, arguments);
      try {
        if (!window.B || !B.on || !g) return res;
        B.bossShielded = false;
        B._bab1Poison = false;

        // Gerbang E Tk.1: komik pengantar 4 panel sekali
        if (g.gi === 0 && g.tier === 1 && !(ST.prog && ST.prog.seenSeq && ST.prog.seenSeq.e_tk1)) {
          B.paused = true;
          playComic('e_tk1', {}, function(){ if (window.B) B.paused = false; });
        }

        // PR-1.2: Gerbang E Tk.5 — Goblin Dukun Bara + 3 Totem Bara
        if (g.gi === 0 && g.tier === 5) {
          B.bossShielded = true;
          if (bq && bq('bfN')) bq('bfN').textContent = 'Goblin Dukun Bara';
          var w = B.W || 360, gy = B.GY || 260;
          var tHp = Math.max(80, Math.round((B.F ? B.F.max : 600) * 0.14));
          [0.34, 0.52, 0.70].forEach(function(xr, idx){
            NOCTIS.battleExt.addObj({
              id: 'totem_' + (idx + 1),
              kind: 'totem',
              x: Math.round(w * xr),
              y: gy,
              hp: tHp,
              max: tHp,
              col: '#ff6a2a',
              label: 'TOTEM ' + (idx + 1),
              onDestroy: function() {
                try { if (typeof sfx === 'function') sfx('slF'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
                var left = (B.objs || []).length;
                if (left === 0) {
                  B.bossShielded = false;
                  B.targetObj = null;
                  if (B.F) B.F.stun = (B.now || 0) + 2200;
                  if (typeof notify === 'function') notify('quest', 'PERISAI BARA PECAH!', 'Serang Goblin Dukun Bara sekarang!');
                  if (typeof sys === 'function') sys('Semua Totem hancur! Dukun tertegun!', 2200);
                } else if (typeof sys === 'function') {
                  sys('Totem hancur! Tersisa ' + left + ' Totem Bara.', 1800);
                }
              }
            });
          });
          B.targetObj = 'totem_1';
          syncTargetBtn();
          if (typeof sys === 'function') sys('Hancurkan 3 Totem Bara untuk mematahkan perisai Dukun!', 2800);
        }

        // PR-1.3: Gerbang E Tk.10 — Penjaga Takhta Terkutuk (PhaseLock 50%)
        if (g.gi === 0 && g.tier === 10) {
          if (bq && bq('bfN')) bq('bfN').textContent = 'Penjaga Takhta Terkutuk';
          NOCTIS.battleExt.setupPhaseLock([0.5], function(ph){
            if (typeof sys === 'function') sys('Penjaga Takhta Terkutuk: "Di bawah... dia masih lapar!"', 2400);
            try { if (typeof quake === 'function') quake(10, 400); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
          });
        }

        // PR-1.4: Bab 1 — Raja Goblin Kutukan (3 Fase: 100-70% / 70-30% / <30%)
        if (g.mode === 'story' && g.n && g.n.indexOf('Bab 1') !== -1) {
          var gw = B.W || 360, ggy = B.GY || 260;
          var addHp = Math.max(70, Math.round((B.F ? B.F.max : 800) * 0.12));
          [0.36, 0.62].forEach(function(xr, idx){
            NOCTIS.battleExt.addObj({
              id: 'gob_guard_' + (idx + 1),
              kind: 'guard',
              x: Math.round(gw * xr),
              y: ggy,
              hp: addHp,
              max: addHp,
              col: '#46f0a0',
              label: 'PENGAWAL ' + (idx + 1),
              onDestroy: function() {
                if (typeof sys === 'function') sys('Pengawal Goblin tumbang!', 1400);
              }
            });
          });
          B.bossShielded = true;
          NOCTIS.battleExt.setupPhaseLock([0.7, 0.3], function(ph){
            if (ph === 2) {
              B._bab1Poison = true;
              if (typeof sys === 'function') sys('FASE 2 — Mahkota Busuk menyebarkan racun di lantai!', 2600);
              try { if (typeof flash === 'function') flash('#3aff88', 0.28, 350); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
            } else if (ph === 3) {
              B._bab1Poison = true;
              if (typeof sys === 'function') sys('FASE 3 — Arena gelap! Raja Goblin mengamuk!', 2800);
              try { if (typeof flash === 'function') flash('#ff1e3c', 0.35, 450); if (typeof quake === 'function') quake(14, 500); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
            }
          });
          if (typeof sys === 'function') sys('FASE 1 — Kalahkan 2 Pengawal Goblin atau serang Raja!', 2400);
        }
      } catch (e) {
        NOCTIS.logError('f1EnterHook', e);
      }
      return res;
    };
  }

  // Kurangi damage ke Boss 75% saat Perisai Bara aktif (Tk.5) & buka saat pengawal Bab 1 habis
  if (typeof hit === 'function') {
    var _origHitF1 = hit;
    hit = function(base, o) {
      if (window.B && B.on && B.bossShielded && (!B.objs || !B.objs.length)) B.bossShielded = false;
      if (window.B && B.on && B.bossShielded && (!B.targetObj)) {
        return _origHitF1.call(this, base * 0.25, o);
      }
      return _origHitF1.apply(this, arguments);
    };
  }

  // Racun ringan Fase 2/3 Bab 1 (setiap 3.2 detik)
  NOCTIS.scheduler.every('f1PoisonTick', 3200, function() {
    if (!window.B || !B.on || B.over || B.paused || !B._bab1Poison) return;
    if (!window.ST || ST.hp <= 15) return;
    var dmg = Math.max(4, Math.round(maxHp() * 0.035));
    ST.hp = Math.max(1, ST.hp - dmg);
    try { if (typeof num === 'function' && B.P) num('-' + dmg + ' RACUN', B.P.x, B.GY - 60, 'p'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
  }, { runWhileHidden: false });

  // Beri Serpihan Bara & putar komik Tk.5 / Tk.10 setelah menang!
  if (typeof rollLoot === 'function') {
    var _origRlF1 = rollLoot;
    rollLoot = function(gi, grade) {
      var R = _origRlF1.apply(this, arguments);
      try {
        var g = window.B && B.g;
        if (g && g.gi === 0 && g.tier === 5) {
          if (typeof addItem === 'function') addItem('m_bara', 2);
          R.L.push({ ic: 'flame', n: 'Serpihan Bara', v: '+2' });
          setTimeout(function(){ playComic('e_tk5'); }, 1400);
        } else if (g && g.gi === 0 && g.tier === 10) {
          setTimeout(function(){ playComic('e_tk10'); }, 1400);
        }
      } catch (e) { NOCTIS.logError('f1Loot', e); }
      return R;
    };
  }

  // Wrap playChapter(0) supaya memutar komik Bab 1 + Pilihan Moral + Echo #1 dialog!
  if (typeof playChapter === 'function') {
    var _origPlayCh = playChapter;
    playChapter = function(i) {
      if (i === 0) {
        if (window.NOCTIS && NOCTIS.prog) {
          var ck = NOCTIS.prog.isChapterUnlocked(1);
          if (!ck.ok) { if (typeof notify === 'function') notify('error', 'BAB TERKUNCI', ck.why); return; }
        }
        playComic('bab1', {}, function() {
          _origPlayCh(0);
          // Pasang hook moral satu kali ketika Bab 1 menang
          NOCTIS.scheduler.stop('f1Bab1End');
          var _checkEnd = NOCTIS.scheduler.every('f1Bab1End', 600, function() {
            if (window.ST && ST.prog && ST.prog.chapterClear >= 1) {
              NOCTIS.scheduler.stop('f1Bab1End');
              if (!ST.prog.moralBab1) {
                setTimeout(function(){
                  askMoralBab1(function(){
                    if (typeof notify === 'function') notify('quest', 'UJIAN RANK D TERBUKA', 'Buka menu RANK untuk ujian naik ke Rank D!');
                  });
                }, 900);
              }
            }
          });
        });
        return;
      }
      return _origPlayCh(i);
    };
  }

  // 6) PR-1.5: UI Pelacak Tujuh Nyala + Echo + Arsip Komik di Tab CERITA
  if (window.VIEWS && typeof VIEWS.story === 'function') {
    var _origVStory = VIEWS.story;
    VIEWS.story = function() {
      var h = _origVStory();
      var p = (window.ST && ST.prog) || NOCTIS.prog.defaultProg();
      var echo1 = window.ST && ST.echo && ST.echo.echo_crownless;
      var flames = Array.from({ length: 7 }, function(_, i){
        return '<div class="flm ' + (i < p.flameCount ? 'lit' : '') + '">' + (i + 1) + '</div>';
      }).join('');
      var tracker =
        '<div class="flmBox">' +
          '<div class="ft"><span>PELACAK TUJUH NYALA</span><span>' + p.flameCount + '/7 NYALA</span></div>' +
          '<div class="flmRow">' + flames + '</div>' +
          '<div class="flmMeta">' +
            '<span>Embun Fajar: <b>' + p.dewCount + '/7</b></span>' +
            '<span>Ingatan Seo-ah Memudar: <b>' + (p.memoriesLost || 0) + '</b></span>' +
            (p.legacyArchive ? '<span style="color:#ffcf5a">Arsip Save Lama Aktif</span>' : '') +
          '</div>' +
          (echo1 && echo1.unlocked ?
            '<div class="echoRow">' +
              '<div><b style="color:#ffcf5a">ECHO: Raja Tanpa Takhta</b><br><small class="muted">' +
                (echo1.named ? 'Siap dipakai di squad (bukan Bab 1)' : 'Terkunci — ingat nama boss dulu') +
              '</small></div>' +
              (echo1.named ? '<span style="color:#46f0a0;font-weight:700">AKTIF</span>' : '<button class="btn sm gold" id="echoName1">INGAT NAMA</button>') +
            '</div>' : '') +
          '<div class="flmArch">' +
            '<button class="btn sm" data-cmk="prolog">Prolog (9)</button>' +
            '<button class="btn sm" data-cmk="e_tk1">E Tk.1 (4)</button>' +
            '<button class="btn sm" data-cmk="e_tk5">E Tk.5 (5)</button>' +
            '<button class="btn sm" data-cmk="e_tk10">E Tk.10 (6)</button>' +
            '<button class="btn sm" data-cmk="bab1">Bab 1 (16)</button>' +
          '</div>' +
        '</div>';
      var idx = h.indexOf('<div class="stag">');
      return idx > -1 ? h.slice(0, idx) + tracker + h.slice(idx) : tracker + h;
    };
  }

  if (window.BIND && typeof BIND.story === 'function') {
    var _origBStory = BIND.story;
    BIND.story = function() {
      _origBStory();
      document.querySelectorAll('[data-cmk]').forEach(function(b){
        b.onclick = function() { playComic(b.dataset.cmk, { force: true }); };
      });
      var en = document.getElementById('echoName1');
      if (en) {
        en.onclick = function() {
          if (typeof confirmBox === 'function') {
            confirmBox('MENGINGAT NAMA BOSS', '"Raja Tanpa Takhta — ia hanya menunda dingin bagi kaumnya." Namai Echo ini agar dapat dipanggil di luar Bab 1?', function() {
              ST.echo = ST.echo || {};
              ST.echo.echo_crownless = Object.assign({ unlocked: true, uses: 0 }, ST.echo.echo_crownless || {}, { unlocked: true, named: true });
              try { if (typeof save === 'function') save(); if (typeof sfx === 'function') sfx('arise'); if (typeof notify === 'function') notify('quest', 'ECHO BANGKIT', 'Raja Tanpa Takhta siap dipanggil!'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
              if (typeof render === 'function') render(true);
            }, 'INGAT NAMANYA');
          }
        };
      }
    };
  }


  function comicArchHtml(attr) {
    return '<div class="flmArch" style="margin-top:6px">' +
      '<button class="btn sm gold" ' + attr + '="prolog">Prolog (9)</button>' +
      '<button class="btn sm" ' + attr + '="e_tk1">E Tk.1 (4)</button>' +
      '<button class="btn sm" ' + attr + '="e_tk5">E Tk.5 (5)</button>' +
      '<button class="btn sm" ' + attr + '="e_tk10">E Tk.10 (6)</button>' +
      '<button class="btn sm" ' + attr + '="bab1">Bab 1 (16)</button>' +
    '</div>';
  }

  // Akses langsung ARSIP KOMIK VISUAL (40 PANEL) tepat di PALING ATAS PENGATURAN (tanpa scroll!)
  if (window.VIEWS && typeof VIEWS.set === 'function') {
    var _origVSetCmk = VIEWS.set;
    VIEWS.set = function() {
      var h = _origVSetCmk();
      var card = (typeof W === 'function'
        ? W('ARSIP KOMIK VISUAL (40 PANEL)', '<p class="muted" style="font-size:12px;margin-bottom:6px">Buka langsung komik Prolog, Gerbang E, dan Bab 1 kapan saja. Versi aktif: <b>v' + NOCTIS.meta.ver + '</b></p>' + comicArchHtml('data-cmk-set'))
        : '<div class="flmBox"><div class="ft"><span>ARSIP KOMIK VISUAL (40 PANEL)</span><span>v' + NOCTIS.meta.ver + '</span></div>' + comicArchHtml('data-cmk-set') + '</div>');
      return card + h;
    };
  }

  // Arsip Komik Title Screen dikelola satu pintu oleh modul gcomics (v5.6+)
  if (window.BIND && typeof BIND.set === 'function') {
    var _origBSetCmk = BIND.set;
    BIND.set = function() {
      _origBSetCmk();
      document.querySelectorAll('[data-cmk-set]').forEach(function(b){
        b.onclick = function(){ playComic(b.dataset.cmkSet, { force: true }); };
      });
    };
  }


  if (window.BIND && typeof BIND.status === 'function') {
    var _origBStatusCmk = BIND.status;
    BIND.status = function() {
      _origBStatusCmk();
      var bp = document.getElementById('stPlayProlog');
      if (bp) bp.onclick = function(e){ e.stopPropagation(); playComic('prolog', { force: true }); };
    };
  }

  // Ringkas info Tujuh Nyala pada tab STATUS
  if (window.VIEWS && typeof VIEWS.status === 'function') {
    var _origVStatusF1 = VIEWS.status;
    VIEWS.status = function() {
      var h = _origVStatusF1();
      var p = (window.ST && ST.prog) || NOCTIS.prog.defaultProg();
      return h.replace('<div><span>GELAR</span>', '<div><span>TUJUH NYALA</span><b style="color:#ffcf5a">' + p.flameCount + '/7 • Embun ' + p.dewCount + '/7</b></div><div><span>ARSIP KOMIK</span><button class="btn sm gold" id="stPlayProlog" style="padding:3px 9px;font-size:10px">BACA PROLOG</button></div><div><span>GELAR</span>');
    };
  }

  // Ekspos comic reader ke NOCTIS global
  NOCTIS.comic = { play: playComic, data: COMICS, count: function(){ return Object.keys(COMICS).reduce(function(a,k){ return a + (COMICS[k].pages||[]).reduce(function(s,pg){ return s + (pg.p ? pg.p.length : 0); }, 0); }, 0); } };
})();
;

/* === id="noctis-tujuh-nyala-f2" === */
/* =====================================================================
   NOCTIS v5.2 — FASE 2 & FASE 3: BAB 2–8, SEO-AH, 7 ECHO & PEMUDARAN INGATAN
   ===================================================================== */
(function(){
  'use strict';
  if (!window.NOCTIS || !NOCTIS.prog || !NOCTIS.comic) return;

  var rgc = window.rgc || function(k, f, css){
    return '<canvas data-rig="' + k + '" ' + (f ? 'data-flip="1"' : '') + ' style="' + (css || '') + '"></canvas>';
  };

  var svgP = function(inner) {
    return '<svg viewBox="0 0 360 260" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none">' + inner + '</svg>';
  };
  var propBook = svgP(
    '<rect x="120" y="72" width="120" height="128" rx="8" fill="#1f140d" stroke="#ffcc33" stroke-width="3"/>' +
    '<line x1="180" y1="74" x2="180" y2="198" stroke="#ffcc3388" stroke-width="2"/>' +
    '<text x="180" y="138" fill="#ffe08a" font-size="14" font-family="Orbitron,sans-serif" text-anchor="middle" font-weight="900">VII</text>'
  );
  var propTowerSky = svgP(
    '<rect width="360" height="260" fill="#060c1a"/>' +
    '<polygon points="180,192 124,0 236,0" fill="#0b152b" stroke="#3fb6ff" stroke-width="2.5"/>' +
    '<g stroke="#ffcc33" stroke-opacity=".75" stroke-width="2"><line x1="150" y1="42" x2="210" y2="42"/><line x1="160" y1="88" x2="200" y2="88"/><line x1="170" y1="136" x2="190" y2="136"/></g>'
  );
  var propIce = svgP(
    [90,180,270].map(function(x){
      return '<polygon points="'+(x-20)+',200 '+x+',84 '+(x+20)+',200" fill="#4fc3ff44" stroke="#bae6fd" stroke-width="2.5"/>';
    }).join('')
  );
  var propHoles = svgP(
    [82,180,278].map(function(x){
      return '<ellipse cx="'+x+'" cy="196" rx="34" ry="18" fill="#04020a" stroke="#b46bff" stroke-width="3"/>';
    }).join('')
  );
  var propBreath = svgP(
    '<g fill="none" stroke="#46f0a066" stroke-width="3"><path d="M20,160 Q110,120 200,150 T340,130"/><path d="M20,190 Q120,155 210,185 T340,170"/></g>'
  );

  // Daftarkan komik visual Bab 2–8 + 3 Adegan Sela Seo-ah & Yoon So-ra
  var EXTRA_COMICS = {
    seoah_1: {
      title: 'SEO-AH 1 • AKSES RANK B',
      pages: [
        { title: 'SELINGAN I', sub: 'SEO-AH & ARSIP', tag: 'SETELAH BAB 1', col: '#7fd3ff' },
        { lay: 'v3', p: [
          { bg: '#0c1628', h: rgc('player', 0, 'height:96%;width:66%'), say: ['SEO-AH (TELP)', 'Perawat bilang aku bisa pindah ruang isolasi mana kalau kakak sudah Rank B.', 'left:6px;top:6px;max-width:92%', 'thk'] },
          { bg: '#121c2e', h: rgc('player', 0, 'height:94%;width:64%'), say: ['DO-YUN', 'Sebentar lagi. Jangan khawatir.', 'right:6px;top:8px'] },
          { bg: '#0a1220', h: propBook, say: ['YOON SO-RA', 'Tiga berkas penjaga lama menyebut satu nama dicoret: Morgath.', 'left:6px;top:8px;max-width:92%', 'sys'] }
        ]}
      ]
    },
    seoah_2: {
      title: 'SEO-AH 2 • TANGAN YANG GEMETAR',
      pages: [
        { title: 'SELINGAN II', sub: 'SETELAH MORGATH', tag: 'SETELAH BAB 3', col: '#ff4d6a' },
        { lay: 'v2', p: [
          { bg: '#1c1816', cls: 'sepia', h: rgc('player', 0, 'height:94%;width:64%'), say: ['SEO-AH', 'Tangan kakak gemetar. Buku resepnya... diambil?', 'left:6px;top:8px;max-width:90%', 'thk'] },
          { bg: '#0b1324', h: propTowerSky, say: ['SEO-AH', 'Di mimpiku ada suara memanggil namamu dari menara tinggi.', 'left:6px;top:8px;max-width:92%', 'thk'] }
        ]}
      ]
    },
    seoah_3: {
      title: 'SEO-AH 3 • INGATAN YANG MEMUDAR',
      pages: [
        { title: 'SELINGAN III', sub: 'DETAIL YANG HILANG', tag: 'MENJELANG BAB 6', col: '#ffcc33' },
        { lay: 'v2', p: [
          { bg: '#14141e', cls: 'sepia', h: rgc('player', 0, 'height:96%;width:64%'), say: ['DO-YUN', 'Kenapa warna baju Seo-ah di ingatanku menghilang?', 'left:6px;top:8px;max-width:90%', 'thk'] },
          { bg: '#090e1c', h: propBook, say: ['SEO-AH (PESAN)', 'Kalau aku harus ditukar nyawa siapa pun di gerbang itu, aku menolak.', 'left:6px;top:8px;max-width:92%', 'thk'] }
        ]}
      ]
    },
    bab2: {
      title: 'BAB 2 • LORONG YANG BERNAPAS',
      pages: [
        { title: 'BAB 2', sub: 'LORONG YANG BERNAPAS', tag: 'NYALA KEDUA', col: '#46f0a0' },
        { lay: 't3', p: [
          { bg: '#071412', h: propBreath + rgc('wolf', 1, 'height:98%;width:72%'), cap: ['Terowongan bergetar seperti paru-paru raksasa.'] },
          { bg: '#081816', cls: 'spd', h: rgc('player', 0, 'height:96%;width:66%'), say: ['ORACLE', 'Baca embusan debu & pindah zona KIRI / TENGAH / KANAN!', 'left:4px;top:6px;max-width:92%', 'sys'] },
          { bg: '#0a201b', h: rgc('wolf', 1, 'height:106%;width:78%'), say: ['PENJAGA AMBANG', 'Kau mendengar napas di batu... bukan?', 'left:4px;top:6px', 'vil'] }
        ]}
      ]
    },
    bab3: {
      title: 'BAB 3 • SUMUR INGATAN',
      pages: [
        { title: 'BAB 3', sub: 'SUMUR INGATAN', tag: 'KEMUNCULAN MORGATH', col: '#4fc3ff' },
        { lay: 'q4', p: [
          { bg: '#061424', h: rgc('kasaka', 1, 'height:96%;width:72%'), say: ['ORACLE', 'Air di sumur ini menyimpan suara. Pecahkan ilusi sebelum menyerang Vipera!', 'left:4px;top:6px;max-width:92%', 'sys'] },
          { bg: '#160d18', cls: 'sepia', h: rgc('player', 0, 'height:94%;width:66%'), say: ['ILUSI SEO-AH', 'Kenapa kau baru datang sekarang, Kak? Aku kedinginan...', 'left:4px;top:6px;max-width:92%', 'thk'] },
          { bg: '#12100a', h: propBook, say: ['DO-YUN', 'Buku Resep Tujuh Bahan... Embun Fajar?! Kenapa ada nama ayah di sini?', 'left:4px;top:6px;max-width:92%'] },
          { bg: '#091a2e', cls: 'spd', h: rgc('player', 0, 'height:98%;width:68%'), sfx: ['KRAK!', 'right:6px;top:6px', '#4fc3ff'], cap: ['Ilusi pecah bagai kaca biru.'], s: 'slF' }
        ]},
        { lay: 'q4', p: [
          { bg: 'radial-gradient(circle,#300510,#040102 75%)', h: evilEye('78%', '#ff1e3c'), cap: ['Langit-langit sumur mendadak bisu. Hawa dingin menekan dada.'], s: 'siren', v: [180] },
          { bg: 'radial-gradient(circle,#4a0612,#050102 75%)', cls: 'red shk', h: rgc('morgrath', 1, 'height:122%;width:86%;bottom:-14%'), say: ['MORGATH', 'Hiduplah dengan rasa takut sampai kau tahu siapa yang kau beri makan!', 'left:4px;top:6px;max-width:92%', 'vil'], v: [220] },
          { bg: '#0a1426', cls: 'spd', h: rgc('player', 0, 'height:98%;width:68%'), say: ['DO-YUN', 'Morgath! Berhenti bicara teka-teki—jawab siapa yang membuka gerbang ini!', 'right:4px;top:6px;max-width:90%'] },
          { bg: 'radial-gradient(circle,#1e293b,#03050a 75%)', h: propBook, say: ['ORACLE', 'Anomali kabur. Ingatan ketiga mulai memudar... lanjutkan ke Takhta Merah.', 'left:4px;top:6px;max-width:92%', 'sys'], s: 'gong' }
        ]}
      ]
    },
    bab4: {
      title: 'BAB 4 • TAKHTA MERAH VARGO',
      pages: [
        { title: 'BAB 4', sub: 'TAKHTA MERAH VARGO', tag: 'DUEL KEHORMATAN', col: '#ff4d6a' },
        { lay: 'v2', p: [
          { bg: 'radial-gradient(circle,#400a14,#060204 75%)', h: rgc('sh_igris', 1, 'height:106%;width:72%'), say: ['VARGO', 'Tidak ada bayangan dan tidak ada trik. Angkat pedangmu!', 'left:6px;top:8px;max-width:90%', 'vil'], s: 'gong' },
          { bg: '#0c1628', cls: 'spd', h: rgc('player', 0, 'height:98%;width:68%'), say: ['DO-YUN', 'Ajari aku berdiri tanpa bersembunyi!', 'right:6px;top:8px'] }
        ]}
      ]
    },
    bab5: {
      title: 'BAB 5 • MENARA TANPA PUNCAK',
      pages: [
        { title: 'BAB 5', sub: 'MENARA ABU', tag: 'PLATFORM RUNTUH', col: '#b46bff' },
        { lay: 'v2', p: [
          { bg: 'radial-gradient(circle,#2c0c42,#06020a 75%)', h: rgc('baran', 1, 'height:104%;width:74%'), say: ['BARZUL', 'Ini bukan gerbang. Ini Menara yang kau bantu bangun kembali!', 'left:6px;top:8px;max-width:92%', 'vil'] },
          { bg: '#080e1c', cls: 'shk', h: propTowerSky + rgc('player', 0, 'height:90%;width:60%'), say: ['ORACLE', 'Lantai tidak stabil. Pindah ke platform aman!', 'left:6px;top:8px', 'sys'] }
        ]}
      ]
    },
    bab6: {
      title: 'BAB 6 • REGU YANG TERKUBUR',
      pages: [
        { title: 'BAB 6', sub: 'REGU YANG TERKUBUR', tag: 'MORGATH KE-2', col: '#38bdf8' },
        { lay: 't3', p: [
          { bg: '#061a2c', h: propIce + rgc('frost', 1, 'height:100%;width:72%'), say: ['ORACLE', 'Hancurkan Kristal Es atau cairkan Hunter Beku!', 'left:4px;top:6px;max-width:92%', 'sys'] },
          { bg: '#081826', cls: 'spd', h: rgc('player', 0, 'height:96%;width:66%'), say: ['DO-YUN', 'Sekarang kau berdarah, Morgath!', 'right:4px;top:6px'] },
          { bg: 'radial-gradient(circle,#4a0814,#060204 75%)', cls: 'red', h: rgc('morgrath', 1, 'height:118%;width:82%'), say: ['MORGATH', 'Dua nyala lagi. Tanyakan pada Oracle siapa yang kau bebaskan.', 'left:4px;top:6px;max-width:92%', 'vil'] }
        ]}
      ]
    },
    bab7: {
      title: 'BAB 7 • NYALA DI BAWAH KARANG',
      pages: [
        { title: 'BAB 7', sub: 'PULAU KARANG KABUT', tag: 'NYALA KETUJUH', col: '#ffcc33' },
        { lay: 'v2', p: [
          { bg: '#0d091c', h: propHoles + rgc('antqueen', 1, 'height:102%;width:74%'), say: ['YOON SO-RA', 'Tutup 3 Lubang Sarang sebelum kawanan membanjiri arena!', 'left:6px;top:8px;max-width:92%', 'sys'] },
          { bg: '#160a16', h: rgc('morgrath', 1, 'height:104%;width:70%'), say: ['MORGATH', 'Biar kupotong jalur belakangnya—atau kau mau sendiri?', 'left:6px;top:8px;max-width:92%', 'vil'] }
        ]}
      ]
    },
    bab8: {
      title: 'BAB 8 • PEMBUKA GERBANG',
      pages: [
        { title: 'BAB 8', sub: 'PEMBUKA GERBANG', tag: 'MENARA FAJAR TERBUKA', col: '#ffcf5a' },
        { lay: 'q4', p: [
          { bg: '#050a18', h: propTowerSky, cap: ['Awan di atas Seoul terbelah tanpa hujan. Menara raksasa terbalik muncul perlahan.'], s: 'gong' },
          { bg: 'radial-gradient(circle,#382a08,#03050a 75%)', h: propBook, cap: ['Tujuh nyala yang kau kumpulkan melayang keluar dari Suar—membentuk satu kunci cahaya.'] },
          { bg: 'radial-gradient(circle,#1e3a8a,#03050a 75%)', cls: 'flash', h: rgc('oraclesil', 1, 'height:112%;width:76%'), say: ['ORACLE', 'Seluruh nyala telah kembali. Terima kasih, Pembuka Gerbang.', 'left:4px;top:6px;max-width:92%', 'sys'], s: 'siren' },
          { bg: '#0a1224', cls: 'shk', h: rgc('player', 0, 'height:96%;width:66%'), say: ['DO-YUN', 'Tunggu... kau tidak sedang menyegelnya. Kau sedang MEMBUKANYA?!', 'left:4px;top:6px;max-width:92%'] }
        ]},
        { lay: 't3', p: [
          { bg: 'radial-gradient(circle,#3d0814,#040206 75%)', cls: 'red', h: rgc('morgrath', 1, 'height:116%;width:78%'), say: ['MORGATH', 'Tujuh Nyala bukan segel—itu KUNCI. Dan sejak awal, aku mencoba menghentikanmu.', 'left:4px;top:6px;max-width:92%', 'vil'], s: 'arise', v: [200] },
          { bg: '#0c1020', cls: 'sepia', h: evilEye('70%', '#ffcf5a'), cap: ['Di puncak awan, sesuatu yang tidur sejak Fajar pertama mulai bernapas.'] },
          { bg: 'linear-gradient(#09182c,#020408)', cls: 'spd', h: rgc('player', 0, 'height:100%;width:72%'), say: ['DO-YUN', 'Kalau aku yang membukanya... aku juga yang akan memanjat dan menutupnya!', 'right:4px;top:6px;max-width:90%'] }
        ]}
      ]
    }
  };
  for (var k in EXTRA_COMICS) NOCTIS.comic.data[k] = EXTRA_COMICS[k];

  // Bar 3-zona HP untuk Bab 2 & Bab 5
  function ensureZoneBar() {
    var zb = document.getElementById('zoneBar');
    if (!zb) {
      zb = document.createElement('div');
      zb.id = 'zoneBar';
      zb.innerHTML = [0,1,2].map(function(i){
        return '<button data-zn="' + i + '">' + ['KIRI','TENGAH','KANAN'][i] + '</button>';
      }).join('');
      zb.querySelectorAll('[data-zn]').forEach(function(b){
        b.onclick = function(e) {
          e.stopPropagation();
          var nz = +b.dataset.zn;
          NOCTIS.battleExt.setZone(nz);
          try { if (typeof sfx === 'function') sfx('dodge'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
          syncZoneBar();
        };
      });
      document.body.appendChild(zb);
    }
    return zb;
  }

  function syncZoneBar() {
    if (!window.B || !B.on || !B._zoneMode) { var _zb0 = document.getElementById('zoneBar'); if (_zb0 && _zb0.classList.contains('on')) _zb0.classList.remove('on'); return; }
    var zb = document.getElementById('zoneBar');
    if (!zb) return;
    if (!window.B || !B.on || !B._zoneMode || !Array.isArray(B.zones)) {
      zb.classList.remove('on');
      return;
    }
    zb.classList.add('on');
    zb.querySelectorAll('[data-zn]').forEach(function(b){
      var i = +b.dataset.zn, z = B.zones[i] || { active: true, hazard: null };
      b.classList.toggle('act', B.zone === i);
      b.classList.toggle('warn', z.hazard === 'warn');
      b.classList.toggle('off', !z.active);
      b.textContent = !z.active ? 'RUNTUH' : (z.hazard === 'warn' ? '⚠ ' + ['KIRI','TENGAH','KANAN'][i] : ['KIRI','TENGAH','KANAN'][i]);
    });
  }
  NOCTIS.scheduler.every('f2ZoneBar', 220, syncZoneBar, { runWhileHidden: false });

  // Serangan zona berkala (Bab 2 embusan dinding / Bab 5 platform runtuh)
  NOCTIS.scheduler.every('f2ZoneHazard', 3600, function() {
    if (!window.B || !B.on || B.over || B.paused || !B._zoneMode || !Array.isArray(B.zones)) return;
    var active = [0,1,2].filter(function(i){ return B.zones[i].active; });
    if (!active.length) return;
    var pick = active[Math.floor(Math.random() * active.length)];
    B.zones.forEach(function(z){ z.hazard = null; });
    B.zones[pick].hazard = 'warn';
    syncZoneBar();
    setTimeout(function() {
      if (!window.B || !B.on || B.over || !B._zoneMode) return;
      if (B.zone === pick && window.ST) {
        var dmg = Math.max(6, Math.round(maxHp() * 0.08));
        ST.hp = Math.max(1, ST.hp - dmg);
        try { if (typeof num === 'function' && B.P) num('-' + dmg + ' ZONA', B.P.x, B.GY - 60, 'p'); if (typeof quake === 'function') quake(7, 220); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
      } else {
        try { if (typeof sys === 'function') sys('Hindar zona berhasil!', 1000); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
      }
      B.zones[pick].hazard = null;
      if (B._zoneMode === 'crumble' && active.length > 2) B.zones[pick].active = false;
      syncZoneBar();
    }, 1500);
  }, { runWhileHidden: false });

  // Block Squad calls during Bab 4 honor duel!
  if (typeof doShadow === 'function') {
    var _origDSF2 = doShadow;
    doShadow = function() {
      if (window.B && B.on && B.honorDuel) {
        try { if (typeof sys === 'function') sys('DUEL KEHORMATAN: Pasukan tidak boleh dipanggil!', 1800); if (typeof sfx === 'function') sfx('denied'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
        return;
      }
      return _origDSF2.apply(this, arguments);
    };
  }

  // Hook mekanik unik Bab 2–7 di enterGate
  if (typeof enterGate === 'function') {
    var _origEnterF2 = enterGate;
    enterGate = function(g) {
      ensureZoneBar();
      var res = _origEnterF2.apply(this, arguments);
      try {
        if (!window.B || !B.on || !g || g.mode !== 'story' || !g.n) return res;
        B._zoneMode = null; B.honorDuel = false;
        var w = B.W || 360, gy = B.GY || 260, bmax = (B.F ? B.F.max : 1000);

        if (g.n.indexOf('Bab 2') !== -1) {
          B._zoneMode = 'breath';
          NOCTIS.battleExt.setupPhaseLock([0.7, 0.3], function(){ try { sys('Penjaga Ambang menghembuskan debu dari dinding!', 2200); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)} });
          syncZoneBar();
        } else if (g.n.indexOf('Bab 3') !== -1) {
          B.bossShielded = true;
          [0.34, 0.64].forEach(function(xr, idx){
            NOCTIS.battleExt.addObj({
              id: 'ilusi_' + (idx + 1), kind: 'illusion', x: Math.round(w * xr), y: gy,
              hp: Math.max(90, Math.round(bmax * 0.13)), max: Math.max(90, Math.round(bmax * 0.13)),
              col: '#4fc3ff', label: 'ILUSI ' + (idx + 1),
              onDestroy: function() {
                if (!(B.objs || []).length) { B.bossShielded = false; try { sys('Ilusi pecah! Serang Vipera Ingatan!', 2000); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)} }
              }
            });
          });
          B.targetObj = 'ilusi_1';
          NOCTIS.battleExt.setupPhaseLock([0.7, 0.35], function(){ try { sys('Sumur Ingatan bergetar! Waspadai pantulan ilusi.', 2200); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)} });
        } else if (g.n.indexOf('Bab 4') !== -1) {
          B.honorDuel = true;
          NOCTIS.battleExt.setupPhaseLock([0.65, 0.3], function(){ try { sys('VARGO: "Baca ayunan bahuku!"', 2200); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)} });
          try { sys('DUEL KEHORMATAN: Squad dinonaktifkan. Fokus Parry & Dodge!', 2600); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
        } else if (g.n.indexOf('Bab 5') !== -1) {
          B._zoneMode = 'crumble';
          NOCTIS.battleExt.setupPhaseLock([0.7, 0.3], function(){ try { sys('Platform Menara Abu mulai runtuh!', 2200); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)} });
          syncZoneBar();
        } else if (g.n.indexOf('Bab 6') !== -1) {
          B.bossShielded = true;
          NOCTIS.battleExt.addObj({
            id: 'ice_crystal', kind: 'crystal', x: Math.round(w * 0.34), y: gy,
            hp: Math.max(110, Math.round(bmax * 0.16)), max: Math.max(110, Math.round(bmax * 0.16)),
            col: '#38bdf8', label: 'KRISTAL ES',
            onDestroy: function() {
              B.bossShielded = false;
              if (ST.prog) ST.prog.moralBab6 = 'break';
              try { sys('Kristal pecah! Zirah Raksasa Es runtuh!', 2200); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
            }
          });
          NOCTIS.battleExt.addObj({
            id: 'frozen_hunter', kind: 'hunter', x: Math.round(w * 0.64), y: gy,
            hp: Math.max(90, Math.round(bmax * 0.12)), max: Math.max(90, Math.round(bmax * 0.12)),
            col: '#46f0a0', label: 'HUNTER BEKU',
            onDestroy: function() {
              B.bossShielded = false;
              if (ST.prog) ST.prog.moralBab6 = 'free';
              ST.hp = Math.min(maxHp(), ST.hp + Math.round(maxHp() * 0.25));
              try { sys('Hunter bebas! HP pulih +25% & perisai terbuka!', 2200); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
            }
          });
          B.targetObj = 'ice_crystal';
          NOCTIS.battleExt.setupPhaseLock([0.7, 0.3], function(){ try { sys('Raksasa Es mengamuk di badai salju!', 2200); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)} });
        } else if (g.n.indexOf('Bab 7') !== -1) {
          B.bossShielded = true;
          [0.30, 0.52, 0.72].forEach(function(xr, idx){
            NOCTIS.battleExt.addObj({
              id: 'hive_' + (idx + 1), kind: 'hive', x: Math.round(w * xr), y: gy,
              hp: Math.max(100, Math.round(bmax * 0.13)), max: Math.max(100, Math.round(bmax * 0.13)),
              col: '#b46bff', label: 'SARANG ' + (idx + 1),
              onDestroy: function() {
                if (!(B.objs || []).length) {
                  B.bossShielded = false;
                  try { sys('3 Lubang Sarang tertutup! Serang Ratu Kawanan!', 2200); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
                }
              }
            });
          });
          B.targetObj = 'hive_1';
          NOCTIS.battleExt.setupPhaseLock([0.7, 0.3], function(){ try { sys('Kawanan mengamuk dari dalam karang!', 2200); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)} });
        }
      } catch (e) { NOCTIS.logError('f2EnterHook', e); }
      return res;
    };
  }

  // Hook playChapter(1..7) untuk komik visual + Bab 8 twist langsung + adegan sela Seo-ah + memoriesLost!
  if (typeof playChapter === 'function') {
    var _origPlayChF2 = playChapter;
    playChapter = function(i) {
      if (i === 7) {
        if (window.NOCTIS && NOCTIS.prog) {
          var ck8 = NOCTIS.prog.isChapterUnlocked(8);
          if (!ck8.ok) { if (typeof notify === 'function') notify('error', 'BAB 8 TERKUNCI', ck8.why); return; }
        }
        NOCTIS.comic.play('bab8', { force: true }, function() {
          if (ST.prog) {
            ST.prog.chapterClear = 8;
            ST.story = 8;
            }
          if (typeof addItem === 'function') addItem('m_awk', 2);
          if (typeof addExp === 'function') addExp(1500);
          if (typeof addGem === 'function') addGem(2000);
          try { save(); notify('quest', 'MENARA FAJAR TERBUKA', 'Bab 8 selesai! +2 Batu Kebangkitan, +1.500 EXP & tab MENARA terbuka.'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
          if (typeof render === 'function') render(true);
        });
        return;
      }
      if (i >= 1 && i <= 6) {
        if (window.NOCTIS && NOCTIS.prog) {
          var cki = NOCTIS.prog.isChapterUnlocked(i + 1);
          if (!cki.ok) { if (typeof notify === 'function') notify('error', 'BAB TERKUNCI', cki.why); return; }
        }
        var seqKey = 'bab' + (i + 1);
        NOCTIS.comic.play(seqKey, {}, function() {
          _origPlayChF2(i);
          var tickId = 'f2ChEnd_' + i;
          NOCTIS.scheduler.stop(tickId);
          NOCTIS.scheduler.every(tickId, 800, function() {
            if (window.ST && ST.prog && ST.prog.chapterClear >= i + 1) {
              NOCTIS.scheduler.stop(tickId);
              ST.prog.memoriesLost = Math.min(7, Math.max(ST.prog.memoriesLost || 0, i));
              try { save(); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
              if (i === 2) setTimeout(function(){ NOCTIS.comic.play('seoah_2'); }, 1200);
              if (i === 4) setTimeout(function(){ NOCTIS.comic.play('seoah_3'); }, 1200);
            }
          });
        });
        return;
      }
      return _origPlayChF2(i);
    };
  }

  // Trigger Adegan Sela Seo-ah #1 usai Bab 1 selesai (setelah moral)
  NOCTIS.scheduler.every('f2Seoah1', 1500, function() {
    if (window.ST && ST.prog && ST.prog.chapterClear >= 1 && ST.prog.moralBab1 && !(ST.prog.seenSeq && ST.prog.seenSeq.seoah_1)) {
      NOCTIS.scheduler.stop('f2Seoah1');
      setTimeout(function(){ NOCTIS.comic.play('seoah_1'); }, 900);
    }
  }, { runWhileHidden: false });

  // Tambahkan tombol Arsip Komik Bab 2–8 + Seo-ah 1–3 ke PENGATURAN & CERITA!
  var ALL_BUTTONS = [
    ['prolog', 'Prolog (9)', 'gold'], ['e_tk1', 'E Tk.1', ''], ['e_tk5', 'E Tk.5', ''], ['e_tk10', 'E Tk.10', ''],
    ['bab1', 'Bab 1', ''], ['seoah_1', 'Seo-ah 1', ''], ['bab2', 'Bab 2', ''], ['bab3', 'Bab 3', ''],
    ['seoah_2', 'Seo-ah 2', ''], ['bab4', 'Bab 4', ''], ['bab5', 'Bab 5', ''], ['seoah_3', 'Seo-ah 3', ''],
    ['bab6', 'Bab 6', ''], ['bab7', 'Bab 7', ''], ['bab8', 'Bab 8', 'gold']
  ];
  function buildAllArchHtml(attr) {
    return '<div class="flmArch" style="margin-top:6px">' + ALL_BUTTONS.map(function(b){
      return '<button class="btn sm ' + b[2] + '" ' + attr + '="' + b[0] + '">' + b[1] + '</button>';
    }).join('') + '</div>';
  }

  if (window.VIEWS && typeof VIEWS.set === 'function') {
    var _origVSetF2 = VIEWS.set;
    VIEWS.set = function() {
      return _origVSetF2()
        .replace('ARSIP KOMIK VISUAL (40 PANEL)', 'ARSIP KOMIK VISUAL (15 KOLEKSI)')
        .replace('Buka langsung komik Prolog, Gerbang E, dan Bab 1 kapan saja.', 'Buka langsung komik Prolog, Gerbang E, Bab 1–8, dan Seo-ah 1–3 kapan saja.')
        .replace(
          /<div class="flmArch" style="margin-top:6px">[\s\S]*?<\/div>/,
          buildAllArchHtml('data-cmk-set')
        );
    };
  }

  // Arsip Komik Title Screen disatukan di gcomics (tanpa tumpukan setTimeout)

  // Full 7-Echo list di tab CERITA
  if (window.VIEWS && typeof VIEWS.story === 'function') {
    var _origVStoryF2 = VIEWS.story;
    VIEWS.story = function() {
      var h = _origVStoryF2();
      var ech = (window.ST && ST.echo) || {};
      var list = NOCTIS.prog.CHAPTERS.filter(function(c){ return c.echoId && ech[c.echoId] && ech[c.echoId].unlocked && c.id > 1; });
      if (!list.length) return h;
      var htmlE = '<div class="echoGrid">' + list.map(function(c){
        var e = ech[c.echoId];
        return '<div class="echoRow"><div><b style="color:#ffcf5a">ECHO: ' + NOCTIS.escHtml(c.echoName) + '</b><br><small class="muted">' +
          (e.named ? 'Siap dipakai di squad (bukan Bab ' + c.id + ')' : 'Terkunci — ingat nama boss dulu') +
          '</small></div>' + (e.named ? '<span style="color:#46f0a0;font-weight:700">AKTIF</span>' : '<button class="btn sm gold" data-enm="' + c.echoId + '">INGAT</button>') + '</div>';
      }).join('') + '</div>';
      var p = h.indexOf('<div class="flmArch">');
      return p > -1 ? h.slice(0, p) + htmlE + h.slice(p) : h;
    };
  }
  if (window.BIND && typeof BIND.story === 'function') {
    var _origBStoryF2 = BIND.story;
    BIND.story = function() {
      _origBStoryF2();
      document.querySelectorAll('[data-enm]').forEach(function(b){
        b.onclick = function() {
          var id = b.dataset.enm;
          ST.echo = ST.echo || {};
          ST.echo[id] = Object.assign({ unlocked: true, uses: 0 }, ST.echo[id] || {}, { unlocked: true, named: true });
          try { save(); sfx('arise'); notify('quest', 'ECHO BANGKIT', 'Echo baru siap dipanggil!'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
          render(true);
        };
      });
    };
  }
})();
;

/* === id="noctis-tujuh-nyala-f4" === */
/* =====================================================================
   NOCTIS v5.3 FINAL — FASE 4, 5 & 6
   - Fase 4: Uji Formasi (ganti PVP Kelam), Peta Berantai Cerita,
             Rekor Pribadi Rank, Lore Gerbang Merah -> Menara Fajar
   - Fase 5: Menara Fajar L1–100 (Echo Penjaga, Ruang Ingatan,
             Boss Legenda L50/L60 + bebas lewat Segel Suar,
             Oracle Rusak L61–80, Morgath L99, Nyx-Ra L100 + 2 Ending)
   - Fase 6: Kalibrasi Balance TTK & Arsip 19 Koleksi Komik Visual
   ===================================================================== */
(function(){
  'use strict';
  if (!window.NOCTIS || !NOCTIS.prog || !NOCTIS.comic) return;

  var rgc = window.rgc || function(k, f, css){
    return '<canvas data-rig="' + k + '" ' + (f ? 'data-flip="1"' : '') + ' style="' + (css || '') + '"></canvas>';
  };
  var svgP = function(inner) {
    return '<svg viewBox="0 0 360 260" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none">' + inner + '</svg>';
  };
  var propSeal = svgP(
    '<circle cx="180" cy="130" r="78" fill="none" stroke="#ffcf5a" stroke-width="3" stroke-dasharray="10 6"/>' +
    '<circle cx="180" cy="130" r="46" fill="#ffcf5a18" stroke="#7fd3ff" stroke-width="2"/>' +
    '<text x="180" y="138" fill="#ffe08a" font-size="18" font-family="Orbitron,sans-serif" text-anchor="middle" font-weight="900">VII</text>'
  );
  var propDawn = svgP(
    '<rect width="360" height="260" fill="#070d1f"/>' +
    '<radialGradient id="dwnG" cx="50%" cy="60%" r="60%"><stop offset="0%" stop-color="#ffcc33"/><stop offset="55%" stop-color="#ff6b3555"/><stop offset="100%" stop-color="#050814" stop-opacity="0"/></radialGradient>' +
    '<rect width="360" height="260" fill="url(#dwnG)"/>' +
    '<line x1="0" y1="186" x2="360" y2="186" stroke="#ffe08a88" stroke-width="2"/>'
  );
  var propDoor99 = svgP(
    '<rect x="115" y="42" width="130" height="190" rx="8" fill="#12060c" stroke="#ff4d6a" stroke-width="3"/>' +
    '<line x1="180" y1="42" x2="180" y2="232" stroke="#ff4d6a88" stroke-width="2"/>' +
    '<text x="180" y="140" fill="#ff4d6a" font-size="15" font-family="Orbitron,sans-serif" text-anchor="middle" font-weight="900">L99</text>'
  );

  // Komik visual Menara L99, L100 Nyx-Ra, Ending A, dan Ending B
  var END_COMICS = {
    tw_99: {
      title: 'MENARA L99 • PENJAGA PINTU TERAKHIR',
      pages: [
        { title: 'LANTAI 99', sub: 'TUBUH MENARA', tag: 'MORGATH', col: '#ff4d6a' },
        { lay: 'q4', p: [
          { bg: '#16060d', h: propDoor99, cap: ['Satu pintu baja hitam memisahkan langit terbakar dari puncak Menara.'] },
          { bg: 'radial-gradient(circle,#320612,#050204 75%)', h: rgc('morgrath', 1, 'height:112%;width:78%'), say: ['MORGATH', 'Aku berdiri di sini sembilan puluh sembilan lantai lamanya, menunggu seseorang yang tidak menyerah.', 'left:4px;top:6px;max-width:92%', 'vil'], s: 'gong' },
          { bg: '#0c101c', cls: 'sepia', h: propSeal, cap: ['Segel lama retak oleh waktu. Bukan karena kebencian—Morgath hanya sudah kehabisan tenaga.'] },
          { bg: 'radial-gradient(circle,#4a0614,#060204 75%)', cls: 'red', h: rgc('morgrath', 1, 'height:118%;width:82%'), say: ['MORGATH', 'Aku bukan musuhmu hari ini, Do-yun. Tunjukkan kalau kau sanggup menutup apa yang kubiarkan terbuka.', 'left:4px;top:6px;max-width:92%', 'vil'] }
        ]},
        { lay: 't3', p: [
          { bg: 'linear-gradient(#120610,#040206)', cls: 'shk', h: evilEye('72%', '#ff4d6a'), sfx: ['CLANG!', 'right:6px;top:6px', '#ffcf5a'], cap: ['Gelombang merah dan biru membelah lantai baja.'], v: [180] },
          { bg: '#0b1428', cls: 'spd', h: rgc('player', 0, 'height:96%;width:68%'), say: ['DO-YUN', 'Minggir, Morgath. Biar aku yang memikul sisanya di Lantai 100.', 'right:4px;top:6px;max-width:90%'] },
          { bg: 'radial-gradient(circle,#4c125e,#040208 75%)', cls: 'flash', h: propDoor99, cap: ['Pintu terakhir bergetar. Cahaya keemasan merembes dari celahnya.'], s: 'arise' }
        ]}
      ]
    },
    tw_100: {
      title: 'MENARA L100 • NYX-RA',
      pages: [
        { title: 'PUNCAK MENARA', sub: 'YANG TIDUR DI BALIK FAJAR', tag: 'NYX-RA • L100', col: '#ffcc33' },
        { lay: 'q4', p: [
          { bg: '#060814', h: propSeal, cap: ['Tujuh nyala berputar cepat di sekitar singgasana cahaya terbalik.'] },
          { bg: 'radial-gradient(circle,#3b1d6e,#05030d 75%)', cls: 'flash', h: rgc('oraclesil', 1, 'height:114%;width:78%'), say: ['ORACLE', '[KONEKSI TERPUTUS... SINKRONISASI GAGAL — SELAMAT TINGGAL]', 'left:4px;top:6px;max-width:92%', 'sys'], s: 'siren' },
          { bg: 'radial-gradient(circle,#260836,#040108 75%)', h: evilEye('82%', '#ffcf5a'), cap: ['Sepasang mata emas-ungu membuka perlahan di balik kabut fajar.'], s: 'gong', v: [200] },
          { bg: 'radial-gradient(circle,#4c125e,#040208 75%)', cls: 'red shk', h: rgc('baran', 1, 'height:112%;width:80%'), say: ['NYX-RA', 'Tujuh nyala telah membangunkanku. Serahkan tubuhmu, Pembuka Gerbang.', 'left:4px;top:6px;max-width:92%', 'vil'], s: 'arise', v: [240] }
        ]},
        { lay: 'q4', p: [
          { bg: '#0e1424', cls: 'sepia', h: propDawn, say: ['SEO-AH (V.O.)', 'Kak... kalau kau dengar suaraku, jangan lupa jalan pulang.', 'left:4px;top:6px;max-width:92%', 'thk'] },
          { bg: 'radial-gradient(circle,#40220a,#060408 75%)', h: propSeal, cap: ['Satu Embun Fajar terakhir masih bergetar hangat di saku dada Do-yun.'] },
          { bg: '#0c162c', cls: 'spd', h: rgc('player', 0, 'height:98%;width:68%'), say: ['DO-YUN', 'Aku tidak datang sebagai wadah. Aku datang untuk menutup pintumu—selamanya!', 'right:4px;top:6px;max-width:90%'] },
          { bg: 'radial-gradient(circle,#ffcf5a,#3b1d6e 55%,#040208 90%)', cls: 'flash shk', h: rgc('baran', 1, 'height:118%;width:82%'), sfx: ['FAJAR!', 'left:8px;top:8px', '#ffcf5a'], cap: ['Pertarungan terakhir untuk Seoul dimulai.'], s: 'slF', v: [260] }
        ]}
      ]
    },
    ending_a: {
      title: 'ENDING A • SEGEL TUJUH NYALA',
      pages: [
        { title: 'ENDING A', sub: 'PENUTUP FAJAR', tag: 'SEMUA NYALA DISEGEL', col: '#46f0a0' },
        { lay: 'v3', p: [
          { bg: '#09181c', cls: 'flash', h: propSeal, say: ['DO-YUN', 'Seluruh tujuh nyala kembali padam. Tidurlah selamanya, Nyx-Ra.', 'left:6px;top:8px;max-width:92%'], s: 'gong' },
          { bg: '#0d1a2c', h: propDawn, cap: ['Awan terbelah oleh matahari pagi pertama di atas Seoul. Menara Fajar larut jadi abu.'] },
          { bg: '#101c28', h: rgc('player', 0, 'height:94%;width:64%'), say: ['SEO-AH', 'Kak... udara pagi ini hangat sekali. Kita pulang, ya?', 'left:6px;top:8px;max-width:92%', 'thk'] }
        ]}
      ]
    },
    ending_b: {
      title: 'ENDING B • SATU EMBUN UNTUK SEO-AH',
      pages: [
        { title: 'ENDING B', sub: 'PENJAGA PINTU', tag: 'JANJI YANG DITEPATI', col: '#ffcf5a' },
        { lay: 'v3', p: [
          { bg: '#1c1408', h: propDawn, say: ['DO-YUN', 'Ambil Embun Fajar terakhir ini, Seo-ah. Hiduplah tanpa ruang isolasi lagi.', 'left:6px;top:8px;max-width:92%'], s: 'arise' },
          { bg: '#160812', h: propDoor99, cap: ['Pintu Menara kembali menutup—dengan Kang Do-yun berdiri di sisi dalam sebagai penjaga baru.'] },
          { bg: '#10182a', h: rgc('player', 0, 'height:94%;width:64%'), say: ['DO-YUN', 'Jangan khawatir. Selama aku di sini, fajar akan tetap sampai ke kamarmu.', 'left:6px;top:8px;max-width:92%', 'thk'] }
        ]}
      ]
    }
  };
  for (var ek in END_COMICS) NOCTIS.comic.data[ek] = END_COMICS[ek];

  /* =========================================================
     FASE 6 — KALIBRASI BALANCE TTK & REKOR PRIBADI
     ========================================================= */
  NOCTIS.balance = {
    ttkTargets: { kroco: '5–8 dtk', elite: '15–25 dtk', boss: '35–60 dtk' },
    floorLv: function(f) {
      if (f <= 20) return Math.max(16, Math.min(21, 16 + Math.floor(f * 0.25)));
      if (f <= 60) return Math.min(31, 21 + Math.floor((f - 20) * 0.25));
      if (f <= 99) return Math.min(40, 31 + Math.floor((f - 60) * 0.23));
      return 40;
    },
    floorHpK: function(f, isBoss) {
      var base = 1 + f * 0.032;
      if (f >= 41 && f <= 60) base *= 1.12;
      if (f >= 81) base *= 1.2;
      if (f === 99) return 4.8;
      if (f === 100) return 6.2;
      return +(base * (isBoss ? 1.4 : 1)).toFixed(2);
    },
    floorAtkK: function(f) {
      if (f === 100) return 2.95;
      if (f === 99) return 2.7;
      return +(1 + f * 0.017).toFixed(2);
    }
  };

  /* =========================================================
     FASE 4 — UJI FORMASI (MENGGANTIKAN PVP KELAM)
     ========================================================= */
  var FORMASI = [
    {
      id: 'f_mana',
      title: 'Ujian I • Badai Mana',
      mod: 'BADAI MANA',
      desc: 'Lawan menyerang 25% lebih cepat dengan peluang kritis tinggi.',
      powerMul: 0.92,
      enemyAtkMul: 1.18,
      enemyHpMul: 0.92,
      critRate: 0.26,
      units: ['goblin', 'wolf', 'kasaka'],
      rw: [['gold', 25000], ['gem', 200], ['m_core', 3]]
    },
    {
      id: 'f_iron',
      title: 'Ujian II • Zirah Besi',
      mod: 'ZIRAH BESI',
      desc: 'Daya tahan lawan +50% HP; uji konsistensi damage squad.',
      powerMul: 1.05,
      enemyAtkMul: 0.95,
      enemyHpMul: 1.50,
      critRate: 0.12,
      units: ['sh_iron', 'orc', 'sh_iron'],
      rw: [['gold', 60000], ['gem', 350], ['m_book', 2]]
    },
    {
      id: 'f_rush',
      title: 'Ujian III • Serbuan Cepat',
      mod: 'SERBUAN CEPAT',
      desc: 'Empat unit lincah menyerbu beruntun tanpa jeda.',
      powerMul: 1.16,
      enemyAtkMul: 1.12,
      enemyHpMul: 1.05,
      critRate: 0.20,
      units: ['wolf', 'sh_beru', 'kasaka', 'sh_goblin'],
      rw: [['gold', 120000], ['gem', 550], ['m_shess', 3]]
    },
    {
      id: 'f_guard',
      title: 'Ujian IV • Gema Penjaga',
      mod: 'GEMA VETERAN',
      desc: 'Simulasi formasi penjaga Suar Malam terdahulu.',
      powerMul: 1.32,
      enemyAtkMul: 1.20,
      enemyHpMul: 1.35,
      critRate: 0.22,
      units: ['sh_igris', 'sh_tusk', 'baran', 'sh_beru'],
      rw: [['gold', 250000], ['gem', 900], ['m_awk', 2]]
    }
  ];

  function getFormasiClear() {
    ST.prog = ST.prog || {};
    if (!ST.prog.formasiClear || typeof ST.prog.formasiClear !== 'object') ST.prog.formasiClear = {};
    return ST.prog.formasiClear;
  }

  function buildTrialSquad(trial) {
    var me = (typeof mySquad === 'function') ? mySquad() : [{ n: ST.name || 'Do-yun', pow: 60 }];
    var avg = me.reduce(function(s, u){ return s + u.pow; }, 0) / Math.max(1, me.length);
    return trial.units.map(function(k, i){
      var nm = (window.SHADOWS && SHADOWS[k] ? SHADOWS[k].n : (window.TNAME && TNAME[k] ? TNAME[k] : k.toUpperCase()));
      return { n: nm + ' #' + (i + 1), pow: Math.max(12, Math.round(avg * trial.powerMul * (0.94 + i * 0.05))) };
    });
  }

  function simFormasi(me, foe, trial) {
    var mkA = me.map(function(x){ return { n: x.n, hp: x.pow * 9 + 120, max: x.pow * 9 + 120, atk: x.pow * 1.15 + 10 }; });
    var mkB = foe.map(function(x){
      var mx = Math.round((x.pow * 9 + 100) * trial.enemyHpMul);
      return { n: x.n, hp: mx, max: mx, atk: (x.pow * 1.05 + 8) * trial.enemyAtkMul };
    });
    var fr = [], turn = 0;
    var snap = function(msg){
      fr.push({ a: mkA.map(function(x){ return x.hp; }), b: mkB.map(function(x){ return x.hp; }), msg: msg });
    };
    snap('UJI FORMASI DIMULAI • ' + trial.mod);
    while (mkA.some(function(x){ return x.hp > 0; }) && mkB.some(function(x){ return x.hp > 0; }) && turn < 360) {
      var side = turn % 2 ? mkB : mkA, opp = turn % 2 ? mkA : mkB;
      var live = side.filter(function(x){ return x.hp > 0; }), tg = opp.filter(function(x){ return x.hp > 0; });
      var at = live[Math.floor(turn / 2) % live.length];
      var t = tg[Math.floor(Math.random() * tg.length)];
      var cr = Math.random() < (turn % 2 ? trial.critRate : 0.16);
      var dm = Math.round(at.atk * (0.78 + Math.random() * 0.45) * (cr ? 1.65 : 1));
      t.hp = Math.max(0, t.hp - dm);
      snap(at.n + ' → ' + t.n + ' -' + fmt(dm) + (cr ? ' KRITIS' : '') + (t.hp <= 0 ? ' • TUMBANG' : ''));
      turn++;
    }
    return { fr: fr, win: mkA.some(function(x){ return x.hp > 0; }), maxA: mkA.map(function(x){ return x.max; }), maxB: mkB.map(function(x){ return x.max; }) };
  }

  function runFormasi(trialId) {
    var trial = FORMASI.find(function(x){ return x.id === trialId; });
    if (!trial) return;
    var me = (typeof mySquad === 'function') ? mySquad() : [{ n: ST.name || 'Do-yun', pow: 60 }];
    var foe = buildTrialSquad(trial);
    var r = simFormasi(me, foe, trial);
    var o = document.createElement('div');
    o.id = 'm6pvp';
    var col = function(u, hp, mx){
      return u.map(function(x, i){
        return '<div class="u ' + (hp[i] <= 0 ? 'dead' : '') + '">' + NOCTIS.escHtml(x.n) +
          '<br><small>KT ' + fmt(x.pow) + '</small><i style="width:' + Math.max(0, Math.min(100, hp[i] / mx[i] * 100)) + '%"></i></div>';
      }).join('');
    };
    o.innerHTML = '<div class="orb" style="text-align:center">' + NOCTIS.escHtml(trial.title.toUpperCase()) +
      '</div><div class="cols"><div id="pA"></div><div class="en" id="pB"></div></div><div class="lg" id="pL"></div><button class="btn" id="pX" style="display:none">TUTUP</button>';
    document.body.appendChild(o);
    try { sfx('gong'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
    var i = 0;
    (function step(){
      var f = r.fr[i];
      document.getElementById('pA').innerHTML = '<b>SQUAD ANDA</b>' + col(me, f.a, r.maxA);
      document.getElementById('pB').innerHTML = '<b style="color:#ff4d6a">FORMASI UJIAN</b>' + col(foe, f.b, r.maxB);
      document.getElementById('pL').textContent = f.msg;
      if (i > 0) { try { sfx('hitN'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)} }
      if (++i < r.fr.length) { setTimeout(step, i < 3 ? 520 : 180); return; }
      var fc = getFormasiClear(), msg;
      if (r.win) {
        if (!fc[trial.id]) {
          fc[trial.id] = 1;
          if (typeof giveL === 'function') giveL(trial.rw);
          msg = '<b style="color:#46f0a0;font-size:18px">LULUS PERTAMA!</b> • Hadiah sekali klaim diterima.';
          try { sfx('n_reward'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
        } else {
          if (typeof addGold === 'function') addGold(4000);
          msg = '<b style="color:#46f0a0;font-size:18px">MENANG</b> • Latihan ulang (+4.000 Gold).';
          try { sfx('n_success'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
        }
      } else {
        msg = '<b style="color:#ff4d6a;font-size:18px">BELUM LOLOS</b> • Perkuat squad atau gear lalu coba lagi.';
        try { sfx('fail'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
      }
      try { save(); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
      document.getElementById('pL').innerHTML = msg;
      var x = document.getElementById('pX');
      x.style.display = '';
      x.onclick = function(){ o.remove(); render(true); };
    })();
  }

  NOCTIS.formasi = { list: FORMASI, run: runFormasi };

  if (window.VIEWS) {
    VIEWS.pvp = function() {
      var me = (typeof mySquad === 'function') ? mySquad() : [{ n: ST.name || 'Do-yun', pow: 60 }];
      var fc = getFormasiClear();
      var doneN = FORMASI.filter(function(f){ return !!fc[f.id]; }).length;
      return W('UJI FORMASI',
        '<p class="muted" style="font-size:13px;margin-bottom:8px">Simulasi squad Anda (<b>' + me.length + ' unit</b>) melawan 4 formasi ujian tetap dengan modifier khusus. Hadiah besar hanya dapat diklaim <b>sekali per formasi</b> — tanpa peringkat online palsu.</p>' +
        '<div class="kv"><div><span>FORMASI LULUS</span><b class="orb">' + doneN + '/' + FORMASI.length + '</b></div><div><span>SLOT SQUAD</span>' + Math.min(5, 2 + (ST.hr || 0)) + '/5</div></div>' +
        '<div class="fmGrid">' + FORMASI.map(function(f){
          var ok = !!fc[f.id];
          var rwTxt = f.rw.map(function(x){
            var k = x[0], v = x[1];
            return (k === 'gem' ? 'Gem' : k === 'gold' ? 'Gold' : (ITEMS[k] ? ITEMS[k].n : k)) + ' x' + fmt(v);
          }).join(', ');
          return '<div class="fmCard ' + (ok ? 'done' : '') + '"><div><b>' + f.title + '</b><small>' + f.desc + '</small><span class="fmMod">' + f.mod + '</span><small style="color:' + (ok ? '#46f0a0' : '#ffcf5a') + ';margin-top:4px">' + (ok ? 'HADIAH SUDAH DIKLAIM' : 'Hadiah: ' + rwTxt) + '</small></div>' +
            '<button class="btn sm ' + (ok ? '' : 'gold') + '" data-fm="' + f.id + '">' + (ok ? 'ULANGI' : 'UJI') + '</button></div>';
        }).join('') + '</div>'
      );
    };
  }
  if (window.BIND) {
    BIND.pvp = function() {
      document.querySelectorAll('[data-fm]').forEach(function(b){
        b.onclick = function(){ runFormasi(b.dataset.fm); };
      });
    };
  }

  /* =========================================================
     FASE 4 — PETA BERANTAI DI CERITA & REKOR PRIBADI DI RANK
     ========================================================= */
  if (window.VIEWS && typeof VIEWS.story === 'function') {
    var _origVStoryF4 = VIEWS.story;
    VIEWS.story = function() {
      var h = _origVStoryF4();
      var P = (ST.prog || {}), gm = P.gateMax || [0,0,0,0,0,0,0], cc = P.chapterClear || 0, ex = P.examPass || 0;
      var labels = ['E','D','C','B','A','KARMIN','S'];
      var nodes = labels.map(function(lb, i){
        var gDone = (gm[i] || 0) >= 10, cDone = cc >= i + 1, eDone = ex >= i + 1;
        var cls = (gDone && cDone && eDone) ? 'ok' : (gDone || cDone || (i === 0 || ex >= i)) ? 'cur' : '';
        return '<span class="cmN ' + cls + '" title="Gerbang ' + lb + ' → Bab ' + (i+1) + ' → Ujian">' + lb + '•B' + (i+1) + '</span>';
      });
      nodes.push('<span class="cmN ' + (cc >= 8 ? 'ok' : cc >= 7 && ex >= 6 ? 'cur' : '') + '">BAB 8</span>');
      nodes.push('<span class="cmN ' + ((ST.tower || 0) >= 100 ? 'ok' : cc >= 8 ? 'cur' : '') + '">MENARA</span>');
      var mapHtml = '<div class="chainMap">' + nodes.join('<span class="cmArr">›</span>') + '</div>';
      var pos = h.indexOf('<div class="stag">');
      return pos > -1 ? h.slice(0, pos) + mapHtml + h.slice(pos) : mapHtml + h;
    };
  }

  if (window.VIEWS && typeof VIEWS.rank === 'function') {
    var _origVRankF4 = VIEWS.rank;
    VIEWS.rank = function() {
      var h = _origVRankF4();
      var P = ST.prog || {}, S = ST.stats || {};
      var ech = ST.echo || {}, echoOpen = Object.keys(ech).filter(function(k){ return ech[k] && ech[k].unlocked; }).length;
      var gmDone = (P.gateMax || []).filter(function(x){ return x >= 10; }).length;
      var endTxt = P.ending === 'seal_all' ? 'Ending A' : P.ending === 'save_one' ? 'Ending B' : 'Belum';
      var card = '<div class="rkRec"><h4>REKOR PRIBADI HUNTER</h4><div class="rrG">' +
        '<div><span>GERBANG SELESAI</span><b>' + gmDone + '/7</b></div>' +
        '<div><span>NYALA & EMBUN</span><b>' + (P.flameCount || 0) + '/7</b></div>' +
        '<div><span>ECHO TERBUKA</span><b>' + echoOpen + '/7</b></div>' +
        '<div><span>LANTAI MENARA</span><b>' + (ST.tower || 0) + '/100</b></div>' +
        '<div><span>COMBO TERBAIK</span><b>' + fmt(S.maxCombo || 0) + '</b></div>' +
        '<div><span>DAMAGE TERBESAR</span><b>' + fmt(S.dmgMax || 0) + '</b></div>' +
        '<div><span>WAKTU TERCEPAT MENARA</span><b>' + (P.twBestTime ? P.twBestTime.toFixed(1) + ' dtk' : '—') + '</b></div>' +
        '<div><span>ENDING</span><b>' + endTxt + '</b></div>' +
      '</div></div>';
      return h + card;
    };
  }

  if (window.VIEWS && typeof VIEWS.gate === 'function') {
    var _origVGateF4 = VIEWS.gate;
    VIEWS.gate = function() {
      var h = _origVGateF4();
      var lore = '<p class="muted" style="font-size:11px;margin:0 0 8px;padding:6px 9px;border-left:2px solid #ff4d6a;background:rgba(255,77,106,.06)"><b>Catatan Arsip:</b> Gerbang Merah muncul sebagai titik tempat Menara Fajar bernapas setiap kali nyala kembali dinyalakan.</p>';
      var p = h.indexOf('<div class="g2">');
      return p > -1 ? h.slice(0, p) + lore + h.slice(p) : h + lore;
    };
  }

  /* =========================================================
     FASE 5 — ARC MENARA FAJAR (LANTAI 1–100), NYX-RA & 2 ENDING
     ========================================================= */
  var TW_ARCS = [
    { from: 1, to: 20, name: 'ECHO PENJAGA LAMA', desc: 'Variasi penjaga dari tujuh gerbang yang pernah kamu taklukkan.' },
    { from: 21, to: 40, name: 'RUANG INGATAN', desc: 'Gema kota yang hilang dan para pencuri nyala terdahulu.' },
    { from: 41, to: 60, name: 'BOSS LEGENDA • PENJAGA SUAR', desc: 'Di Lantai 50 & 60, kamu dapat menghancurkan Segel Suar untuk membebaskan jiwa penjaga lama.' },
    { from: 61, to: 80, name: 'ORACLE RUSAK', desc: 'Sistem Oracle retak. Pesan panduan mulai terputus di tengah pertarungan.' },
    { from: 81, to: 99, name: 'TUBUH MENARA', desc: 'Jantung Menara Fajar. Di Lantai 99, Morgath berdiri sebagai Penjaga Pintu Terakhir.' },
    { from: 100, to: 100, name: 'PUNCAK • NYX-RA', desc: 'Yang Tidur di Balik Fajar. Tentukan nasib Tujuh Nyala dan Kang Seo-ah.' }
  ];
  var getArc = function(f){ return TW_ARCS.find(function(a){ return f >= a.from && f <= a.to; }) || TW_ARCS[0]; };

  var LORE_RECORDS = [
    ['Penjaga Pertama — Vaelen', 'Lantai 60 • Arsip Lama'],
    ['Pembawa Abu — Seraph', 'Lantai 50 • Arsip Lama'],
    ['Morgath', 'Lantai 99 • Penjaga Pintu']
  ];

  function floorMeta(f) {
    if (f === 100) return { fk: 'baran', name: 'Nyx-Ra, Yang Tidur di Balik Fajar', boss: true, legend: false };
    if (f === 99) return { fk: 'morgrath', name: 'Morgath, Penjaga Pintu Terakhir', boss: true, legend: false };
    if (f === 60) return { fk: 'sh_igris', name: 'Seraph, Pembawa Abu (Legenda)', boss: true, legend: true };
    if (f === 50) return { fk: 'sh_tusk', name: 'Vaelen, Penjaga Pertama (Legenda)', boss: true, legend: true };
    var fk = (typeof twFoe === 'function') ? twFoe(f) : 'goblin';
    var boss = !!(window.TW_B && TW_B[f]);
    var base = (window.TNAME && TNAME[fk]) ? TNAME[fk] : fk;
    var pfx = f <= 20 ? 'Echo ' : f <= 40 ? 'Memori ' : f <= 60 ? 'Penjaga ' : f <= 80 ? 'Fragmen ' : 'Bayang ';
    return { fk: fk, name: (boss ? 'Penjaga Lantai ' : pfx) + base, boss: boss, legend: false };
  }

  function askEnding(cb) {
    var old = document.getElementById('endOv');
    if (old) old.remove();
    var ov = document.createElement('div');
    ov.id = 'endOv';
    ov.innerHTML = '<div class="ec"><h3>PILIHAN TERAKHIR • NYX-RA</h3>' +
      '<p>Tujuh Nyala berada di tanganmu. Satu Embun Fajar terakhir masih bergetar hangat.</p>' +
      '<div class="eb">' +
      '<button class="btn gold" id="endA"><b>ENDING A — Segel Seluruh Tujuh Nyala</b><br><small>Menara Fajar tertutup selamanya. Seoul selamat dan Seo-ah pulih perlahan bersama Do-yun.</small></button>' +
      '<button class="btn" id="endB"><b>ENDING B — Sisakan 1 Embun untuk Seo-ah</b><br><small>Seo-ah sembuh seketika. Do-yun tinggal menjaga pintu Menara dari dalam agar tidak terbuka lagi.</small></button>' +
      '</div></div>';
    document.body.appendChild(ov);
    ov.querySelector('#endA').onclick = function(){ ov.remove(); cb('seal_all'); };
    ov.querySelector('#endB').onclick = function(){ ov.remove(); cb('save_one'); };
  }

  function startTowerFloor(f) {
    var fm = floorMeta(f);
    var needLv = NOCTIS.balance.floorLv(f);
    if ((ST.lv || 1) < needLv) { notify('error', 'LEVEL KURANG', 'Lantai ' + f + ' butuh Level ' + needLv + '.'); return; }
    if ((ST.hp || 0) < 20) { notify('warn', 'HP RENDAH', 'Pulihkan HP dulu.'); return; }
    var launch = function() {
      var col = (window.FD && FD[fm.fk] ? FD[fm.fk].col : '#ffcf5a');
      startMode({
        mode: 'tower',
        n: 'Menara Fajar • Lantai ' + f,
        boss: fm.name + ' • L' + f,
        r: f >= 99 ? 'SSS' : fm.boss ? 'S' : 'B',
        lv: needLv,
        gi: Math.min(6, Math.floor(f / 15)),
        fk: fm.fk,
        hpK: NOCTIS.balance.floorHpK(f, fm.boss),
        atkK: NOCTIS.balance.floorAtkK(f),
        c: col,
        onWin: function() {
          ST.prog = ST.prog || {};
          var first = f > (ST.tower || 0);
          if (first) ST.tower = f;
          if (window.B && B.time > 0 && (!ST.prog.twBestTime || B.time < ST.prog.twBestTime)) ST.prog.twBestTime = +B.time.toFixed(1);
          var L = (typeof twRw === 'function') ? giveL(twRw(f, first)) : [];
          if (f === 100) {
            return {
              L: L,
              title: 'NYX-RA DIKALAHKAN',
              after: function() {
                askEnding(function(endId) {
                  ST.prog.ending = endId;
                  if (typeof addGem === 'function') addGem(3000);
                  try { save(); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
                  NOCTIS.comic.play(endId === 'seal_all' ? 'ending_a' : 'ending_b', { force: true }, function() {
                    cur = 'tower'; render(true);
                  });
                });
              }
            };
          }
          return {
            L: L,
            title: first ? 'LANTAI ' + f + ' DITAKLUKKAN' : 'LANTAI ' + f + ' DIULANG',
            next: f < 100 ? function(){ startTowerFloor(f + 1); } : null,
            nextT: 'LANTAI ' + (f + 1),
            after: function(){ cur = 'tower'; render(true); }
          };
        }
      });

      // Mekanik khusus per blok lantai Menara
      setTimeout(function() {
        try {
          if (!window.B || !B.on) return;
          var w = B.W || 360, gy = B.GY || 260, bmax = (B.F ? B.F.max : 1000);
          if (fm.legend) {
            B.bossShielded = true;
            NOCTIS.battleExt.addObj({
              id: 'seal_' + f, kind: 'seal', x: Math.round(w * 0.36), y: gy,
              hp: Math.max(120, Math.round(bmax * 0.14)), max: Math.max(120, Math.round(bmax * 0.14)),
              col: '#ffcf5a', label: 'SEGEL SUAR',
              onDestroy: function() {
                B.bossShielded = false;
                ST.prog = ST.prog || {};
                ST.prog.legendFreed = ST.prog.legendFreed || {};
                ST.prog.legendFreed[f] = 1;
                try { save(); sys('Jiwa Penjaga Suar dibebaskan! Perisai terbuka.', 2400); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
              }
            });
            B.targetObj = 'seal_' + f;
          } else if (f >= 61 && f <= 80) {
            sys('ORAC[E_R0R]: Sinyal nyala tidak stabil... teruslah menyerang.', 2400);
          } else if (f === 99) {
            NOCTIS.battleExt.setupPhaseLock([0.65, 0.3], function(){ try { sys('MORGATH: "Buktikan kau pantas naik ke Lantai 100!"', 2200); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)} });
          } else if (f === 100) {
            NOCTIS.battleExt.setupPhaseLock([0.7, 0.4, 0.15], function(){ try { sys('NYX-RA: "Menara ini tidak bisa disegel!"', 2400); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)} });
          }
        } catch (e) { NOCTIS.logError('twMech', e); }
      }, 60);
    };

    if (f === 99) { NOCTIS.comic.play('tw_99', { force: false }, launch); return; }
    if (f === 100) { NOCTIS.comic.play('tw_100', { force: false }, launch); return; }
    launch();
  }

  window.playTower = startTowerFloor;
  NOCTIS.tower = { start: startTowerFloor, getArc: getArc, floorMeta: floorMeta, askEnding: askEnding };

  if (window.VIEWS) {
    VIEWS.tower = function() {
      if (NOCTIS.prog && !NOCTIS.prog.isTowerUnlocked().ok) {
        return W('MENARA FAJAR',
          '<div style="text-align:center;padding:24px 14px"><div class="orb" style="font-size:16px;color:#ffcc33;margin-bottom:8px">🔒 MENARA TERSEGEL</div>' +
          '<p class="muted" style="font-size:13px">' + NOCTIS.prog.isTowerUnlocked().why + '</p>' +
          '<p class="muted" style="font-size:12px;margin-top:8px">Nyala terkumpul: <b>' + ((ST.prog && ST.prog.flameCount) || 0) + '/7</b></p></div>'
        );
      }
      var t = ST.tower || 0, nx = Math.min(100, t + 1), arc = getArc(nx);
      var P = ST.prog || {}, S = ST.stats || {};
      var fl = [];
      for (var f = Math.min(100, nx + 3); f >= Math.max(1, nx - 4); f--) fl.push(f);
      var freedN = Object.keys(P.legendFreed || {}).length;
      var qBtns = [50, 60, 99, 100].filter(function(x){ return t >= x - 1 || x <= t; }).map(function(x){
        return '<button class="btn sm ' + (x >= 99 ? 'gold' : '') + '" data-tw="' + x + '">L' + x + (x === 99 ? ' Morgath' : x === 100 ? ' Nyx-Ra' : ' Legenda') + '</button>';
      }).join('');
      var endReplay = P.ending ? '<button class="btn sm gold" id="twEndR">Putar Ulang ' + (P.ending === 'seal_all' ? 'Ending A' : 'Ending B') + '</button>' : '';

      return W('MENARA FAJAR',
        '<div class="twArc"><b>LANTAI ' + arc.from + '–' + arc.to + ' • ' + arc.name + '</b><small>' + arc.desc + '</small></div>' +
        '<p class="muted" style="font-size:12px;margin-bottom:6px">Lantai tertinggi: <b style="color:#ffcc33">' + t + '/100</b> • Penjaga Legenda dibebaskan: <b style="color:#46f0a0">' + freedN + '/2</b></p>' +
        '<div class="twbar"><b style="width:' + t + '%"></b></div>' +
        ((qBtns || endReplay) ? '<div class="twQ">' + qBtns + endReplay + '</div>' : '') +
        '<div class="tw">' + fl.map(function(f){
          var fm = floorMeta(f), done = f <= t, isN = f === nx && t < 100, lk = f > nx;
          return '<div class="twf ' + (fm.boss ? 'boss' : '') + ' ' + (done ? 'done' : '') + ' ' + (isN ? 'nx' : '') + ' ' + (lk ? 'lock' : '') + '">' +
            '<span class="twn">' + f + '</span><div><b>' + NOCTIS.escHtml(fm.name) + '</b>' +
            '<small>Lv ' + NOCTIS.balance.floorLv(f) + (fm.legend ? ' • Segel Suar' : f === 100 ? ' • Boss Final' : f === 99 ? ' • Penjaga Pintu' : f % 10 === 0 ? ' • Batu/Esensi' : '') + '</small></div>' +
            (done ? '<button class="btn sm" data-tw="' + f + '">ULANGI</button>' : isN ? '<button class="btn sm gold" data-tw="' + f + '">NAIK</button>' : '<span class="muted" style="font-size:11px">TERKUNCI</span>') +
          '</div>';
        }).join('') + '</div>' +
        '<div class="twRec"><h4>PAPAN REKOR MENARA</h4>' +
          '<div class="trRow"><span>Rekor Anda — Lantai Tertinggi</span><b>' + t + '/100</b></div>' +
          '<div class="trRow"><span>Rekor Anda — Waktu Tercepat</span><b>' + (P.twBestTime ? P.twBestTime.toFixed(1) + ' dtk' : '—') + '</b></div>' +
          '<div class="trRow"><span>Rekor Anda — Combo Terbaik</span><b>' + fmt(S.maxCombo || 0) + '</b></div>' +
          '<div class="trRow"><span>Ending</span><b>' + (P.ending === 'seal_all' ? 'Ending A (Segel)' : P.ending === 'save_one' ? 'Ending B (Seo-ah)' : 'Belum') + '</b></div>' +
          '<div class="trRow trLore"><span style="color:#ffcf5a;font-weight:700">Catatan Sejarah Lore (Bukan Pemain Aktif)</span><span></span></div>' +
          LORE_RECORDS.map(function(r){ return '<div class="trRow trLore"><span>' + r[0] + '</span><span>' + r[1] + '</span></div>'; }).join('') +
        '</div>'
      );
    };
  }
  if (window.BIND) {
    BIND.tower = function() {
      document.querySelectorAll('[data-tw]').forEach(function(b){
        b.onclick = function(){ try { sfx('open'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)} startTowerFloor(+b.dataset.tw); };
      });
      var er = document.getElementById('twEndR');
      if (er) er.onclick = function(){
        NOCTIS.comic.play(ST.prog && ST.prog.ending === 'save_one' ? 'ending_b' : 'ending_a', { force: true });
      };
    };
  }

  /* =========================================================
     SINKRONKAN ARSIP KOMIK KE SEMUA 19 KOLEKSI (TERMASUK L99/L100/ENDING)
     ========================================================= */
  var FULL_BUTTONS = [
    ['prolog', 'Prolog (9)', 'gold'], ['e_tk1', 'E Tk.1', ''], ['e_tk5', 'E Tk.5', ''], ['e_tk10', 'E Tk.10', ''],
    ['bab1', 'Bab 1', ''], ['seoah_1', 'Seo-ah 1', ''], ['bab2', 'Bab 2', ''], ['bab3', 'Bab 3', ''],
    ['seoah_2', 'Seo-ah 2', ''], ['bab4', 'Bab 4', ''], ['bab5', 'Bab 5', ''], ['seoah_3', 'Seo-ah 3', ''],
    ['bab6', 'Bab 6', ''], ['bab7', 'Bab 7', ''], ['bab8', 'Bab 8', 'gold'],
    ['tw_99', 'L99 Morgath', ''], ['tw_100', 'L100 Nyx-Ra', 'gold'], ['ending_a', 'Ending A', ''], ['ending_b', 'Ending B', '']
  ];
  function buildFullArch(attr) {
    return '<div class="flmArch" style="margin-top:6px">' + FULL_BUTTONS.map(function(b){
      return '<button class="btn sm ' + b[2] + '" ' + attr + '="' + b[0] + '">' + b[1] + '</button>';
    }).join('') + '</div>';
  }
  if (window.VIEWS && typeof VIEWS.set === 'function') {
    var _origVSetF4 = VIEWS.set;
    VIEWS.set = function() {
      return _origVSetF4()
        .replace('ARSIP KOMIK VISUAL (15 KOLEKSI)', 'ARSIP KOMIK VISUAL (19 KOLEKSI)')
        .replace('Buka langsung komik Prolog, Gerbang E, Bab 1–8, dan Seo-ah 1–3 kapan saja.', 'Buka langsung seluruh komik Prolog, Gerbang E, Bab 1–8, Seo-ah 1–3, Menara L99/L100, dan Ending A/B kapan saja.')
        .replace(/<div class="flmArch" style="margin-top:6px">[\s\S]*?<\/div>/, buildFullArch('data-cmk-set'));
    };
  }
  // Arsip Komik Title Screen disatukan di gcomics (tanpa tumpukan setTimeout)
})();
;

/* === id="noctis-tujuh-nyala-gates" === */
/* =====================================================================
   NOCTIS v5.4 — SINKRONISASI PENUH 7 GERBANG (E, D, C, B, A, KARMIN, S)
   - Menyelaraskan GATES[0..6].boss & MN_N dengan NOCTIS.prog.CHAPTERS
   - Menambah mekanik unik Elite Tk.5 & PhaseLock Boss Tk.10 untuk Gerbang D–S
   - Memberi drop Serpihan Bara di penyelesaian pertama Tk.5 semua 7 Gerbang
   ===================================================================== */
(function(){
  'use strict';
  if (!window.NOCTIS || !NOCTIS.prog || !Array.isArray(NOCTIS.prog.CHAPTERS)) return;

  var CHS = NOCTIS.prog.CHAPTERS;

  // 1) Sinkronkan GATES[i].boss dari satu sumber kebenaran CHAPTERS
  if (typeof GATES !== 'undefined' && Array.isArray(GATES)) {
    CHS.forEach(function(ch){
      if (ch && ch.gateIndex != null && GATES[ch.gateIndex] && ch.bossTk10) {
        GATES[ch.gateIndex].boss = ch.bossTk10;
      }
    });
  }

  // Konfigurasi mekanik Tk.5 (Elite) & Tk.10 (Boss) untuk Gerbang D–S (gi 1..6)
  var GATE_MECH = {
    1: { tk5Mode: 'zone', zoneType: 'breath', tk5Line: 'Awas napas kabut! Pindah zona KIRI / TENGAH / KANAN!', tk10Line: 'Fenrir Besi: "Gua ini menjaga nyala kedua!"', baraQty: 2, phases: [0.55] },
    2: { tk5Mode: 'objs', count: 1, kind: 'illusion', label: 'ILUSI SISIK', col: '#4fc3ff', tk5Line: 'Pecahkan Ilusi Sisik untuk membuka pertahanan Vipera Muda!', tk10Line: 'Vipera Raksasa: "Sumur di bawah tidak boleh kau sentuh!"', baraQty: 2, phases: [0.55] },
    3: { tk5Mode: 'objs', count: 2, kind: 'shield', label: 'PILAR PERISAI', col: '#8a7dff', tk5Line: 'Hancurkan 2 Pilar Perisai milik Orc Perisai Tulang!', tk10Line: 'Gor-Thak: "Hanya yang tahan tebasanku yang boleh turun!"', baraQty: 3, phases: [0.55] },
    4: { tk5Mode: 'zone', zoneType: 'crumble', tk5Line: 'Lantai abu retak! Hindari zona yang runtuh!', tk10Line: 'Barzul: "Kau mengetuk pintu Menara dari bawah!"', baraQty: 3, phases: [0.55] },
    5: { tk5Mode: 'objs', count: 2, kind: 'crystal', label: 'SEGEL BEKU', col: '#38bdf8', tk5Line: 'Pecahkan 2 Segel Beku untuk melemahkan Ksatria Es!', tk10Line: 'Raksasa Es Kuno: "Dingin ini mengunci luka dunia!"', baraQty: 4, phases: [0.55] },
    6: { tk5Mode: 'objs', count: 2, kind: 'hive', label: 'TELUR SARANG', col: '#ffcc33', tk5Line: 'Hancurkan 2 Telur Sarang milik Ratu Kawanan Muda!', tk10Line: 'Ratu Kawanan: "Kawanan menjaga lubang laut terakhir!"', baraQty: 4, phases: [0.55, 0.25] }
  };

  NOCTIS.gates = { mech: GATE_MECH };

  // 2) Hook enterGate untuk mekanik Tk.5 & Tk.10 Gerbang D–S (Gerbang E sudah ditangani f1)
  if (typeof enterGate === 'function') {
    var _origEnterG5 = enterGate;
    enterGate = function(g) {
      if (window.B) { B._zoneMode = null; }
      var res = _origEnterG5.apply(this, arguments);
      try {
        if (!window.B || !B.on || !g || (g.mode && g.mode !== 'gate') || !g.tier) return res;
        var gi = g.gi;
        var ch = CHS[gi];
        var cfg = GATE_MECH[gi];
        if (!cfg || !ch) return res;

        var w = B.W || 360, gy = B.GY || 260, bmax = (B.F ? B.F.max : 1000);

        if (g.tier === 5) {
          if (typeof bq === 'function' && bq('bfN')) bq('bfN').textContent = ch.eliteTk5 + ' (Elite Tk.5)';
          if (typeof sys === 'function') sys(cfg.tk5Line, 2600);
          if (cfg.tk5Mode === 'zone') {
            B._zoneMode = cfg.zoneType;
            if (NOCTIS.battleExt && typeof NOCTIS.battleExt.setZone === 'function') NOCTIS.battleExt.setZone(1);
          } else if (cfg.tk5Mode === 'objs' && NOCTIS.battleExt) {
            B.bossShielded = true;
            var xs = cfg.count === 1 ? [0.46] : [0.34, 0.62];
            xs.forEach(function(xr, idx){
              var id = 'g' + gi + '_tk5_' + (idx + 1);
              NOCTIS.battleExt.addObj({
                id: id,
                kind: cfg.kind,
                x: Math.round(w * xr),
                y: gy,
                hp: Math.max(90, Math.round(bmax * 0.14)),
                max: Math.max(90, Math.round(bmax * 0.14)),
                col: cfg.col,
                label: cfg.count > 1 ? cfg.label + ' ' + (idx + 1) : cfg.label,
                onDestroy: function() {
                  if (!(B.objs || []).length) {
                    B.bossShielded = false;
                    try {
                      if (typeof sys === 'function') sys('Perisai Elite pecah! Serang ' + ch.eliteTk5 + '!', 2200);
                      if (typeof sfx === 'function') sfx('crack');
                    } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
                  }
                }
              });
            });
            B.targetObj = 'g' + gi + '_tk5_1';
          }
        } else if (g.tier === 10) {
          if (typeof bq === 'function' && bq('bfN')) bq('bfN').textContent = ch.bossTk10 + ' (Boss Tk.10)';
          if (NOCTIS.battleExt && typeof NOCTIS.battleExt.setupPhaseLock === 'function') {
            NOCTIS.battleExt.setupPhaseLock(cfg.phases, function(){
              try { if (typeof sys === 'function') sys(cfg.tk10Line, 2400); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
            });
          }
        }
      } catch (e) { NOCTIS.logError('gatesSyncEnter', e); }
      return res;
    };
  }

  // 3) Drop Serpihan Bara pada penyelesaian pertama Elite Tk.5 untuk Gerbang D–S
  if (typeof rollLoot === 'function') {
    var _origRLG5 = rollLoot;
    rollLoot = function(gi, grade) {
      var prevMax = (window.ST && ST.prog && Array.isArray(ST.prog.gateMax)) ? (ST.prog.gateMax[gi] || 0) : 0;
      var R = _origRLG5.apply(this, arguments);
      try {
        var g = window.B && B.g;
        var cfg = GATE_MECH[gi];
        if (g && g.tier === 5 && cfg && prevMax < 5) {
          if (typeof addItem === 'function') addItem('m_bara', cfg.baraQty);
          if (R && Array.isArray(R.L)) R.L.push({ ic: 'flame', n: 'Serpihan Bara', v: '+' + cfg.baraQty });
        }
      } catch (e) { NOCTIS.logError('gatesSyncLoot', e); }
      return R;
    };
  }
})();
;

/* === id="noctis-tujuh-nyala-gcomics" === */
/* =====================================================================
   NOCTIS v5.5 — CERITA KOMIK VISUAL TK.1, TK.5 & TK.10 (GERBANG D–S)
   Menambahkan 18 koleksi komik baru (6 Gerbang × 3 tingkat kunci)
   Total: 37 koleksi komik visual bersambung dari Prolog sampai Ending!
   ===================================================================== */
(function(){
  'use strict';
  if (!window.NOCTIS || !NOCTIS.comic || !NOCTIS.comic.data) return;

  var rgc = window.rgc || function(k, f, css){
    return '<canvas data-rig="' + k + '" ' + (f ? 'data-flip="1"' : '') + ' style="' + (css || '') + '"></canvas>';
  };
  var svgP = function(inner) {
    return '<svg viewBox="0 0 360 260" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none">' + inner + '</svg>';
  };
  var propDust = svgP('<g fill="none" stroke="#46f0a066" stroke-width="3"><path d="M10,165 Q95,125 190,155 T350,135"/><path d="M10,195 Q115,160 215,188 T350,175"/></g>');
  var propWell = svgP('<ellipse cx="180" cy="182" rx="108" ry="34" fill="#061626" stroke="#4fc3ff" stroke-width="3"/><circle cx="180" cy="128" r="36" fill="#4fc3ff22" stroke="#7fd3ff" stroke-width="2"/>');
  var propDrum = svgP('<polygon points="80,220 120,120 155,220" fill="#2a1018" stroke="#ff4d6a" stroke-width="2.5"/><polygon points="210,220 250,112 285,220" fill="#2a1018" stroke="#ff4d6a" stroke-width="2.5"/>');
  var propStair = svgP('<g fill="#1c112b" stroke="#b46bff" stroke-width="2"><rect x="70" y="185" width="220" height="22"/><rect x="95" y="155" width="170" height="22"/><rect x="120" y="125" width="120" height="22"/><rect x="145" y="95" width="70" height="22"/></g>');
  var propFrost = svgP([80,180,280].map(function(x){ return '<polygon points="'+(x-20)+',206 '+x+',92 '+(x+20)+',206" fill="#38bdf833" stroke="#bae6fd" stroke-width="2.5"/>'; }).join(''));
  var propSea = svgP([84,180,276].map(function(x){ return '<ellipse cx="'+x+'" cy="196" rx="34" ry="16" fill="#05020b" stroke="#ffcc33" stroke-width="3"/>'; }).join(''));

  var G_COMICS = {
    // GERBANG D — GUA SERIGALA BESI (NYALA KEDUA)
    d_tk1: {
      title: 'GERBANG D • TK.1: EMBUSAN DI GUA',
      pages: [
        { title: 'GERBANG D', sub: 'GUA SERIGALA BESI', tag: 'TINGKAT 1', col: '#46f0a0' },
        { lay: 'v3', p: [
          { bg: '#061412', h: propDust, cap: ['Portal Rank D terasa seperti mulut terowongan yang mengembuskan udara dingin.'] },
          { bg: '#091b18', h: rgc('wolf', 1, 'height:96%;width:70%'), sfx: ['GRRR...', 'right:8px;top:14px', '#46f0a0'], say: ['ORACLE', 'Jejak cakar menuju ke bawah. Dinding ini bergerak mengikuti napas sesuatu.', 'left:6px;top:6px;max-width:92%', 'sys'] },
          { bg: '#0b1822', cls: 'spd', h: rgc('player', 0, 'height:94%;width:66%'), say: ['DO-YUN', 'Berarti nyala kedua tidak jauh dari sini. Ayo masuk.', 'right:6px;top:8px'] }
        ]}
      ]
    },
    d_tk5: {
      title: 'GERBANG D • TK.5: SERIGALA KABUT GUA',
      pages: [
        { title: 'ELITE TK.5', sub: 'SERIGALA KABUT GUA', tag: 'KUNCI TK.6', col: '#46f0a0' },
        { lay: 'v3', p: [
          { bg: '#071a16', h: propDust + rgc('wolf', 1, 'height:102%;width:74%'), say: ['SERIGALA KABUT', 'Kau membawa abu dari stasiun lama... bau Penjaga.', 'left:6px;top:6px;max-width:92%', 'vil'] },
          { bg: '#09201c', cls: 'spd', h: rgc('player', 0, 'height:96%;width:66%'), sfx: ['SLASH!', 'right:10px;top:12px', '#46f0a0'], cap: ['Embusan debu mereda saat Serigala Kabut tumbang.'] },
          { bg: '#0a141c', h: rgc('player', 0, 'height:92%;width:62%'), say: ['YOON SO-RA (RADIO)', 'Do-yun, arsip tua menyebut penjaga gua bukan binatang liar—mereka disumpah.', 'left:6px;top:6px;max-width:92%', 'sys'] }
        ]}
      ]
    },
    d_tk10: {
      title: 'GERBANG D • TK.10: FENRIR BESI',
      pages: [
        { title: 'BOSS TK.10', sub: 'FENRIR BESI, PENJAGA GUA', tag: 'BUKA BAB 2', col: '#46f0a0' },
        { lay: 'v3', p: [
          { bg: '#061614', h: rgc('wolf', 1, 'height:112%;width:80%'), say: ['FENRIR BESI', 'Jangan turun lebih dalam. Batu di bawah mulai bernapas.', 'left:6px;top:8px;max-width:92%', 'vil'] },
          { bg: '#0a221d', cls: 'flash', h: rgc('player', 0, 'height:96%;width:68%'), sfx: ['KRANG!', 'right:10px;top:10px', '#ffcf5a'], cap: ['Rantai besi terbelah; tangga menuju Lorong yang Bernapas terbuka.'] },
          { bg: '#08121c', h: propDust, say: ['ORACLE', 'Akses Bab 2 terbuka. Hati-hati membaca arah embusan.', 'left:6px;top:8px;max-width:92%', 'sys'] }
        ]}
      ]
    },

    // GERBANG C — SARANG VIPERA (NYALA KETIGA)
    c_tk1: {
      title: 'GERBANG C • TK.1: KOLAM TANPA DASAR',
      pages: [
        { title: 'GERBANG C', sub: 'SARANG VIPERA', tag: 'TINGKAT 1', col: '#4fc3ff' },
        { lay: 'v3', p: [
          { bg: '#051424', h: propWell, cap: ['Genangan hitam di lantai memantulkan wajah Do-yun yang tampak jauh lebih lelah.'] },
          { bg: '#081a2c', h: rgc('kasaka', 1, 'height:96%;width:72%'), sfx: ['HISS...', 'right:8px;top:14px', '#4fc3ff'], say: ['DO-YUN', 'Bau ini... seperti bahan obat yang dicatat rumah sakit.', 'left:6px;top:8px;max-width:92%'] },
          { bg: '#071222', h: rgc('player', 0, 'height:94%;width:64%'), say: ['ORACLE', 'Ular di sini meminum sisa racun suar. Jangan tatap bayanganmu di air.', 'left:6px;top:6px;max-width:92%', 'sys'] }
        ]}
      ]
    },
    c_tk5: {
      title: 'GERBANG C • TK.5: VIPERA MUDA BERMATA DUA',
      pages: [
        { title: 'ELITE TK.5', sub: 'VIPERA MUDA BERMATA DUA', tag: 'KUNCI TK.6', col: '#4fc3ff' },
        { lay: 'v3', p: [
          { bg: '#071c2e', h: propWell + rgc('kasaka', 1, 'height:102%;width:74%'), say: ['ILUSI (SEO-AH)', 'Kak... kenapa kau biarkan aku sendiri di kamar dingin itu?', 'left:6px;top:6px;max-width:92%', 'thk'] },
          { bg: '#0b1926', cls: 'spd', h: rgc('player', 0, 'height:96%;width:66%'), sfx: ['PRANG!', 'right:10px;top:12px', '#7fd3ff'], say: ['DO-YUN', 'Bukan Seo-ah! Pecahkan Ilusi Sisiknya!', 'right:6px;top:8px'] },
          { bg: '#081422', h: rgc('player', 0, 'height:92%;width:62%'), cap: ['Serpihan Bara jatuh bersama robekan kertas bertuliskan angka "7".'] }
        ]}
      ]
    },
    c_tk10: {
      title: 'GERBANG C • TK.10: VIPERA RAKSASA',
      pages: [
        { title: 'BOSS TK.10', sub: 'VIPERA RAKSASA', tag: 'BUKA BAB 3', col: '#4fc3ff' },
        { lay: 'v3', p: [
          { bg: '#061626', h: rgc('kasaka', 1, 'height:112%;width:82%'), say: ['VIPERA RAKSASA', 'Di dalam sumur ada sesuatu yang kau cari... dan seseorang yang menunggumu.', 'left:6px;top:8px;max-width:92%', 'vil'] },
          { bg: '#0a2034', cls: 'flash', h: rgc('player', 0, 'height:96%;width:68%'), sfx: ['SYUNG!', 'right:10px;top:10px', '#4fc3ff'], cap: ['Bangkai ular raksasa terbelah, membuka jalan ke Sumur Ingatan.'] },
          { bg: '#100c14', h: rgc('morgrath', 1, 'height:92%;width:66%;opacity:.55'), say: ['ORACLE', 'Anomali terdeteksi di Bab 3... sinyal asing bernama Morgath mendekat.', 'left:6px;top:8px;max-width:92%', 'sys'] }
        ]}
      ]
    },

    // GERBANG B — HUTAN ORC BERTARING (NYALA KEEMPAT)
    b_tk1: {
      title: 'GERBANG B • TK.1: ABU KEKALAHAN',
      pages: [
        { title: 'GERBANG B', sub: 'HUTAN ORC BERTARING', tag: 'TINGKAT 1', col: '#8a7dff' },
        { lay: 'v3', p: [
          { bg: '#180c18', h: propDrum, cap: ['Setelah Morgath merampas buku resep, tangan Do-yun masih gemetar menahan perban.'] },
          { bg: '#1b1024', h: rgc('orc', 1, 'height:98%;width:72%'), sfx: ['DUM! DUM!', 'right:8px;top:10px', '#ff4d6a'], say: ['DO-YUN', 'Kalau bayangan tidak cukup untuk menyentuhnya, aku harus kuat berdiri sendiri.', 'left:6px;top:8px;max-width:92%'] },
          { bg: '#0e1424', h: rgc('player', 0, 'height:94%;width:64%'), say: ['ORACLE', 'Rank B menguji ketahanan. Musuh di sini tidak mudah jatuh oleh trik cepat.', 'left:6px;top:6px;max-width:92%', 'sys'] }
        ]}
      ]
    },
    b_tk5: {
      title: 'GERBANG B • TK.5: ORC PERISAI TULANG',
      pages: [
        { title: 'ELITE TK.5', sub: 'ORC PERISAI TULANG', tag: 'KUNCI TK.6', col: '#8a7dff' },
        { lay: 'v3', p: [
          { bg: '#1d1022', h: propDrum + rgc('orc', 1, 'height:104%;width:74%'), say: ['ORC PERISAI', 'Pecahkan dua pilar perisaiku dulu, manusia kecil!', 'left:6px;top:8px;max-width:92%', 'vil'] },
          { bg: '#121528', cls: 'spd', h: rgc('player', 0, 'height:96%;width:66%'), sfx: ['BRAK!', 'right:10px;top:12px', '#ffcf5a'], cap: ['Pilar tulang hancur; Do-yun menangkis ayunan balik tanpa mundur.'] },
          { bg: '#0c1220', h: rgc('player', 0, 'height:92%;width:62%'), say: ['ORACLE', 'Gerakanmu mulai tenang. Teruskan hingga puncak perkemahan.', 'left:6px;top:8px;max-width:92%', 'sys'] }
        ]}
      ]
    },
    b_tk10: {
      title: 'GERBANG B • TK.10: GOR-THAK, PANGLIMA ORC',
      pages: [
        { title: 'BOSS TK.10', sub: 'GOR-THAK, PANGLIMA ORC', tag: 'BUKA BAB 4', col: '#8a7dff' },
        { lay: 'v3', p: [
          { bg: '#200a18', h: rgc('orc', 1, 'height:112%;width:80%'), say: ['GOR-THAK', 'Lumayan! Ksatria di balik gerbang merah pasti ingin melihat pedangmu.', 'left:6px;top:8px;max-width:92%', 'vil'] },
          { bg: '#141226', cls: 'flash', h: rgc('player', 0, 'height:96%;width:68%'), sfx: ['GONG!', 'right:10px;top:10px', '#ff4d6a'], cap: ['Gor-Thak berlutut menghormati lawan; pintu Takhta Merah Vargo terbuka.'] },
          { bg: '#180814', h: rgc('sh_igris', 1, 'height:98%;width:68%'), say: ['VARGO (GEMA)', 'Datanglah sendirian, Penjaga Suar. Di sana tidak ada bayangan.', 'left:6px;top:8px;max-width:92%', 'vil'] }
        ]}
      ]
    },

    // GERBANG A — KASTIL IBLIS (NYALA KELIMA)
    a_tk1: {
      title: 'GERBANG A • TK.1: TANGGA KE ATAS?',
      pages: [
        { title: 'GERBANG A', sub: 'KASTIL IBLIS', tag: 'TINGKAT 1', col: '#b46bff' },
        { lay: 'v3', p: [
          { bg: '#140b24', h: propStair, cap: ['Untuk pertama kalinya, jalur gerbang tidak turun ke bawah tanah—melainkan memanjat ke langit abu.'] },
          { bg: '#1b0d2c', h: rgc('baran', 1, 'height:94%;width:70%'), say: ['DO-YUN', 'Tunggu... tempat ini terasa lebih mirip menara daripada kastil.', 'left:6px;top:8px;max-width:92%'] },
          { bg: '#0d0c20', h: rgc('player', 0, 'height:94%;width:64%'), say: ['ORACLE', 'Abaikan arsitekturnya. Fokus pada nyala kelima.', 'left:6px;top:6px;max-width:92%', 'sys'] }
        ]}
      ]
    },
    a_tk5: {
      title: 'GERBANG A • TK.5: IBLIS PENJAGA ABU',
      pages: [
        { title: 'ELITE TK.5', sub: 'IBLIS PENJAGA ABU', tag: 'KUNCI TK.6', col: '#b46bff' },
        { lay: 'v3', p: [
          { bg: '#1c0b2e', h: propStair + rgc('baran', 1, 'height:102%;width:72%'), say: ['PENJAGA ABU', 'Kau menginjak anak tangga Menara tanpa sadar lantai bisa runtuh!', 'left:6px;top:8px;max-width:92%', 'vil'] },
          { bg: '#100c22', cls: 'shk', h: rgc('player', 0, 'height:96%;width:66%'), sfx: ['KRAK!', 'right:10px;top:12px', '#b46bff'], cap: ['Platform retak di belakang Do-yun; ia melompat tepat sebelum jatuh ke abu.'] },
          { bg: '#0a0b1a', h: rgc('player', 0, 'height:92%;width:62%'), say: ['DO-YUN', 'Menara...? Oracle tidak pernah menyebut kata itu.', 'left:6px;top:8px;max-width:92%', 'thk'] }
        ]}
      ]
    },
    a_tk10: {
      title: 'GERBANG A • TK.10: BARZUL, RAJA IBLIS',
      pages: [
        { title: 'BOSS TK.10', sub: 'BARZUL, RAJA IBLIS', tag: 'BUKA BAB 5', col: '#b46bff' },
        { lay: 'v3', p: [
          { bg: '#220c36', h: rgc('baran', 1, 'height:112%;width:80%'), say: ['BARZUL', 'Kalau kau masih punya nyali, naik ke atap abu. Lihat langit sebenarnya.', 'left:6px;top:8px;max-width:92%', 'vil'] },
          { bg: '#140c28', cls: 'flash', h: rgc('player', 0, 'height:96%;width:68%'), sfx: ['BOOOOM!', 'right:8px;top:10px', '#ffcf5a'], cap: ['Segel abu retak; gerbang menuju Bab 5 terbuka lebar.'] },
          { bg: '#0b0e1e', h: propStair, say: ['ORACLE', 'Data tidak sinkron... Menara Abu terdaftar sebagai "Titik Kunci".', 'left:6px;top:8px;max-width:92%', 'sys'] }
        ]}
      ]
    },

    // GERBANG KARMIN — NYALA KEENAM
    r_tk1: {
      title: 'KARMIN • TK.1: BADAI TANPA SUARA',
      pages: [
        { title: 'GERBANG KARMIN', sub: 'BADAI TANPA SUARA', tag: 'TINGKAT 1', col: '#ff3355' },
        { lay: 'v3', p: [
          { bg: '#0a1828', h: propFrost, cap: ['Salju turun berwarna merah pucat. Di bawah es tampak lencana hunter Asosiasi yang hilang.'] },
          { bg: '#160d18', cls: 'sepia', h: rgc('player', 0, 'height:94%;width:66%'), say: ['DO-YUN', 'Tunggu... bagaimana bunyi tawa Seo-ah dulu? Kenapa makin kabur?', 'left:6px;top:8px;max-width:92%', 'thk'] },
          { bg: '#08182a', h: rgc('frost', 1, 'height:98%;width:72%'), say: ['ORACLE', 'Pemudaran ingatan adalah harga normal. Lanjutkan misi.', 'left:6px;top:6px;max-width:92%', 'sys'] }
        ]}
      ]
    },
    r_tk5: {
      title: 'KARMIN • TK.5: KSATRIA ES YANG MEMBEKU',
      pages: [
        { title: 'ELITE TK.5', sub: 'KSATRIA ES YANG MEMBEKU', tag: 'KUNCI TK.6', col: '#ff3355' },
        { lay: 'v3', p: [
          { bg: '#081c2e', h: propFrost + rgc('frost', 1, 'height:102%;width:72%'), say: ['KSATRIA ES', 'Hancurkan segel beku... aku dulu juga mendengar suara yang sama.', 'left:6px;top:8px;max-width:92%', 'vil'] },
          { bg: '#0b2236', cls: 'spd', h: rgc('player', 0, 'height:96%;width:66%'), sfx: ['CRACK!', 'right:10px;top:12px', '#38bdf8'], cap: ['Dua segel pecah; ksatria itu tersenyum lega sebelum larut jadi salju.'] },
          { bg: '#0a1424', h: rgc('player', 0, 'height:92%;width:62%'), say: ['DO-YUN', 'Dia... mantan Penjaga Suar.', 'left:6px;top:8px;max-width:92%', 'thk'] }
        ]}
      ]
    },
    r_tk10: {
      title: 'KARMIN • TK.10: RAKSASA ES KUNO',
      pages: [
        { title: 'BOSS TK.10', sub: 'RAKSASA ES KUNO', tag: 'BUKA BAB 6', col: '#ff3355' },
        { lay: 'v3', p: [
          { bg: '#071b2c', h: rgc('frost', 1, 'height:112%;width:80%'), say: ['RAKSASA ES', 'Dingin ini menjaga tiga jiwa tetap utuh... jangan patahkan sembarangan.', 'left:6px;top:8px;max-width:92%', 'vil'] },
          { bg: '#200a14', cls: 'red', h: rgc('morgrath', 1, 'height:108%;width:76%'), say: ['MORGATH', 'Kali ini jangan lari, Penjaga. Temui aku di balik badai.', 'left:6px;top:8px;max-width:92%', 'vil'] },
          { bg: '#0a1626', h: propFrost, cap: ['Jejak darah di atas salju menuntun ke Bab 6 • Regu yang Terkubur.'] }
        ]}
      ]
    },

    // GERBANG S — PULAU KARANG KABUT (NYALA KETUJUH)
    s_tk1: {
      title: 'GERBANG S • TK.1: PESISIR YANG RETAK',
      pages: [
        { title: 'GERBANG S', sub: 'PULAU KARANG KABUT', tag: 'TINGKAT 1', col: '#ffcc33' },
        { lay: 'v3', p: [
          { bg: '#0c081a', h: propSea, cap: ['Ombak hitam menghantam karang. Dari dasar laut terdengar detak jantung raksasa.'] },
          { bg: '#100c24', h: rgc('antqueen', 1, 'height:96%;width:72%'), say: ['YOON SO-RA (RADIO)', 'Do-yun! Kawanan tidak lari ke kota—mereka berjaga tepat di atas lubang!', 'left:6px;top:6px;max-width:92%', 'sys'] },
          { bg: '#0d1426', cls: 'spd', h: rgc('player', 0, 'height:94%;width:66%'), say: ['DO-YUN', 'Satu nyala lagi. Aku harus tahu kebenaran semuanya hari ini.', 'right:6px;top:8px'] }
        ]}
      ]
    },
    s_tk5: {
      title: 'GERBANG S • TK.5: RATU KAWANAN MUDA',
      pages: [
        { title: 'ELITE TK.5', sub: 'RATU KAWANAN MUDA', tag: 'KUNCI TK.6', col: '#ffcc33' },
        { lay: 'v3', p: [
          { bg: '#100a20', h: propSea + rgc('antqueen', 1, 'height:102%;width:74%'), say: ['RATU MUDA', 'Jangan pecahkan telur ini! Lubang laut tidak boleh terbuka!', 'left:6px;top:8px;max-width:92%', 'vil'] },
          { bg: '#16122c', cls: 'spd', h: rgc('player', 0, 'height:96%;width:66%'), sfx: ['KRAK!', 'right:10px;top:12px', '#ffcc33'], cap: ['Dua Telur Sarang pecah; getaran laut justru makin keras.'] },
          { bg: '#0e1022', h: rgc('player', 0, 'height:92%;width:62%'), say: ['ORACLE', 'Hampir selesai. Nyala ketujuh menunggu di bawah karang.', 'left:6px;top:8px;max-width:92%', 'sys'] }
        ]}
      ]
    },
    s_tk10: {
      title: 'GERBANG S • TK.10: INDUK BAWAH KARANG',
      pages: [
        { title: 'BOSS TK.10', sub: 'RATU KAWANAN, INDUK BAWAH KARANG', tag: 'BUKA BAB 7', col: '#ffcc33' },
        { lay: 'v3', p: [
          { bg: '#140a24', h: rgc('antqueen', 1, 'height:112%;width:82%'), say: ['RATU KAWANAN', 'Kalau kau mengambil nyala terakhir ini, langit sendiri akan runtuh!', 'left:6px;top:8px;max-width:92%', 'vil'] },
          { bg: '#1c1208', cls: 'flash', h: rgc('player', 0, 'height:96%;width:68%'), sfx: ['BRAAAK!', 'right:8px;top:10px', '#ffcf5a'], cap: ['Induk bawah karang tumbang; cahaya emas ketujuh menyinari dasar laut.'] },
          { bg: '#0b0e1e', h: propSea, say: ['ORACLE', 'Bab 7 terbuka. Siapkan dirimu, Penjaga.', 'left:6px;top:8px;max-width:92%', 'sys'] }
        ]}
      ]
    }
  };

  for (var gk in G_COMICS) NOCTIS.comic.data[gk] = G_COMICS[gk];

  var PREFIX = ['e', 'd', 'c', 'b', 'a', 'r', 's'];

  // 1) Putar komik Tk.1 otomatis saat pertama kali masuk Gerbang D–S Tingkat 1
  if (typeof window.startTier === 'function') {
    var _origStartTierGC = window.startTier;
    window.startTier = function(gi, t) {
      if (gi >= 1 && gi <= 6 && t === 1) {
        var key = PREFIX[gi] + '_tk1';
        var seen = window.ST && ST.prog && ST.prog.seenSeq && ST.prog.seenSeq[key];
        if (!seen && NOCTIS.comic.data[key]) {
          NOCTIS.comic.play(key, { force: false }, function(){ _origStartTierGC(gi, t); });
          return;
        }
      }
      return _origStartTierGC.apply(this, arguments);
    };
  }

  // 2) Putar komik Tk.5 & Tk.10 otomatis usai menang pertama kali di Gerbang D–S
  if (typeof rollLoot === 'function') {
    var _origRLGC = rollLoot;
    rollLoot = function(gi, grade) {
      var prevMax = (window.ST && ST.prog && Array.isArray(ST.prog.gateMax)) ? (ST.prog.gateMax[gi] || 0) : 0;
      var R = _origRLGC.apply(this, arguments);
      try {
        var g = window.B && B.g;
        if (g && gi >= 1 && gi <= 6 && (g.tier === 5 || g.tier === 10) && prevMax < g.tier) {
          var key = PREFIX[gi] + '_tk' + g.tier;
          if (NOCTIS.comic.data[key]) setTimeout(function(){ NOCTIS.comic.play(key, { force: false }); }, 1400);
        }
      } catch (e) { NOCTIS.logError('gateComicLoot', e); }
      return R;
    };
  }

  // 3) Rapikan Arsip Komik di Pengaturan & Title Screen menjadi 37 Koleksi Terkelompok
  var GROUPS = [
    {
      label: 'PROLOG, BAB 1–8 & SEO-AH',
      btns: [
        ['prolog','Prolog (9)','gold'], ['bab1','Bab 1',''], ['seoah_1','Seo-ah 1',''],
        ['bab2','Bab 2',''], ['bab3','Bab 3',''], ['seoah_2','Seo-ah 2',''],
        ['bab4','Bab 4',''], ['bab5','Bab 5',''], ['seoah_3','Seo-ah 3',''],
        ['bab6','Bab 6',''], ['bab7','Bab 7',''], ['bab8','Bab 8','gold']
      ]
    },
    {
      label: 'GERBANG E – S (TK.1 • TK.5 • TK.10)',
      btns: [
        ['e_tk1','E Tk.1',''], ['e_tk5','E Tk.5',''], ['e_tk10','E Tk.10',''],
        ['d_tk1','D Tk.1',''], ['d_tk5','D Tk.5',''], ['d_tk10','D Tk.10',''],
        ['c_tk1','C Tk.1',''], ['c_tk5','C Tk.5',''], ['c_tk10','C Tk.10',''],
        ['b_tk1','B Tk.1',''], ['b_tk5','B Tk.5',''], ['b_tk10','B Tk.10',''],
        ['a_tk1','A Tk.1',''], ['a_tk5','A Tk.5',''], ['a_tk10','A Tk.10',''],
        ['r_tk1','Krm Tk.1',''], ['r_tk5','Krm Tk.5',''], ['r_tk10','Krm Tk.10',''],
        ['s_tk1','S Tk.1',''], ['s_tk5','S Tk.5',''], ['s_tk10','S Tk.10','']
      ]
    },
    {
      label: 'MENARA FAJAR & ENDING',
      btns: [
        ['tw_99','L99 Morgath',''], ['tw_100','L100 Nyx-Ra','gold'],
        ['ending_a','Ending A',''], ['ending_b','Ending B','']
      ]
    }
  ];

  function buildGroupedArch(attr) {
    return GROUPS.map(function(gr){
      return '<div class="cmkGrp"><small>' + gr.label + '</small><div class="flmArch">' +
        gr.btns.map(function(b){
          return '<button class="btn sm ' + b[2] + '" ' + attr + '="' + b[0] + '">' + b[1] + '</button>';
        }).join('') + '</div></div>';
    }).join('');
  }

  if (window.VIEWS && typeof VIEWS.set === 'function') {
    var _origVSetGC = VIEWS.set;
    VIEWS.set = function() {
      return _origVSetGC()
        .replace(/ARSIP KOMIK VISUAL \([^)]+\)/, 'ARSIP KOMIK VISUAL (' + Object.keys((window.NOCTIS && NOCTIS.comic && NOCTIS.comic.data) || {}).length + ' KOLEKSI • ' + ((window.NOCTIS && NOCTIS.comic && NOCTIS.comic.count) ? NOCTIS.comic.count() : 0) + ' HAL)')
        .replace('Buka langsung seluruh komik Prolog, Gerbang E, Bab 1–8, Seo-ah 1–3, Menara L99/L100, dan Ending A/B kapan saja.', 'Lengkap 37 koleksi: Prolog, Gerbang E–S (Tk.1, Tk.5, Tk.10), Bab 1–8, Seo-ah 1–3, Menara L99/L100, dan Ending A/B.')
        .replace(/<div class="flmArch" style="margin-top:6px">[\s\S]*?<\/div>/, buildGroupedArch('data-cmk-set'));
    };
  }

  // Arsip Komik tidak lagi disisipkan di Pengaturan Menu Awal (#tSet); cukup di Pengaturan -> Lainnya
  if (typeof window.openTitleSet === 'function') {
    var _origTSGC = window.openTitleSet;
    window.openTitleSet = function() {
      var r = _origTSGC.apply(this, arguments);
      var oldC = document.getElementById('tSetComic');
      if (oldC && oldC.parentNode) oldC.parentNode.removeChild(oldC);
      return r;
    };
  }
})();
;

/* === id="noctis-tujuh-nyala-v56" === */
/* =====================================================================
   NOCTIS v5.8 — POLISH GAMEPLAY, VISUAL FINAL BOSS & LOGIKA RPG
   1) Tempa Serpihan Bara (m_bara) di tab EVOLUSI
   2) Efek tempur nyata 7 Echo + penghitung uses++ -> memoriesLost + HUD Echo
   3) Pilihan moral Bab 1 / Bab 6 / Bab 7 (askMoralBab7) & nada Oracle
   4) Badge permanen PERISAI AKTIF di bar HP boss (#btTop)
   5) Aura/tampilan final boss unik Nyx-Ra (L100) & Morgath (L99)
   ===================================================================== */
(function(){
  'use strict';
  if (!window.NOCTIS || !NOCTIS.prog) return;

  // CSS Polish v5.7 (Badge Perisai, HUD Echo, Aura Nyx-Ra & Morgath L99)
  if (!document.getElementById('noctis-v57-css')) {
    var st = document.createElement('style');
    st.id = 'noctis-v57-css';
    st.textContent =
      '#btHudTags{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px;margin-top:4px;pointer-events:none}' +
      '#btShieldBadge{display:none;font:800 9px/1 Orbitron,sans-serif;letter-spacing:.12em;color:#fff4c2;background:linear-gradient(90deg,rgba(140,20,38,.92),rgba(196,112,18,.92));border:1px solid #ffcf5a;padding:3px 7px;border-radius:3px;box-shadow:0 0 10px rgba(255,190,60,.55);animation:v57Pulse 1.1s ease-in-out infinite alternate}' +
      '#btShieldBadge.on{display:inline-flex;align-items:center;gap:4px}' +
      '#echoHud{display:none;margin-left:auto;font:700 9px/1 Orbitron,sans-serif;letter-spacing:.1em;color:#b8f3ff;background:rgba(6,24,44,.86);border:1px solid rgba(70,220,255,.55);padding:3px 7px;border-radius:3px;box-shadow:0 0 8px rgba(63,182,255,.35)}' +
      '#echoHud.on{display:inline-flex;align-items:center;gap:4px}' +
      '#echoHud.used{color:#94a3b8;border-color:rgba(148,163,184,.4);box-shadow:none}' +
      '#echoHud.ban{color:#fda4af;border-color:rgba(244,63,94,.6);box-shadow:none}' +
      '@keyframes v57Pulse{from{opacity:.82;transform:scale(1)}to{opacity:1;transform:scale(1.03)}}' +
      '#btF.nyxra{filter:hue-rotate(255deg) saturate(1.45) brightness(1.16) drop-shadow(0 0 22px #ffcf5a) drop-shadow(0 0 42px #9b5cff)!important}' +
      '#btF.morgath99{filter:contrast(1.12) saturate(1.25) drop-shadow(0 0 18px #ff2d55) drop-shadow(0 0 34px #4c0519)!important}' +
      '#btCam.nyxArena::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 35%,rgba(255,207,90,.12),rgba(98,38,168,.18) 55%,rgba(4,2,12,.58) 100%);z-index:0}' +
      'body.lite #btF.nyxra,body.lite #btF.morgath99{filter:none!important}' +
      '#btNyxCrown{display:none;font:900 8px/1 Orbitron,sans-serif;letter-spacing:.18em;color:#ffcf5a;background:rgba(46,16,80,.9);border:1px solid #ffcf5a;padding:2px 5px;border-radius:2px;margin-left:4px}' +
      '#btNyxCrown.on{display:inline-block}';
    document.head.appendChild(st);
  }

  var ECHO_DESC = {
    echo_crownless: 'Tiap serangan ke-3 meledakkan racun bara (+45% dmg dasar).',
    echo_breath: 'Saat menerima serangan berat (>10% HP), pulih +4% HP.',
    echo_illusion: '1x per battle: menyerap penuh serangan musuh pertama.',
    echo_vargo: 'Serangan kritis mendapat +12% bonus damage.',
    echo_ash: 'Tiap 5 detik membakar musuh dengan ledakan abu.',
    echo_frost: '1x per battle saat HP <45%: Ledakan Es + pulih 12% HP.',
    echo_queen: 'Tiap 5 detik kawanan kecil menyerang musuh.'
  };

  var ECHO_SHORT = {
    echo_crownless: 'Mahkota',
    echo_breath: 'Napas',
    echo_illusion: 'Ilusi',
    echo_vargo: 'Vargo',
    echo_ash: 'Abu',
    echo_frost: 'Es',
    echo_queen: 'Kawanan'
  };

  function getActiveEcho(curChId) {
    var id = window.ST && ST.prog && ST.prog.activeEcho;
    if (!id) return null;
    var chk = NOCTIS.prog.canUseEcho(id, curChId || 0);
    return chk.ok ? id : null;
  }

  function currentChapterIdInBattle() {
    if (!window.B || !B.g || B.g.mode !== 'story' || !B.g.n) return 0;
    var m = B.g.n.match(/Bab (\d+)/);
    return m ? +m[1] : 0;
  }

  function currentTowerFloorInBattle() {
    if (!window.B || !B.g || B.g.mode !== 'tower' || !B.g.n) return 0;
    var m = B.g.n.match(/Lantai (\d+)/);
    return m ? +m[1] : 0;
  }

  function oracleTone(mem) {
    if (mem >= 5) return '[SUAR: STABIL] Penjaga. Emosi terdeteksi tidak efisien. Lanjutkan.';
    if (mem >= 2) return 'Ingatan tertentu mulai kabur. Fokus pada nyala yang tersisa.';
    return 'Aku siap memandumu. Pastikan HP & gear cukup sebelum masuk gerbang.';
  }

  // Penghitung pemakaian Echo -> menggerus ingatan Seo-ah tiap 5 pemicu (maks 7)
  function recordEchoUse(echoId) {
    if (!echoId || !window.ST) return;
    ST.echo = ST.echo || {};
    ST.echo[echoId] = ST.echo[echoId] || { unlocked: 1, named: 1, uses: 0 };
    ST.echo[echoId].uses = (ST.echo[echoId].uses || 0) + 1;
    ST.prog = ST.prog || {};
    ST.prog.echoTotalUses = (ST.prog.echoTotalUses || 0) + 1;
    if (ST.prog.echoTotalUses % 5 === 0 && (ST.prog.memoriesLost || 0) < 7) {
      ST.prog.memoriesLost = Math.min(7, (ST.prog.memoriesLost || 0) + 1);
      try {
        if (typeof save === 'function') save();
        if (typeof sys === 'function') sys('INGATAN MEMUDAR • Gema menggerus memori (' + ST.prog.memoriesLost + '/7)', 2200);
      } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
    }
  }

  // Modal Pilihan Moral Bab 7 (Izinkan Morgath membantu vs Potong jalur sendiri)
  function askMoralBab7(onDone) {
    var old = document.getElementById('moralOv');
    if (old) old.remove();
    var ov = document.createElement('div');
    ov.id = 'moralOv';
    ov.innerHTML =
      '<div class="mb">' +
        '<h3>MOMEN MORAL • BAB 7</h3>' +
        '<p>Di tepi Pulau Karang Kabut, Morgath menawarkan diri memotong gelombang kawanan di garis belakang—tapi ia meminta sebagian gema suarmu.</p>' +
        '<div class="mbtns">' +
          '<button class="btn gold" id="mB7Accept">IZINKAN MORGATH MEMBANTU<br><small style="opacity:.85">+8% DMG & +10% Crit DMG • +250 Gem (Ingatan -1)</small></button>' +
          '<button class="btn" id="mB7Refuse">POTONG JALUR SENDIRI<br><small style="opacity:.8">-10% Damage Masuk • +2 Serpihan Bara & 1.500 G</small></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
    ov.querySelector('#mB7Accept').onclick = function() {
      ST.prog = ST.prog || {};
      ST.prog.moralBab7 = 'accept';
      ST.prog.memoriesLost = Math.min(7, (ST.prog.memoriesLost || 0) + 1);
      if (typeof addGem === 'function') addGem(250);
      try { if (typeof save === 'function') save(); if (typeof notify === 'function') notify('info', 'BANTUAN MORGATH DITERIMA', '+8% DMG & +10% Crit DMG (+250 Gem), namun 1 ingatan memudar.'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
      ov.remove(); onDone && onDone('accept');
    };
    ov.querySelector('#mB7Refuse').onclick = function() {
      ST.prog = ST.prog || {};
      ST.prog.moralBab7 = 'refuse';
      ST.inv = ST.inv || {};
      ST.inv.m_bara = (ST.inv.m_bara || 0) + 2;
      if (typeof addGold === 'function') addGold(1500);
      try { if (typeof save === 'function') save(); if (typeof notify === 'function') notify('reward', 'JALUR MANDIRI DIPILIH', '-10% Damage masuk permanen (+2 Serpihan Bara & 1.500 Gold).'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
      ov.remove(); onDone && onDone('refuse');
    };
  }

  NOCTIS.rpg = {
    echoDesc: ECHO_DESC,
    getActiveEcho: getActiveEcho,
    recordEchoUse: recordEchoUse,
    askMoralBab7: askMoralBab7,
    oracleTone: oracleTone,
    forgeCost: function(lv) { return { bara: 3, gold: 5000 + lv * 2500 }; },
    forgeBara: function() {
      ST.prog = ST.prog || {};
      var lv = ST.prog.baraForge || 0;
      if (lv >= 10) { if (typeof notify === 'function') notify('info', 'TEMPA BARA MAKS', 'Tempa Serpihan Bara sudah mencapai Lv 10.'); return false; }
      var c = NOCTIS.rpg.forgeCost(lv);
      var haveBara = (ST.inv && ST.inv.m_bara) || 0;
      if (haveBara < c.bara) { if (typeof notify === 'function') notify('warn', 'BAHAN KURANG', 'Butuh ' + c.bara + ' Serpihan Bara (dari Elite Tk.5 semua Gerbang).'); return false; }
      if ((ST.gold || 0) < c.gold) { if (typeof notify === 'function') notify('warn', 'GOLD KURANG', 'Butuh ' + fmt(c.gold) + ' Gold.'); return false; }
      ST.inv.m_bara = haveBara - c.bara;
      ST.gold -= c.gold;
      ST.prog.baraForge = lv + 1;
      try { if (typeof save === 'function') save(); if (typeof sfx === 'function') sfx('arise'); if (typeof notify === 'function') notify('reward', 'TEMPA BARA LV.' + (lv + 1), '+3% Damage & +25 HP Maks permanen!'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
      return true;
    }
  };

  // 1) UI Tempa Serpihan Bara di tab EVOLUSI
  if (window.VIEWS && typeof VIEWS.evo === 'function') {
    var _origVEvo56 = VIEWS.evo;
    VIEWS.evo = function() {
      var h = _origVEvo56();
      var lv = (ST.prog && ST.prog.baraForge) || 0;
      var have = (ST.inv && ST.inv.m_bara) || 0;
      var c = NOCTIS.rpg.forgeCost(lv);
      var box = '<div class="flmBox" style="margin-top:10px;border-color:rgba(255,140,60,.45)">' +
        '<div class="ft"><span style="color:#ff9e5e">TEMPA SERPIHAN BARA</span><span>LV ' + lv + '/10</span></div>' +
        '<p class="muted" style="font-size:12px;margin:6px 0">Ubah <b>Serpihan Bara</b> (drop Elite Tk.5 di 7 Gerbang) menjadi kekuatan permanen. Bonus aktif: <b style="color:#46f0a0">+' + (lv * 3) + '% DMG & +' + (lv * 25) + ' HP</b>.</p>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
        '<small style="color:#cbd5e1">Dimiliki: <b>' + have + '</b> Bara • Biaya: ' + c.bara + ' Bara + ' + fmt(c.gold) + ' G</small>' +
        '<button class="btn sm ' + (lv < 10 && have >= c.bara ? 'gold' : '') + '" id="btnForgeBara" ' + (lv >= 10 ? 'disabled' : '') + '>' + (lv >= 10 ? 'MAKS' : 'TEMPA') + '</button></div></div>';
      return h + box;
    };
  }
  if (window.BIND && typeof BIND.evo === 'function') {
    var _origBEvo56 = BIND.evo;
    BIND.evo = function() {
      _origBEvo56();
      var bt = document.getElementById('btnForgeBara');
      if (bt) bt.onclick = function() { if (NOCTIS.rpg.forgeBara()) render(true); };
    };
  }

  // 2) Tombol PILIH / AKTIF untuk Echo #1–7 di tab CERITA + jumlah pakai
  if (window.VIEWS && typeof VIEWS.story === 'function') {
    var _origVStory56 = VIEWS.story;
    VIEWS.story = function() {
      var h = _origVStory56();
      var ech = (window.ST && ST.echo) || {};
      var act = (window.ST && ST.prog && ST.prog.activeEcho) || '';
      var unlocked = NOCTIS.prog.CHAPTERS.filter(function(c){ return c.echoId && ech[c.echoId] && ech[c.echoId].unlocked && ech[c.echoId].named; });
      if (!unlocked.length) return h;
      var html = '<div class="flmBox" style="margin-top:8px"><div class="ft"><span>ECHO AKTIF (MAKS 1)</span><span>' + (act ? '1/1' : '0/1') + '</span></div>' +
        unlocked.map(function(c){
          var isOn = act === c.echoId;
          var uses = (ech[c.echoId] && ech[c.echoId].uses) || 0;
          return '<div class="echoRow" style="margin-top:5px"><div><b style="color:' + (isOn ? '#46f0a0' : '#ffcf5a') + '">' + NOCTIS.escHtml(c.echoName) + '</b> <small style="color:#94a3b8">(dipakai ' + uses + 'x)</small><br><small class="muted">' +
            NOCTIS.escHtml(ECHO_DESC[c.echoId] || '') + '</small></div>' +
            '<button class="btn sm ' + (isOn ? '' : 'gold') + '" data-eqecho="' + c.echoId + '">' + (isOn ? 'LEPAS' : 'PAKAI') + '</button></div>';
        }).join('') + '</div>';
      return h + html;
    };
  }
  if (window.BIND && typeof BIND.story === 'function') {
    var _origBStory56 = BIND.story;
    BIND.story = function() {
      _origBStory56();
      document.querySelectorAll('[data-eqecho]').forEach(function(b){
        b.onclick = function() {
          var id = b.dataset.eqecho;
          ST.prog = ST.prog || {};
          ST.prog.activeEcho = (ST.prog.activeEcho === id) ? null : id;
          try { save(); sfx('equip'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
          render(true);
        };
      });
    };
  }

  // 3) Jejak Moral, Bonus & Nada Oracle (memoriesLost) di tab STATUS
  if (window.VIEWS && typeof VIEWS.status === 'function') {
    var _origVStatus56 = VIEWS.status;
    VIEWS.status = function() {
      var h = _origVStatus56();
      var p = (window.ST && ST.prog) || {};
      var mem = p.memoriesLost || 0;
      var m1 = p.moralBab1 === 'share' ? 'Bagi Nyala (+5% Heal)' : p.moralBab1 === 'take' ? 'Ambil Bara (+6% DMG)' : 'Belum dipilih';
      var m6 = p.moralBab6 === 'free' ? 'Bebaskan Regu (+8% HP)' : p.moralBab6 === 'break' ? 'Pecah Kristal (+8% DMG)' : 'Belum dipilih';
      var m7 = p.moralBab7 === 'accept' ? 'Terima Morgath (+8% DMG, +10% Crit DMG)' : p.moralBab7 === 'refuse' ? 'Potong Sendiri (-10% DMG Masuk)' : 'Belum dipilih';
      var box = '<div class="flmBox" style="margin-top:8px"><div class="ft"><span>ORACLE & JEJAK MORAL</span><span>MEMORI PUDAR ' + mem + '/7</span></div>' +
        '<p class="muted" style="font-size:11px;margin:4px 0;font-style:italic">“' + NOCTIS.escHtml(oracleTone(mem)) + '”</p>' +
        '<div style="font-size:11px;color:#cbd5e1;display:grid;gap:2px">' +
        '<span>• Bab 1: <b>' + m1 + '</b></span>' +
        '<span>• Bab 6: <b>' + m6 + '</b></span>' +
        '<span>• Bab 7: <b>' + m7 + '</b></span>' +
        '<span>• Tempa Bara: <b>Lv ' + (p.baraForge || 0) + '/10</b> • Echo dipakai: <b>' + (p.echoTotalUses || 0) + 'x</b></span></div></div>';
      return h + box;
    };
  }

  // 4) Efek Tempur Nyata: Echo #1–7 + Bara Forge + Moral Bab 1 / 6 / 7
  var _hitCnt = 0, _echoTickT = 0;
  if (typeof hitFx === 'function') {
    var _origHitFx56 = hitFx;
    hitFx = function(dmg, crit, o) {
      var res = _origHitFx56.apply(this, arguments);
      try {
        if (!window.B || !B.on || !B.F || B.F.hp <= 0 || !dmg) return res;
        var echoId = getActiveEcho(currentChapterIdInBattle());
        if (echoId === 'echo_vargo' && crit && typeof bonusDmg === 'function') {
          bonusDmg(Math.max(1, Math.round(dmg * 0.12)), 'ECHO VARGO', o);
          recordEchoUse('echo_vargo');
        }
        _hitCnt++;
        if (echoId === 'echo_crownless' && _hitCnt % 3 === 0 && typeof bonusDmg === 'function') {
          bonusDmg(Math.max(5, Math.round(dmg * 0.45)), 'RACUN ECHO', o);
          recordEchoUse('echo_crownless');
        }
      } catch (e) { NOCTIS.logError('v56Hit', e); }
      return res;
    };
  }

  if (typeof pHurt === 'function') {
    var _origPHurt56 = pHurt;
    pHurt = function(dmg, o) {
      try {
        if (window.B && B.on) {
          var p = (window.ST && ST.prog) || {};
          if (p.moralBab7 === 'refuse' && dmg > 0) dmg = Math.max(1, Math.round(dmg * 0.90));
          var echoId = getActiveEcho(currentChapterIdInBattle());
          if (echoId === 'echo_illusion' && !B._echoIllUsed) {
            B._echoIllUsed = true;
            recordEchoUse('echo_illusion');
            try { if (typeof sys === 'function') sys('ECHO: Ilusi yang Tersisa menyerap serangan!', 1600); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
            return;
          }
          var out = _origPHurt56.call(this, dmg, o);
          if (echoId === 'echo_breath' && dmg > maxHp() * 0.1 && window.ST) {
            ST.hp = Math.min(maxHp(), ST.hp + Math.round(maxHp() * 0.04));
            recordEchoUse('echo_breath');
            try { if (typeof sys === 'function') sys('ECHO: Napas di Dinding (+4% HP)', 1200); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
          }
          if (echoId === 'echo_frost' && !B._echoFrUsed && window.ST && ST.hp < maxHp() * 0.45) {
            B._echoFrUsed = true;
            ST.hp = Math.min(maxHp(), ST.hp + Math.round(maxHp() * 0.12));
            recordEchoUse('echo_frost');
            if (typeof bonusDmg === 'function' && B.F) bonusDmg(Math.max(30, Math.round(B.F.max * 0.08)), 'LEDAKAN ES');
          }
          return out;
        }
      } catch (e) { NOCTIS.logError('v56Hurt', e); }
      return _origPHurt56.apply(this, arguments);
    };
  }

  // Periodic Echo effects (echo_ash & echo_queen) hemat baterai via scheduler
  NOCTIS.scheduler.every('v56EchoTick', 5000, function() {
    if (!window.B || !B.on || B.over || B.paused || !B.F || B.F.hp <= 0 || (B.bossShielded && !(B.objs || []).some(o => o && o.hp > 0))) return;
    _echoTickT = Date.now();
    var echoId = getActiveEcho(currentChapterIdInBattle());
    if (echoId === 'echo_ash' && typeof bonusDmg === 'function') {
      bonusDmg(Math.max(20, Math.round(B.F.max * 0.025)), 'ABU ECHO');
      recordEchoUse('echo_ash');
    } else if (echoId === 'echo_queen' && typeof bonusDmg === 'function') {
      bonusDmg(Math.max(20, Math.round(B.F.max * 0.03)), 'KAWANAN ECHO');
      recordEchoUse('echo_queen');
    }
  }, { runWhileHidden: false });

  // 5) HUD Battle Polish (PERISAI AKTIF, Echo Aktif live, Aura Nyx-Ra L100 / Morgath L99) & trigger moralBab7
  function ensureHudTags() {
    var top = document.getElementById('btTop');
    if (!top) return null;
    var wrap = document.getElementById('btHudTags');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'btHudTags';
      wrap.innerHTML = '<span id="btShieldBadge"></span><span id="echoHud"></span>';
      top.appendChild(wrap);
    }
    var fn = document.getElementById('bfN');
    if (fn && !document.getElementById('btNyxCrown')) {
      var cr = document.createElement('em');
      cr.id = 'btNyxCrown';
      cr.textContent = 'BOSS FINAL';
      fn.parentNode.insertBefore(cr, fn.nextSibling);
    }
    return wrap;
  }

  var _v57WasOn = false;
  NOCTIS.scheduler.every('v57BattleHud', 250, function() {
    if (!window.B || !B.on) {
      if (_v57WasOn) {
        _v57WasOn = false;
        var btF0 = document.getElementById('btF');
        var btC0 = document.getElementById('btCam');
        if (btF0) btF0.classList.remove('nyxra', 'morgath99');
        if (btC0) btC0.classList.remove('nyxArena');
        var cr0 = document.getElementById('btNyxCrown');
        if (cr0) cr0.classList.remove('on');
      }
      if (window.ST && ST.prog && ST.prog.chapterClear >= 7 && !ST.prog.moralBab7) {
        if (!document.getElementById('moralOv') && !document.getElementById('cmx') && !document.getElementById('endOv')) {
          askMoralBab7();
        }
      }
      return;
    }
    _v57WasOn = true;
    var btF = document.getElementById('btF');
    var btCam = document.getElementById('btCam');

    ensureHudTags();

    // Badge PERISAI AKTIF permanen saat B.bossShielded nyala
    var sb = document.getElementById('btShieldBadge');
    if (sb) {
      var hasObj = Array.isArray(B.objs) && B.objs.length > 0;
      if (B.bossShielded && hasObj) {
        sb.className = 'on';
        sb.textContent = '🛡 PERISAI AKTIF • HANCURKAN OBJEK (' + B.objs.length + ')';
      } else {
        sb.className = '';
      }
    }

    // Badge Echo Aktif live + status cooldown/pemakaian
    var eh = document.getElementById('echoHud');
    if (eh) {
      var rawEcho = window.ST && ST.prog && ST.prog.activeEcho;
      if (!rawEcho) {
        eh.className = '';
      } else {
        var chId = currentChapterIdInBattle();
        var chk = NOCTIS.prog.canUseEcho(rawEcho, chId);
        var nm = ECHO_SHORT[rawEcho] || rawEcho;
        if (!chk.ok) {
          eh.className = 'on ban';
          eh.textContent = 'ECHO ' + nm + ' • TERKUNCI DI BAB ASAL';
        } else if (rawEcho === 'echo_illusion' && B._echoIllUsed) {
          eh.className = 'on used';
          eh.textContent = 'ECHO ' + nm + ' • TERPAKAI';
        } else if (rawEcho === 'echo_frost' && B._echoFrUsed) {
          eh.className = 'on used';
          eh.textContent = 'ECHO ' + nm + ' • TERPAKAI';
        } else if (rawEcho === 'echo_crownless') {
          eh.className = 'on';
          eh.textContent = 'ECHO ' + nm + ' • ' + (_hitCnt % 3) + '/3';
        } else if (rawEcho === 'echo_ash' || rawEcho === 'echo_queen') {
          var rem = _echoTickT ? Math.max(0, Math.ceil((5000 - (Date.now() - _echoTickT)) / 1000)) : 5;
          eh.className = 'on';
          eh.textContent = 'ECHO ' + nm + ' • ' + (rem > 0 ? rem + 'd' : 'SIAP');
        } else {
          eh.className = 'on';
          eh.textContent = 'ECHO ' + nm + ' • SIAP';
        }
      }
    }

    // Aura unik Nyx-Ra (L100) & Morgath (L99)
    var tf = currentTowerFloorInBattle();
    var cr = document.getElementById('btNyxCrown');
    if (btF) {
      btF.classList.toggle('nyxra', tf === 100);
      btF.classList.toggle('morgath99', tf === 99);
    }
    if (btCam) btCam.classList.toggle('nyxArena', tf === 100);
    if (cr) cr.classList.toggle('on', tf === 100);
  }, { runWhileHidden: false });

  // Reset flags sekali-per-battle tiap masuk battle baru
  if (typeof enterGate === 'function') {
    var _origEnter56 = enterGate;
    enterGate = function(g) {
      _hitCnt = 0;
      _echoTickT = Date.now();
      if (window.B) { B._echoIllUsed = false; B._echoFrUsed = false; }
      return _origEnter56.apply(this, arguments);
    };
  }
})();
;

/* === id="noctis-patch-slot" === */
/* Contoh patch bersih (uncomment bila dipakai):
NOCTIS.hooks.on('ready', () => {
  // Contoh tambah item baru tanpa edit blok data lama:
  // NOCTIS.registry.addItem('w_nova', { n:'Pedang Nova', type:'weapon', r:'S', price:25000, icon:'sword', stats:{STR:40,AGI:18}, desc:'Ditempa dari bintang.' });
});
*/
;

/* === id="noctis-set-lain-order" === */
(function(){
  'use strict';
  if (!window.VIEWS || typeof VIEWS.set !== 'function') return;

  function placeComicBelowCine(root) {
    if (!root) return;
    var lain = root.querySelector('.scat[data-cat="lain"]');
    if (!lain) return;
    var cine = root.querySelector('#cineFold');
    var comicCard = null;
    root.querySelectorAll('.win').forEach(function(w) {
      var wt = w.querySelector('.wt span');
      if (wt && /ARSIP KOMIK VISUAL/i.test(wt.textContent || '')) comicCard = w;
    });

    var comicFold = root.querySelector('#comicFold');
    if (comicCard && !comicFold) {
      var wtEl = comicCard.querySelector('.wt span');
      var titleTxt = wtEl ? (wtEl.textContent || '').trim() : 'ARSIP KOMIK VISUAL';
      var bodyNodes = [];
      [].slice.call(comicCard.children).forEach(function(ch) {
        if (ch.classList.contains('cn') || ch.classList.contains('wt')) return;
        bodyNodes.push(ch);
      });
      comicFold = document.createElement('details');
      comicFold.className = 'fold';
      comicFold.id = 'comicFold';
      var sum = document.createElement('summary');
      sum.textContent = 'BUKA ' + titleTxt;
      var body = document.createElement('div');
      body.className = 'comicFoldBody';
      bodyNodes.forEach(function(n) { body.appendChild(n); });
      comicFold.appendChild(sum);
      comicFold.appendChild(body);
      if (comicCard.parentNode) comicCard.parentNode.removeChild(comicCard);
    }

    if (cine && cine.parentElement !== lain) {
      lain.appendChild(cine);
    }
    if (comicFold) {
      if (cine && cine.parentElement === lain) {
        cine.after(comicFold);
      } else if (comicFold.parentElement !== lain) {
        lain.appendChild(comicFold);
      }
    }
  }

  var _prevVSetOrder = VIEWS.set;
  VIEWS.set = function() {
    var html = _prevVSetOrder.apply(this, arguments);
    try {
      var wrap = document.createElement('div');
      wrap.innerHTML = html;
      placeComicBelowCine(wrap);
      return wrap.innerHTML;
    } catch (e) {
      window.NOCTIS && NOCTIS.logError('setLainOrder', e);
      return html;
    }
  };

  if (window.BIND && typeof BIND.set === 'function') {
    var _prevBSetOrder = BIND.set;
    BIND.set = function() {
      var r = _prevBSetOrder.apply(this, arguments);
      try {
        placeComicBelowCine(document);
        document.querySelectorAll('[data-cmk-set]').forEach(function(b) {
          if (b.dataset.cmkBound) return;
          b.dataset.cmkBound = '1';
          b.onclick = function() {
            if (typeof playComic === 'function') playComic(b.dataset.cmkSet, { force: true });
            else if (window.NOCTIS && NOCTIS.comic) NOCTIS.comic.play(b.dataset.cmkSet, { force: true });
          };
        });
      } catch (e) {
        window.NOCTIS && NOCTIS.logError('setLainOrderBind', e);
      }
      return r;
    };
  }
})();
;

/* === id="noctis-v510-wave-guard" === */
(function(){
  'use strict';
  if (typeof spawnWave === 'function' && window.NOCTIS && NOCTIS.battleExt) {
    var _origSW510 = spawnWave;
    spawnWave = function(i, first) {
      var res = _origSW510.apply(this, arguments);
      try {
        if (!window.B || !B.on || !B.plan || !B.plan[i]) return res;
        var isFinalWave = (i === B.plan.length - 1);
        if (B._pendingObjs && isFinalWave) {
          var pending = B._pendingObjs; B._pendingObjs = null;
          var _bmax = B.F ? B.F.max : 1000;
          B.bossShielded = true;
          pending.list.forEach(function(spec){
            var hp = Math.max(80, Math.round(_bmax * spec.pct));
            spec.hp = hp; spec.max = hp;
            NOCTIS.battleExt.addObj(spec);
          });
          B.targetObj = pending.firstTarget;
          if (pending.name && typeof bq === 'function' && bq('bfN')) bq('bfN').textContent = pending.name;
          try { if (typeof syncTargetBtn === 'function') syncTargetBtn(); if (pending.msg && typeof sys === 'function') sys(pending.msg, 2600); } catch(_){}
        }
      } catch(e){ if (window.NOCTIS) NOCTIS.logError('v510WaveGuard', e); }
      return res;
    };
  }
  if (typeof enterGate === 'function') {
    var _origEG510 = enterGate;
    enterGate = function(g) {
      if (window.B) B._pendingObjs = null;
      var res = _origEG510.apply(this, arguments);
      try {
        if (window.B && B.on && B.plan && B.plan.length > 1 && B.wi === 0 && B.plan[0].k === 'k' && B.objs && B.objs.length) {
          var savedInit = B.objs.slice();
          var isTk5 = (g && g.gi === 0 && g.tier === 5);
          B._pendingObjs = {
            firstTarget: savedInit[0].id,
            name: isTk5 ? 'Goblin Dukun Bara' : null,
            msg: isTk5 ? 'Hancurkan 3 Totem Bara untuk mematahkan perisai Dukun!' : 'Objek pelindung bos aktif! Gunakan tombol TARGET.',
            list: savedInit.map(function(o){
              return { id: o.id, kind: o.kind, x: o.x, y: o.y, col: o.col, label: o.label, pct: isTk5 ? 0.14 : 0.13, onDestroy: o.onDestroy };
            })
          };
          B.objs = []; B.targetObj = null; B.bossShielded = false;
          if (typeof bq === 'function' && bq('bfN') && B.plan[0]) bq('bfN').textContent = B.plan[0].name + ' (1/' + B.plan.length + ')';
          try { if (typeof syncTargetBtn === 'function') syncTargetBtn(); } catch(_){}
        }
      } catch(e){ if (window.NOCTIS) NOCTIS.logError('v510InitGuard', e); }
      return res;
    };
  }
})();
;
