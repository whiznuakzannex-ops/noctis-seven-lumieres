
/* === id="noctis-overhaul-js" === */
/* =========================================================================
   NOCTIS — OVERHAUL V6: ASSASSIN-MAGE SPEED, LIGHTNING & CINEMATIC ENGINE
   File terpisah untuk merombak:
     1) Sistem hit kilat petir + warna/efek/percikan unik per senjata
     2) Casting skill & animasi skill cepat bertema Assassin-Mage
     3) 8 Cut-scene skill unik (mut, rush, fear, ruler, qsil, xchg, dom, dfear)
     4) Evolusi (evoCine), Bangkit/Arise (ariseFx), Naik Rank (rankCine)
     5) Wilayah Pewaris (domainFx), Ultimate (doUlt/nxUltCine), Intro Boss
     6) Terpasang permanen di game tanpa panel debug/cheat
   ========================================================================= */
(function() {
  "use strict";

  const TAU = Math.PI * 2;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hexA = (h, a) => {
    const s = String(h || "#7dd3fc").replace("#", "");
    const f = s.length === 3 ? s.split("").map(c => c + c).join("") : s.slice(0, 6);
    const n = parseInt(f, 16);
    if (isNaN(n)) return `rgba(125,211,252,${a})`;
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  };

  /* ---------- Web Audio Helper (Assassin-Mage Electric SFX) ---------- */
  const safeSfx = (name, ...args) => { try { if (typeof sfx === "function") sfx(name, ...args); } catch (_) {} };
  function nxZapSfx(pitch = 1, heavy = false) {
    try {
      if (typeof osc === "function") {
        osc({ f: (heavy ? 180 : 620) * pitch, f2: (heavy ? 48 : 190) * pitch, d: heavy ? 0.22 : 0.08, v: heavy ? 0.2 : 0.08, type: heavy ? "sawtooth" : "triangle", rev: 0.22 });
        osc({ f: (heavy ? 920 : 1580) * pitch, f2: (heavy ? 240 : 680) * pitch, t: 0.01, d: heavy ? 0.14 : 0.06, v: heavy ? 0.1 : 0.045, type: "square" });
      }
      if (typeof nz === "function") {
        nz({ ft: "bandpass", f: (heavy ? 1400 : 3200) * pitch, f2: 600 * pitch, d: heavy ? 0.2 : 0.07, v: heavy ? 0.14 : 0.07, q: 1.8 });
      }
    } catch (_) {}
  }

  /* ---------- 1. PROFIL EFEK, WARNA, PETIR & PERCIKAN PER SENJATA ---------- */
  const WEAPON_FX = {
    w_dagger: { n: "Belati Baja",      c1: "#7dd3fc", c2: "#e2e8f0", core: "#ffffff", spark: "needle", bolt: "sharp",   pitch: 1.18 },
    w_kasaka: { n: "Taring Vipera",    c1: "#2ee6a6", c2: "#a3e635", core: "#ecfccb", spark: "drop",   bolt: "fork",    pitch: 1.05 },
    w_gale:   { n: "Belati Angin",     c1: "#5eead4", c2: "#bae6fd", core: "#f0fdfa", spark: "streak", bolt: "arc",     pitch: 1.28 },
    w_knight: { n: "Pedang Ksatria",   c1: "#60a5fa", c2: "#fde047", core: "#fefce8", spark: "diamond",bolt: "heavy",   pitch: 0.90 },
    w_baruka: { n: "Belati Morvak",    c1: "#38bdf8", c2: "#e0f2fe", core: "#ffffff", spark: "shard",  bolt: "crystal", pitch: 1.32 },
    w_ember:  { n: "Pedang Barzul",    c1: "#ff5a1f", c2: "#ffd24a", core: "#fff7ed", spark: "ember",  bolt: "jagged",  pitch: 0.86 },
    w_moon:   { n: "Katana Bulan",     c1: "#c4b5fd", c2: "#7dd3fc", core: "#ffffff", spark: "petal",  bolt: "crescent",pitch: 1.22 },
    w_void:   { n: "Belati Void",      c1: "#a855f7", c2: "#38bdf8", core: "#f3e8ff", spark: "tri",    bolt: "rift",    pitch: 0.96 },
    w_kamish: { n: "Murka Drakar",     c1: "#ff3b1f", c2: "#ffcc33", core: "#fff7ed", spark: "ember",  bolt: "dragon",  pitch: 0.82 },
    w_ss:     { n: "Pedang Gerhana",   c1: "#ff5ec8", c2: "#a855f7", core: "#fdf4ff", spark: "star",   bolt: "helix",   pitch: 1.12 },
    w_sp:     { n: "Kamishvar",        c1: "#ff9d3d", c2: "#ff1e3c", core: "#fef3c7", spark: "ember",  bolt: "dragon",  pitch: 0.78 },
    w_sss:    { n: "Noctis Sovereign", c1: "#ff1e3c", c2: "#ffd24a", core: "#ffffff", spark: "star",   bolt: "royal",   pitch: 0.92 }
  };
  const OFF_ACCENT = {
    o_knife: "#e2e8f0",
    o_baruka: "#7fe0ff",
    o_fang: "#c084fc"
  };

  function getWeaponFx() {
    const eq = (typeof ST !== "undefined" && ST.eq) || {};
    const wid = eq.weapon || "w_dagger";
    const base = WEAPON_FX[wid];
    if (base) {
      return Object.assign({ id: wid, offCol: OFF_ACCENT[eq.off] || null }, base);
    }
    const it = (typeof ITEMS !== "undefined" && ITEMS[wid]) || null;
    const r = (it && it.r) || "C";
    const rCol = (typeof RC !== "undefined" && RC[r]) || "#7dd3fc";
    return {
      id: wid,
      n: (it && it.n) || "Senjata",
      c1: rCol,
      c2: "#ffffff",
      core: "#ffffff",
      spark: r === "S" || r === "SS" || r === "SSS" ? "star" : "diamond",
      bolt: r === "SSS" ? "royal" : "sharp",
      pitch: 1.0,
      offCol: OFF_ACCENT[eq.off] || null
    };
  }

  /* ---------- 2. DRAWING HELPERS (LIGHTNING, SPARKS, RUNES, SPEEDLINES) ---------- */
  function drawLightning(c, x0, y0, x1, y1, col, core, width, branches, jitter) {
    const dx = x1 - x0, dy = y1 - y0;
    const dist = Math.hypot(dx, dy) || 1;
    const segs = Math.max(4, Math.min(16, Math.round(dist / 24)));
    const nx = -dy / dist, ny = dx / dist;
    const pts = [[x0, y0]];
    for (let i = 1; i < segs; i++) {
      const f = i / segs;
      const j = (Math.random() - 0.5) * 2 * (jitter || 20) * Math.sin(f * Math.PI);
      pts.push([x0 + dx * f + nx * j, y0 + dy * f + ny * j]);
    }
    pts.push([x1, y1]);

    c.save();
    c.globalCompositeOperation = "lighter";
    c.lineCap = "round";
    c.lineJoin = "round";

    // Outer glow pass
    c.strokeStyle = hexA(col, 0.42);
    c.lineWidth = width * 3.1;
    c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();

    // Main color bolt
    c.strokeStyle = hexA(col, 0.92);
    c.lineWidth = width * 1.4;
    c.stroke();

    // White hot core
    c.strokeStyle = hexA(core || "#ffffff", 0.96);
    c.lineWidth = Math.max(0.8, width * 0.58);
    c.stroke();

    // Branch forks
    const bCount = branches || 0;
    for (let b = 0; b < bCount; b++) {
      const si = 1 + Math.floor(Math.random() * Math.max(1, pts.length - 2));
      const sp = pts[si];
      const ang = Math.atan2(dy, dx) + (Math.random() < 0.5 ? -1 : 1) * rnd(0.35, 0.95);
      const bl = dist * rnd(0.18, 0.42);
      const ex = sp[0] + Math.cos(ang) * bl;
      const ey = sp[1] + Math.sin(ang) * bl;
      c.strokeStyle = hexA(col, 0.72);
      c.lineWidth = Math.max(0.7, width * 0.75);
      c.beginPath();
      c.moveTo(sp[0], sp[1]);
      c.lineTo((sp[0] + ex) * 0.5 + rnd(-10, 10), (sp[1] + ey) * 0.5 + rnd(-10, 10));
      c.lineTo(ex, ey);
      c.stroke();
    }
    c.restore();
  }

  function drawMagicRing(c, x, y, r, rot, c1, c2, alpha) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = alpha;
    c.strokeStyle = c1;
    c.lineWidth = Math.max(1.2, r * 0.025);
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    c.strokeStyle = c2;
    c.lineWidth = Math.max(0.8, r * 0.015);
    c.beginPath(); c.arc(0, 0, r * 0.84, 0, TAU); c.stroke();
    c.beginPath(); c.arc(0, 0, r * 0.62, 0, TAU); c.stroke();
    // Hexagram / octagram arcane geometry
    c.beginPath();
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * TAU;
      const px = Math.cos(a) * r * 0.84, py = Math.sin(a) * r * 0.84;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.stroke();
    c.save();
    c.rotate(Math.PI / 6);
    c.strokeStyle = c1;
    c.beginPath();
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * TAU;
      const px = Math.cos(a) * r * 0.84, py = Math.sin(a) * r * 0.84;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.stroke();
    c.restore();
    // Floating runes
    const runes = "ᚱᛟᚾᛗᚨᛋᚲᛁᛉ";
    c.fillStyle = c2;
    c.font = `900 ${Math.max(10, Math.round(r * 0.13))}px Orbitron, sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      c.save();
      c.rotate(a);
      c.fillText(runes[i % runes.length], r * 0.92, 0);
      c.restore();
    }
    c.restore();
  }

  /* ---------- 3. EXTEND BATTLE FX (nxBolt, nxSpark, nxCastRing, nxSlashCut) ---------- */
  function installBattleFxHooks() {
    if (typeof fxOne !== "function" || typeof B === "undefined" || fxOne.__nxHooked) return;
    const _prevFxOne = fxOne;
    const hookedFxOne = function(c, o, p) {
      const q = 1 - p;
      if (o.k === "nxBolt") {
        c.save();
        c.globalAlpha = q;
        drawLightning(c, o.x0, o.y0, o.x1, o.y1, o.col, o.core || "#fff", (o.w || 2.8) * (0.4 + q * 0.8), o.br || 2, o.jit || 22);
        c.restore();
        return;
      }
      if (o.k === "nxSpark") {
        const ts = B.ts || 1;
        o.x += o.vx * ts;
        o.y += o.vy * ts;
        o.vy += (o.g || 0.16) * ts;
        o.vx *= 0.95;
        const sz = (o.sz || 4) * (0.35 + q * 0.95);
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = q;
        c.translate(o.x, o.y);
        c.rotate(Math.atan2(o.vy, o.vx));
        c.fillStyle = o.col;
        const shape = o.shape || "diamond";
        if (shape === "streak" || shape === "needle") {
          c.fillRect(-sz * 2.6, -sz * 0.24, sz * 5.2, sz * 0.48);
          c.fillStyle = "#ffffff";
          c.fillRect(-sz * 1.4, -sz * 0.12, sz * 2.8, sz * 0.24);
        } else if (shape === "shard" || shape === "diamond" || shape === "tri") {
          c.beginPath();
          if (shape === "tri") {
            c.moveTo(sz * 1.5, 0); c.lineTo(-sz, -sz * 0.9); c.lineTo(-sz, sz * 0.9);
          } else {
            c.moveTo(sz * 1.6, 0); c.lineTo(0, -sz * 0.68); c.lineTo(-sz * 1.6, 0); c.lineTo(0, sz * 0.68);
          }
          c.closePath();
          c.fill();
          c.fillStyle = "#ffffff";
          c.beginPath(); c.arc(0, 0, sz * 0.25, 0, TAU); c.fill();
        } else if (shape === "star") {
          c.beginPath();
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * TAU;
            const r = i % 2 ? sz * 0.32 : sz * 1.6;
            if (i === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          c.closePath();
          c.fill();
        } else if (shape === "drop") {
          c.beginPath();
          c.ellipse(0, 0, sz * 1.15, sz * 0.65, 0, 0, TAU);
          c.fill();
        } else if (shape === "petal") {
          c.beginPath();
          c.ellipse(0, 0, sz * 1.4, sz * 0.48, 0.3, 0, TAU);
          c.fill();
        } else {
          // ember / default bright spark
          c.beginPath(); c.arc(0, 0, sz * 0.85, 0, TAU); c.fill();
          c.fillStyle = "#ffffff";
          c.beginPath(); c.arc(0, 0, sz * 0.36, 0, TAU); c.fill();
        }
        c.restore();
        return;
      }
      if (o.k === "nxCast") {
        const s = 0.25 + Math.sin(Math.min(1, p * 1.6) * Math.PI * 0.5) * 0.85;
        c.save();
        c.translate(o.x, o.y);
        c.scale(o.flat ? 1 : 0.42, o.flat ? 0.28 : 1);
        drawMagicRing(c, 0, 0, (o.r || 84) * s, p * (o.spin || 5.2), o.c1, o.c2 || "#fff", Math.min(1, p * 5) * q * 0.92);
        c.restore();
        return;
      }
      return _prevFxOne(c, o, p);
    };
    hookedFxOne.__nxHooked = true;
    fxOne = hookedFxOne;
  }

  function spawnWeaponHitFx(x, y, wf, isCrit, isFin, isSkill) {
    if (typeof fx !== "function" || typeof B === "undefined") return;
    const c1 = wf.c1, c2 = wf.offCol || wf.c2;
    const power = isFin ? 2 : isCrit ? 1.5 : isSkill ? 1.25 : 1;

    // 1. Kilat petir di SETIAP HIT! (sesuai gaya & warna senjata)
    if (isFin || isCrit || wf.bolt === "royal" || wf.bolt === "dragon") {
      // Sky-to-target lightning pillar!
      fx({ k: "nxBolt", x0: x + rnd(-60, 60), y0: Math.max(-20, y - B.H * 0.55), x1: x, y1: y, col: c1, core: wf.core, w: 2.8 * power, br: isFin ? 4 : 3, jit: 28, life: isFin ? 280 : 210 });
    }
    // Cross-target electric snap arc on EVERY single hit
    const ang = rnd(-1.35, 1.35);
    const len = rnd(58, 108) * power;
    fx({
      k: "nxBolt",
      x0: x - Math.cos(ang) * len * 0.72,
      y0: y - Math.sin(ang) * len * 0.72,
      x1: x + Math.cos(ang) * len * 0.72,
      y1: y + Math.sin(ang) * len * 0.72,
      col: c1,
      core: wf.core,
      w: (isCrit ? 2.6 : 1.9),
      br: isCrit ? 3 : 1,
      jit: wf.bolt === "crystal" ? 26 : wf.bolt === "rift" ? 30 : 18,
      life: isCrit ? 210 : 155
    });
    if (isCrit || isFin || isSkill) {
      // Secondary dual-color lightning arc
      const a2 = ang + rnd(0.85, 1.65);
      fx({
        k: "nxBolt",
        x0: x - Math.cos(a2) * len * 0.58,
        y0: y - Math.sin(a2) * len * 0.58,
        x1: x + Math.cos(a2) * len * 0.58,
        y1: y + Math.sin(a2) * len * 0.58,
        col: c2,
        core: "#ffffff",
        w: 1.7,
        br: 2,
        jit: 20,
        life: 175
      });
    }

    // 2. Percikan unik sesuai senjata!
    const count = Math.ceil((isFin ? 24 : isCrit ? 18 : 11) * ((window.GFX && GFX.part) || 1));
    for (let i = 0; i < count; i++) {
      const a = Math.random() * TAU;
      const sp = rnd(2.5, isFin ? 12.5 : isCrit ? 10 : 7.5);
      fx({
        k: "nxSpark",
        x: x + rnd(-16, 16),
        y: y + rnd(-22, 22),
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - (wf.spark === "ember" ? 3.2 : 1.1),
        g: wf.spark === "ember" ? -0.06 : wf.spark === "petal" ? 0.04 : wf.spark === "drop" ? 0.28 : 0.14,
        col: i % 3 === 0 ? c2 : i % 5 === 0 ? "#ffffff" : c1,
        sz: rnd(2.8, isFin ? 6.2 : 4.8),
        shape: wf.spark,
        life: rnd(240, isFin ? 560 : 420)
      });
    }
    if (isCrit || isFin) {
      if (typeof ring === "function") ring(x, y, 8, isFin ? 150 : 95, c1, isFin ? 360 : 250, 0.85);
    }
    nxZapSfx(wf.pitch, isFin);
  }

  /* ---------- 4. HOOK HIT() & LIVE WEAPON COLOR SYNC ---------- */
  function installHitHook() {
    if (typeof hit !== "function" || hit.__nxHooked) return;
    const _prevHit = hit;
    const hookedHit = function(base, o) {
      o = o || {};
      const wf = getWeaponFx();
      let tx = 0, ty = 0, tcv = null, hadFoe = false;
      if (typeof B !== "undefined" && B.on && B.F && !B.over) {
        B.bc = wf.c1;
        if (!o.col) o.col = wf.c1;
        hadFoe = true;
        tx = B.F.x;
        ty = typeof fcy === "function" ? fcy() : B.GY - 80;
        tcv = B.F.cv;
      }
      const res = _prevHit(base, o);
      if (hadFoe) {
        const isFin = o.kind === "fin" || o.kind === "u" || (typeof B !== "undefined" && B.F && B.F.hp <= 0);
        const isSk = o.kind === "s" || o.kind === "sh";
        spawnWeaponHitFx(tx + rnd(-22, 22), ty + rnd(-28, 22), wf, !!o.crit, isFin, isSk);
        flashFoe(tcv, o.col || wf.c1);
      }
      return res;
    };
    hookedHit.__nxHooked = true;
    hit = hookedHit;
  }

  function flashFoe(el, col) {
    if (!el) return;
    try {
      el.style.setProperty("--nxfc", col || "#7ef0ff");
      el.classList.remove("nx-hit-flash");
      void el.offsetWidth;
      el.classList.add("nx-hit-flash");
    } catch (_) {}
  }

  /* ---------- 4B. DUAL-WIELD COMBO FINISHER, DASH-BLINK & PARRY KILAT ---------- */
  function showPairBanner(title, tag, c1, c2) {
    const old = document.getElementById("nxPairBanner");
    if (old) old.remove();
    const d = document.createElement("div");
    d.id = "nxPairBanner";
    d.style.setProperty("--p1", c1 || "#7ef0ff");
    d.style.setProperty("--p2", c2 || "#ffd24a");
    d.innerHTML = `<small>[ ${tag} ]</small><b>${title}</b>`;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 740);
  }

  function getPairFinisher() {
    const eq = (typeof ST !== "undefined" && ST.eq) || {};
    const w = eq.weapon || "w_dagger", o = eq.off || "";
    const wf = getWeaponFx();
    if (w === "w_baruka" && o === "o_baruka") return { n: "FROST TEMPEST", tag: "DUAL MORVAK", c1: "#38bdf8", c2: "#e0f2fe", hs: 115 };
    if (w === "w_void" && o === "o_fang") return { n: "RIFT CROSS", tag: "VOID × FANG", c1: "#a855f7", c2: "#38bdf8", hs: 120 };
    if (w === "w_sss") return { n: "NOCTIS ECLIPSE", tag: "SOVEREIGN FINISHER", c1: "#ff1e3c", c2: "#ffd24a", hs: 135 };
    if (w === "w_kamish" || w === "w_sp") return { n: "DRAKAR FANG", tag: "DRAGON FINISHER", c1: "#ff5a1f", c2: "#ffd24a", hs: 125 };
    if (w === "w_moon") return { n: "CRESCENT STORM", tag: "MOONLIT FINISHER", c1: "#c4b5fd", c2: "#7dd3fc", hs: 115 };
    if (o) return { n: "TWIN BOLT", tag: "DUAL-WIELD", c1: wf.c1, c2: wf.offCol || wf.c2, hs: 95 };
    return null;
  }

  function playFinisherBurst() {
    if (typeof B === "undefined" || !B.on || !B.F || B.over) return;
    const pf = getPairFinisher();
    if (!pf) return;
    const fxX = B.F.x, fxY = typeof fcy === "function" ? fcy() : B.GY - 80;
    showPairBanner(pf.n, pf.tag, pf.c1, pf.c2);
    if (typeof fx === "function") {
      fx({ k: "nxCast", x: fxX, y: fxY, r: 108, flat: false, c1: pf.c1, c2: pf.c2, spin: 9.5, life: 480 });
      fx({ k: "nxBolt", x0: fxX - 150, y0: fxY - 110, x1: fxX + 150, y1: fxY + 110, col: pf.c1, core: "#fff", w: 3.4, br: 3, jit: 26, life: 290 });
      fx({ k: "nxBolt", x0: fxX + 150, y0: fxY - 110, x1: fxX - 150, y1: fxY + 110, col: pf.c2, core: "#fff", w: 3.0, br: 3, jit: 24, life: 290 });
    }
    flashFoe(B.F.cv, pf.c1);
    nxZapSfx(getWeaponFx().pitch * 0.9, true);
    try { if (window.RIG && typeof RIG.hitstop === "function") RIG.hitstop(pf.hs, 0.04); } catch (_) {}
  }

  function installCombatTempoHooks() {
    // 1) Dual-wield finisher on combo step 4
    if (typeof strike === "function" && !strike.__nxHooked) {
      const _prevStrike = strike;
      const wrappedStrike = function(step) {
        const res = _prevStrike.apply(this, arguments);
        if (step === 4 && typeof B !== "undefined" && B.on && !B.over) {
          const sp = typeof pSpd === "function" ? pSpd() : 1;
          const ms = (typeof SDUR !== "undefined" && SDUR[4] ? SDUR[4][0] * SDUR[4][1] : 0.38) / sp * 1000;
          if (typeof later === "function") later(ms, playFinisherBurst);
        }
        return res;
      };
      wrappedStrike.__nxHooked = true;
      strike = wrappedStrike;
    }

    // 2) Assassin-Mage dash-blink lightning trail on dodge
    if (typeof doDodge === "function" && !doDodge.__nxHooked) {
      const _prevDodge = doDodge;
      const wrappedDodge = function() {
        const sx = (typeof B !== "undefined" && B.P) ? B.P.x : 0;
        const sy = (typeof pcy === "function") ? pcy() : 0;
        const can = typeof B !== "undefined" && B.on && !B.over && !B.lock && B.now >= B.dodgeCD;
        const res = _prevDodge.apply(this, arguments);
        if (can && typeof fx === "function" && B.P) {
          const wf = getWeaponFx();
          fx({ k: "nxCast", x: sx, y: B.GY, r: 58, flat: true, c1: wf.c1, c2: wf.offCol || "#7ef0ff", spin: 9, life: 320 });
          fx({ k: "nxBolt", x0: sx, y0: sy, x1: Math.max(B.W * 0.1, sx - 80), y1: sy, col: wf.c1, core: "#fff", w: 2.3, br: 2, jit: 16, life: 220 });
          nxZapSfx(wf.pitch * 1.25, false);
        }
        return res;
      };
      wrappedDodge.__nxHooked = true;
      doDodge = wrappedDodge;
    }

    // 3) Parry kilat counter-strike on perfect dodge
    if (typeof perfectDodge === "function" && !perfectDodge.__nxHooked) {
      const _prevPerfect = perfectDodge;
      const wrappedPerfect = function() {
        const res = _prevPerfect.apply(this, arguments);
        if (typeof B !== "undefined" && B.on && B.P && B.F && !B.over) {
          const wf = getWeaponFx();
          const px = B.P.x, py = typeof pcy === "function" ? pcy() : B.GY - 80;
          const fxX = B.F.x, fxY = typeof fcy === "function" ? fcy() : B.GY - 80;
          showPairBanner("PARRY KILAT", "ASSASSIN BLINK", "#7ef0ff", wf.c1);
          if (typeof fx === "function") {
            fx({ k: "nxCast", x: px, y: py, r: 84, flat: false, c1: "#7ef0ff", c2: wf.c1, spin: -10, life: 460 });
            fx({ k: "nxBolt", x0: px, y0: py, x1: fxX, y1: fxY, col: "#7ef0ff", core: "#fff", w: 3.4, br: 3, jit: 26, life: 260 });
            fx({ k: "nxBolt", x0: fxX, y0: 0, x1: fxX, y1: fxY, col: wf.c1, core: "#fff", w: 3.1, br: 2, jit: 22, life: 290 });
          }
          flashFoe(B.F.cv, "#7ef0ff");
          nxZapSfx(1.38, true);
        }
        return res;
      };
      wrappedPerfect.__nxHooked = true;
      perfectDodge = wrappedPerfect;
    }
  }

  /* ---------- 5. 8 UNIQUE ASSASSIN-MAGE SKILL CUT-SCENES ---------- */
  const SK_THEMES = {
    mut: {
      name: "MUTILASI",
      tag: "ASSASSIN • PHANTOM FLURRY",
      sub: "Tebasan Bayangan Berkecepatan Cahaya",
      c1: "#ff2e63",
      c2: "#7dd3fc",
      dur: 680,
      pitch: 1.25
    },
    rush: {
      name: "HUJAN BELATI",
      tag: "ASSASSIN • BLADE TEMPEST",
      sub: "Badai Belati Kilat Berputar",
      c1: "#38bdf8",
      c2: "#a855f7",
      dur: 680,
      pitch: 1.38
    },
    fear: {
      name: "NIAT MEMBUNUH",
      tag: "MONARCH • DREAD AURA",
      sub: "Tatapan Kelam Melumpuhkan Jiwa",
      c1: "#ff1e3c",
      c2: "#ff9d3d",
      dur: 760,
      pitch: 0.72
    },
    ruler: {
      name: "KEKUASAAN PEWARIS",
      tag: "MAGE • TELEKINESIS",
      sub: "Genggaman Gravitasi Petir Ungu",
      c1: "#b46bff",
      c2: "#7ef0ff",
      dur: 760,
      pitch: 0.88
    },
    qsil: {
      name: "KILAT PERAK",
      tag: "ASSASSIN • IAIDO BLINK",
      sub: "Tembusan Petir Sekejap Mata",
      c1: "#9fe4ff",
      c2: "#ffffff",
      dur: 660,
      pitch: 1.55
    },
    xchg: {
      name: "PERTUKARAN KELAM",
      tag: "MAGE • RIFT TELEPORT",
      sub: "Gerbang Dimensi & Duri Bayangan",
      c1: "#8a5cff",
      c2: "#ff5ec8",
      dur: 720,
      pitch: 0.94
    },
    dom: {
      name: "WILAYAH PEWARIS",
      tag: "SOVEREIGN • DOMAIN",
      sub: "Mandala Rune Kebangkitan Penuh",
      c1: "#c084fc",
      c2: "#ffd24a",
      dur: 840,
      pitch: 0.80
    },
    dfear: {
      name: "KETAKUTAN NAGA",
      tag: "CATACLYSM • BLACK DRAGON",
      sub: "Raungan Naga Meretakkan Dimensi",
      c1: "#ff1e3c",
      c2: "#ffcc33",
      dur: 880,
      pitch: 0.68
    }
  };

  function drawSkillChoreography(id, c, W, H, p, cfg) {
    const cx = W * 0.5, cy = H * 0.5;
    const { c1, c2 } = cfg;
    c.clearRect(0, 0, W, H);
    c.save();

    // Subtle dark vignette backdrop for maximum contrast
    const bg = c.createRadialGradient(cx, cy, Math.min(W, H) * 0.1, cx, cy, Math.max(W, H) * 0.72);
    bg.addColorStop(0, hexA(c1, 0.16 * (1 - p * 0.35)));
    bg.addColorStop(0.6, "rgba(4, 2, 12, 0.58)");
    bg.addColorStop(1, "rgba(0, 0, 0, 0.78)");
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);

    // High-speed radial lines (Assassin-Mage momentum)
    c.globalCompositeOperation = "lighter";
    c.strokeStyle = hexA(c1, 0.28 * (1 - p * 0.3));
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU + p * 0.4;
      const r0 = Math.max(W, H) * (0.24 + (i % 4) * 0.06);
      const r1 = Math.max(W, H) * 0.85;
      c.lineWidth = (i % 3 === 0 ? 2.2 : 1);
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      c.stroke();
    }

    if (id === "mut") {
      // Mutilasi: 7 rapid phantom diagonal slashes + X-lightning cross
      const cnt = Math.min(7, Math.floor(p * 11) + 1);
      for (let i = 0; i < cnt; i++) {
        const ang = -0.78 + (i % 2 ? 1.56 : 0) + Math.sin(i * 2.1) * 0.25;
        const ox = cx + Math.sin(i * 3.7) * W * 0.22;
        const oy = cy + Math.cos(i * 2.9) * H * 0.16;
        drawLightning(c, ox - Math.cos(ang) * W * 0.42, oy - Math.sin(ang) * W * 0.42, ox + Math.cos(ang) * W * 0.42, oy + Math.sin(ang) * W * 0.42, i % 2 ? c2 : c1, "#fff", 2.8, 1, 14);
      }
      if (p > 0.38) {
        c.strokeStyle = "#ffffff";
        c.lineWidth = 4 * (1 - p);
        c.beginPath(); c.moveTo(0, H * 0.1); c.lineTo(W, H * 0.9); c.moveTo(W, H * 0.1); c.lineTo(0, H * 0.9); c.stroke();
      }
    } else if (id === "rush") {
      // Hujan Belati: swirling mage portal + flying neon daggers from all sides
      drawMagicRing(c, cx, cy, Math.min(W, H) * (0.28 + p * 0.14), p * 6, c1, c2, 0.72);
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * TAU + p * 2.4;
        const dist = (1.15 - p * 0.95) * Math.max(W, H) * 0.56;
        const dx = cx + Math.cos(a) * dist, dy = cy + Math.sin(a) * dist;
        c.save();
        c.translate(dx, dy);
        c.rotate(a + Math.PI);
        c.fillStyle = i % 2 ? c2 : c1;
        c.beginPath(); c.moveTo(22, 0); c.lineTo(-10, -4.5); c.lineTo(-16, 0); c.lineTo(-10, 4.5); c.closePath(); c.fill();
        c.fillStyle = "#fff";
        c.fillRect(-34, -1.2, 34, 2.4);
        c.restore();
      }
      drawLightning(c, cx - W * 0.35, cy, cx + W * 0.35, cy, c1, "#fff", 2.2, 2, 24);
    } else if (id === "fear") {
      // Niat Membunuh: giant menacing crimson slit eyes + blood lightning pulse
      const open = Math.sin(Math.min(1, p * 1.4) * Math.PI * 0.5);
      for (const s of [-1, 1]) {
        c.save();
        c.translate(cx + s * W * 0.18, cy - H * 0.16);
        c.scale(1, Math.max(0.05, open * 0.38));
        const g = c.createRadialGradient(0, 0, 2, 0, 0, W * 0.17);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.28, c1);
        g.addColorStop(0.7, hexA(c2, 0.35));
        g.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = g;
        c.beginPath(); c.arc(0, 0, W * 0.17, 0, TAU); c.fill();
        c.globalCompositeOperation = "source-over";
        c.fillStyle = "#040004";
        c.beginPath(); c.ellipse(0, 0, W * 0.014, W * 0.14, 0, 0, TAU); c.fill();
        c.restore();
      }
      for (let i = 0; i < 4; i++) {
        drawLightning(c, Math.random() * W, 0, cx + rnd(-120, 120), H, i % 2 ? c2 : c1, "#fff", 2.4, 2, 32);
      }
    } else if (id === "ruler") {
      // Kekuasaan Pewaris: contracting hexagonal gravity seal + violet electric chains
      const r = Math.min(W, H) * (0.48 - p * 0.24);
      drawMagicRing(c, cx, cy, Math.max(36, r), -p * 7, c1, c2, 0.85);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + p * 1.8;
        drawLightning(c, cx + Math.cos(a) * Math.max(W, H) * 0.55, cy + Math.sin(a) * Math.max(W, H) * 0.55, cx + Math.cos(a) * 28, cy + Math.sin(a) * 28, i % 2 ? c2 : c1, "#fff", 2.2, 1, 20);
      }
    } else if (id === "qsil") {
      // Kilat Perak: Iaido hyper-speed silver-white blink seams slicing across viewport
      if (p < 0.22) {
        c.globalCompositeOperation = "source-over";
        c.fillStyle = `rgba(235, 250, 255, ${(1 - p / 0.22) * 0.45})`;
        c.fillRect(0, 0, W, H);
        c.globalCompositeOperation = "lighter";
      }
      const seams = [[0, H * 0.2, W, H * 0.72], [0, H * 0.65, W, H * 0.24], [W * 0.15, 0, W * 0.85, H], [W * 0.82, 0, W * 0.18, H]];
      seams.forEach((s, idx) => {
        if (p >= idx * 0.08) {
          drawLightning(c, s[0], s[1], s[2], s[3], idx % 2 ? c2 : c1, "#ffffff", 3.2 - idx * 0.3, 2, 18);
        }
      });
    } else if (id === "xchg") {
      // Pertukaran Kelam: vertical dimensional shadow mirror tear splitting open
      const tear = Math.sin(Math.min(1, p * 1.6) * Math.PI * 0.5) * W * 0.18;
      c.save();
      c.globalCompositeOperation = "source-over";
      c.fillStyle = "rgba(3, 0, 12, 0.92)";
      c.beginPath();
      c.moveTo(cx, H * 0.04);
      c.lineTo(cx + tear, cy);
      c.lineTo(cx, H * 0.96);
      c.lineTo(cx - tear, cy);
      c.closePath();
      c.fill();
      c.globalCompositeOperation = "lighter";
      c.strokeStyle = c2;
      c.lineWidth = 3;
      c.stroke();
      c.restore();
      drawLightning(c, cx, H * 0.04, cx + tear, cy, c1, "#fff", 2.8, 2, 22);
      drawLightning(c, cx, H * 0.96, cx - tear, cy, c2, "#fff", 2.8, 2, 22);
      drawMagicRing(c, cx, cy, Math.min(W, H) * 0.34 * (0.4 + p * 0.8), p * 5, c1, c2, 0.65);
    } else if (id === "dom") {
      // Wilayah Pewaris: towering dual-mandala rune rings rotating counter-direction
      const R = Math.min(W, H) * (0.32 + p * 0.16);
      drawMagicRing(c, cx, cy, R, p * 2.2, c1, c2, 0.85);
      drawMagicRing(c, cx, cy, R * 0.62, -p * 3.8, c2, "#ffffff", 0.78);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + p * 1.2;
        const px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R;
        drawLightning(c, cx, cy, px, py, i % 2 ? c2 : c1, "#fff", 1.8, 1, 14);
      }
    } else if (id === "dfear") {
      // Ketakutan Naga: dragon wing sweep + descending crimson-gold thunder pillars
      const sweepX = -W * 0.25 + p * W * 1.5;
      c.save();
      c.globalCompositeOperation = "source-over";
      c.fillStyle = "rgba(8, 1, 6, 0.88)";
      c.beginPath();
      c.moveTo(sweepX + 180, cy - 10);
      c.quadraticCurveTo(sweepX + 40, cy - 90, sweepX - 160, cy - 170);
      c.quadraticCurveTo(sweepX - 70, cy - 30, sweepX - 280, cy - 10);
      c.quadraticCurveTo(sweepX - 90, cy + 50, sweepX + 120, cy + 40);
      c.closePath();
      c.fill();
      c.globalCompositeOperation = "lighter";
      c.strokeStyle = c1; c.lineWidth = 3; c.stroke();
      c.fillStyle = c2;
      c.beginPath(); c.arc(sweepX + 125, cy - 8, 9, 0, TAU); c.fill();
      c.restore();
      for (let i = 0; i < 6; i++) {
        const bx = W * (0.1 + i * 0.16);
        if (p >= i * 0.08) {
          drawLightning(c, bx + rnd(-20, 20), 0, bx + rnd(-30, 30), H, i % 2 ? c2 : c1, "#fff", 3.4, 2, 26);
        }
      }
    }
    c.restore();
  }

  function playSkillCine(id, tier, done) {
    const cfg = SK_THEMES[id];
    if (!cfg) { done && done(); return; }
    const old = document.getElementById("nxSkCine");
    if (old) old.remove();

    const d = document.createElement("div");
    d.id = "nxSkCine";
    d.className = "sk-" + id + " tier-" + (tier || 0);
    d.style.setProperty("--c1", cfg.c1);
    d.style.setProperty("--c2", cfg.c2);

    const tierLabel = tier >= 2 ? " • MAX" : tier === 1 ? " • TIER II" : "";
    const dispName = (typeof skName === "function" && typeof SKD !== "undefined" && SKD[id]) ? skName(id) : cfg.name;
    d.innerHTML =
      `<canvas class="nx-cv"></canvas>` +
      `<div class="nx-band"></div>` +
      `<div class="nx-rig-wrap"><canvas data-rig="player" data-front="1"></canvas></div>` +
      `<div class="nx-txt">` +
        `<div class="nx-tag">[ ${cfg.tag}${tierLabel} ]</div>` +
        `<div class="nx-title">${dispName}</div>` +
        `<div class="nx-sub">${cfg.sub}</div>` +
      `</div>`;
    document.body.appendChild(d);
    if (window.RIG && typeof RIG.scan === "function") RIG.scan(d);
    if (window.__noctisInvalidateOcc) window.__noctisInvalidateOcc();
    nxZapSfx(cfg.pitch, true);

    const cv = d.querySelector("canvas.nx-cv");
    const cx2 = cv.getContext("2d");
    const t0 = performance.now();
    const dur = cfg.dur + (tier >= 2 ? 120 : 0);

    const tick = (now) => {
      if (!d.isConnected) return;
      const p = clamp((now - t0) / dur, 0, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.8);
      const W = window.innerWidth, H = window.innerHeight;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(H * dpr);
      }
      cx2.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawSkillChoreography(id, cx2, W, H, p, cfg);
      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        d.classList.add("out");
        setTimeout(() => {
          d.remove();
          if (window.__noctisInvalidateOcc) window.__noctisInvalidateOcc();
          done && done();
        }, 180);
      }
    };
    requestAnimationFrame(tick);
  }

  /* ---------- 6. ASSASSIN-MAGE CASTING & ENHANCED SKILL ANIMATIONS ---------- */
  function installSkillHooks() {
    if (typeof useSkill !== "function" || useSkill.__nxHooked) return;
    const _prevUseSkill = useSkill;
    const hookedUseSkill = function(id) {
      const s = (typeof BSK !== "undefined") && BSK.find(x => x.id === id);
      if (!s || typeof B === "undefined" || !B.on || B.over || B.lock) return _prevUseSkill(id);
      if ((ST.pevo || 0) < s.ev || ((B.cds && B.cds[id]) || 0) > B.now) return _prevUseSkill(id);
      const mp = typeof skMP === "function" ? skMP(s) : s.mp;
      if (ST.mp < mp) return _prevUseSkill(id);

      const cfg = SK_THEMES[id] || { c1: "#7dd3fc", c2: "#b46bff", pitch: 1.1 };
      const T = typeof skTier === "function" ? skTier(id) : 0;

      // Rapid Assassin-Mage casting sigil + afterimage ghost burst!
      if (typeof fx === "function" && B.P) {
        const py = typeof pcy === "function" ? pcy() : B.GY - 80;
        fx({ k: "nxCast", x: B.P.x, y: B.GY, r: 92, flat: true, c1: cfg.c1, c2: cfg.c2, spin: 7.2, life: 560 });
        fx({ k: "nxCast", x: B.P.x, y: py, r: 64, flat: false, c1: cfg.c2, c2: cfg.c1, spin: -9.0, life: 480 });
        fx({ k: "nxBolt", x0: B.P.x, y0: Math.max(0, py - 180), x1: B.P.x, y1: B.GY, col: cfg.c1, core: "#fff", w: 2.4, br: 3, jit: 20, life: 240 });
      }
      if (typeof ghostSnap === "function" && B.P) {
        ghostSnap(B.P);
        if (typeof later === "function") {
          later(55, () => ghostSnap(B.P));
          later(110, () => ghostSnap(B.P));
        }
      }
      // Fire unique high-speed skill cut-scene simultaneously with the cast!
      playSkillCine(id, T);
      return _prevUseSkill(id);
    };
    hookedUseSkill.__nxHooked = true;
    useSkill = hookedUseSkill;

    // Enhance every SK[id] battle animation with Assassin-Mage speed lightning & casting rings!
    if (typeof SK !== "undefined") {
      Object.keys(SK_THEMES).forEach(id => {
        if (typeof SK[id] !== "function" || SK[id].__nxHooked) return;
        const _origSk = SK[id];
        const cfg = SK_THEMES[id];
        const wrapped = function(T) {
          if (typeof fx === "function" && typeof B !== "undefined" && B.F) {
            const fy = typeof fcy === "function" ? fcy() : B.GY - 80;
            // Extra high-speed electric chain bursts tailored to Assassin-Mage tempo
            for (let i = 0; i < (T >= 2 ? 4 : 2); i++) {
              later(160 + i * 110, () => {
                if (B.over || !B.F) return;
                fx({
                  k: "nxBolt",
                  x0: B.P ? B.P.x : B.F.x - 160,
                  y0: (typeof pcy === "function" ? pcy() : fy) + rnd(-30, 30),
                  x1: B.F.x + rnd(-24, 24),
                  y1: fy + rnd(-40, 30),
                  col: i % 2 ? cfg.c2 : cfg.c1,
                  core: "#fff",
                  w: 2.3 + T * 0.4,
                  br: 2,
                  jit: 24,
                  life: 200
                });
              });
            }
            if (id === "qsil" || id === "mut" || id === "xchg") {
              fx({ k: "nxCast", x: B.F.x, y: fy, r: 96 + T * 24, flat: false, c1: cfg.c1, c2: cfg.c2, spin: 8, life: 520 });
            }
          }
          return _origSk.apply(this, arguments);
        };
        wrapped.__nxHooked = true;
        SK[id] = wrapped;
      });
    }
  }

  /* ---------- 7. OVERHAULED EVOLUTION CINEMATIC (evoCine) ---------- */
  function nxEvoCine(kind, o, name, sub, col) {
    if (typeof busy !== "undefined") busy = true;
    const old = document.getElementById("nxEvoCine");
    if (old) old.remove();
    col = col || "#ffcc33";
    const d = document.createElement("div");
    d.id = "nxEvoCine";
    d.style.setProperty("--ec", col);
    d.innerHTML =
      `<canvas class="nxe-fx"></canvas>` +
      `<div class="nxe-top"><small>[ ORACLE • EVOLUSI ]</small><b>EVOLUSI BERHASIL</b></div>` +
      `<div class="nxe-rig charge"><canvas></canvas></div>` +
      `<div class="nxe-info"><h2></h2><p></p></div>` +
      `<button class="nxe-btn">LANJUT</button>`;
    d.querySelector("h2").textContent = name || "Evolusi";
    d.querySelector("p").textContent = sub || "Tahap Baru Terbuka";
    document.body.appendChild(d);
    if (window.__noctisInvalidateOcc) window.__noctisInvalidateOcc();

    const fxCv = d.querySelector("canvas.nxe-fx");
    const cx = fxCv.getContext("2d");
    const rigWrap = d.querySelector(".nxe-rig");
    const rigCv = rigWrap.querySelector("canvas");
    const beforeOpt = Object.assign({}, o || {});
    if (kind === "player" && beforeOpt.evo != null) beforeOpt.evo = Math.max(0, beforeOpt.evo - 1);
    else if (kind === "player" && beforeOpt.wevo != null) beforeOpt.wevo = Math.max(0, beforeOpt.wevo - 1);
    else if (beforeOpt.evo != null) beforeOpt.evo = Math.max(0, beforeOpt.evo - 1);

    if (window.RIG && typeof RIG.mount === "function") {
      RIG.mount(rigCv, kind, beforeOpt);
      RIG.act(rigCv, "cast");
    }
    try { if (typeof duck === "function") duck(0.2, 0.3); } catch (_) {}
    safeSfx("evoCharge");
    nxZapSfx(0.92, true);

    const parts = Array.from({ length: 140 }, () => ({ a: Math.random() * TAU, r: rnd(140, Math.max(window.innerWidth, window.innerHeight) * 0.55), s: rnd(0.8, 2.2), z: rnd(1.5, 4) }));
    const t0 = performance.now();
    let bursted = false;

    const loop = (now) => {
      if (!d.isConnected) return;
      const e = (now - t0) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.8);
      const W = window.innerWidth, H = window.innerHeight;
      if (fxCv.width !== Math.round(W * dpr) || fxCv.height !== Math.round(H * dpr)) {
        fxCv.width = Math.round(W * dpr); fxCv.height = Math.round(H * dpr);
      }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      const mx = W / 2, my = H * 0.48;

      if (e < 1.55) {
        const k = e / 1.55;
        drawMagicRing(cx, mx, my, Math.min(W, H) * (0.44 - k * 0.16), e * (3.5 + k * 6), col, "#7ef0ff", 0.35 + k * 0.6);
        parts.forEach(pt => {
          pt.r *= (1 - 0.025 * pt.s * (0.8 + k * 2));
          pt.a += 0.045 * pt.s;
          const px = mx + Math.cos(pt.a) * pt.r, py = my + Math.sin(pt.a) * pt.r * 0.72;
          cx.globalCompositeOperation = "lighter";
          cx.fillStyle = pt.z > 3 ? "#ffffff" : col;
          cx.beginPath(); cx.arc(px, py, pt.z, 0, TAU); cx.fill();
        });
        if (Math.random() < 0.28 + k * 0.4) {
          drawLightning(cx, mx + rnd(-180, 180), 0, mx + rnd(-60, 60), my + rnd(-80, 60), col, "#fff", 2.2, 2, 24);
        }
      } else if (!bursted) {
        bursted = true;
        d.classList.add("reveal");
        rigWrap.classList.remove("charge");
        rigWrap.classList.add("burst");
        if (window.RIG && typeof RIG.mount === "function") {
          RIG.mount(rigCv, kind, o || {});
          RIG.act(rigCv, "rise");
        }
        safeSfx("evoBurst");
        nxZapSfx(1.2, true);
        if (typeof shake === "function") shake(null, true);
        parts.length = 0;
        for (let i = 0; i < 120; i++) {
          const a = Math.random() * TAU, sp = rnd(3, 15);
          parts.push({ x: mx, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, l: 1, z: rnd(2, 5) });
        }
        setTimeout(() => { if (!d.isConnected) return; d.classList.add("ready"); try { if (typeof duck === "function") duck(1, 1.2); } catch (_) {} }, 550);
      } else {
        const flashA = Math.max(0, 0.7 - (e - 1.55) * 1.4);
        if (flashA > 0) {
          cx.globalCompositeOperation = "source-over";
          cx.fillStyle = `rgba(255,255,255,${flashA})`;
          cx.fillRect(0, 0, W, H);
        }
        drawMagicRing(cx, mx, my, Math.min(W, H) * 0.34, e * 1.4, col, "#ffffff", 0.55);
        parts.forEach(pt => {
          pt.x += pt.vx; pt.y += pt.vy; pt.vx *= 0.95; pt.vy *= 0.95; pt.l -= 0.015;
          if (pt.l > 0) {
            cx.globalCompositeOperation = "lighter";
            cx.fillStyle = hexA(pt.z > 4 ? "#ffffff" : col, pt.l);
            cx.beginPath(); cx.arc(pt.x, pt.y, pt.z * pt.l, 0, TAU); cx.fill();
          }
        });
        if (Math.random() < 0.08) {
          drawLightning(cx, mx + rnd(-120, 120), 0, mx + rnd(-120, 120), H, col, "#fff", 1.8, 1, 20);
        }
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    let closing = false;
    d.querySelector(".nxe-btn").onclick = () => {
      if (closing) return;
      closing = true;
      safeSfx("click");
      d.classList.add("out");
      setTimeout(() => {
        if (d.isConnected) d.remove();
        if (typeof busy !== "undefined") busy = false;
        if (window.__noctisInvalidateOcc) window.__noctisInvalidateOcc();
        try { if (typeof notify === "function") notify("success", "EVOLUSI BERHASIL", name + " • " + sub); } catch (_) {}
        try { if (typeof render === "function") render(); } catch (_) {}
      }, 260);
    };
  }

  /* ---------- 8. OVERHAULED BANGKIT / ARISE CINEMATIC (ariseFx) ---------- */
  function nxAriseFx(ok, k, done) {
    const old = document.getElementById("nxAriseCine");
    if (old) old.remove();
    const shName = (typeof SHADOWS !== "undefined" && SHADOWS[k] && SHADOWS[k].n) || "Prajurit Kelam";
    const d = document.createElement("div");
    d.id = "nxAriseCine";
    d.innerHTML =
      `<canvas class="nxa-fx"></canvas>` +
      `<div class="nxa-hd">[ ORACLE ] EKSTRAKSI KELAM<b>${shName}</b></div>` +
      `<div class="nxa-rig"><canvas></canvas></div>` +
      `<div class="nxa-word">BANGKIT</div>` +
      `<div class="nxa-res"></div>` +
      `<button class="nxa-hold"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="bg"/><circle cx="50" cy="50" r="44" class="pg"/></svg><b>BANGKIT</b><small>TAHAN</small></button>`;
    document.body.appendChild(d);
    if (window.__noctisInvalidateOcc) window.__noctisInvalidateOcc();

    const cv = d.querySelector(".nxa-rig canvas");
    const fxCv = d.querySelector("canvas.nxa-fx");
    const btn = d.querySelector(".nxa-hold");
    const pg = d.querySelector(".pg");
    const cx = fxCv.getContext("2d");
    if (window.RIG && typeof RIG.mount === "function") RIG.mount(cv, k, {});
    try { if (typeof duck === "function") duck(0.2, 0.3); } catch (_) {}
    safeSfx("heartbeat", 1);

    const C = 2 * Math.PI * 44;
    pg.style.strokeDasharray = C;
    pg.style.strokeDashoffset = C;
    let hold = false, prog = 0, last = performance.now(), t0 = last, fin = false;
    const embers = [];

    const onDn = e => { e.preventDefault(); hold = true; };
    const onUp = () => { hold = false; };
    btn.addEventListener("pointerdown", onDn);
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => btn.addEventListener(ev, onUp));

    const finish = () => {
      if (fin) return;
      fin = true;
      btn.classList.add("gone");
      d.querySelector(".nxa-word").classList.add("on");
      safeSfx("arBoom");
      safeSfx("arise");
      nxZapSfx(0.76, true);
      if (typeof shake === "function") shake(null, true);
      for (let i = 0; i < 80; i++) {
        embers.push({ x: window.innerWidth / 2, y: window.innerHeight * 0.55, vx: rnd(-12, 12), vy: rnd(-14, 10), r: rnd(4, 16), l: 1, col: i % 3 ? "#9d5bff" : "#7ef0ff" });
      }
      setTimeout(() => {
        const res = d.querySelector(".nxa-res");
        if (ok) {
          d.classList.add("ok");
          if (window.RIG) { RIG.act(cv, "hide"); setTimeout(() => RIG.act(cv, "rise", 1.15), 60); }
          res.innerHTML = `<b>EKSTRAKSI BERHASIL</b><small>${shName} bangkit sebagai prajurit kelam.</small>`;
          safeSfx("n_success");
        } else {
          d.classList.add("fail");
          res.innerHTML = `<b>JIWA MENOLAK</b><small>Kelam tidak menjawab panggilan.</small>`;
          safeSfx("fail");
        }
        res.classList.add("on");
        setTimeout(() => {
          d.classList.add("out");
          try { if (typeof duck === "function") duck(1, 1.1); } catch (_) {}
          setTimeout(() => {
            d.remove();
            if (window.__noctisInvalidateOcc) window.__noctisInvalidateOcc();
            done && done();
          }, 300);
        }, ok ? 2100 : 1500);
      }, 650);
    };

    const loop = (now) => {
      if (!d.isConnected) return;
      const dt = Math.min(50, now - last); last = now;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.8);
      const W = window.innerWidth, H = window.innerHeight;
      if (fxCv.width !== Math.round(W * dpr) || fxCv.height !== Math.round(H * dpr)) {
        fxCv.width = Math.round(W * dpr); fxCv.height = Math.round(H * dpr);
      }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);

      if (!fin) {
        const auto = (now - t0 > 1200) ? dt / 2400 : 0;
        prog = clamp(prog + (hold ? dt / 1150 : -dt / 4200) + auto, 0, 1);
        pg.style.strokeDashoffset = C * (1 - prog);
        d.style.setProperty("--p", prog.toFixed(3));
        if (prog >= 1) finish();
      }
      // Dimensional shadow fissure sigil underneath
      drawMagicRing(cx, W / 2, H * 0.67, 80 + prog * 150, now * 0.002, "#9d5bff", "#7ef0ff", 0.35 + prog * 0.55);
      if (Math.random() < (fin ? 0.32 : 0.08 + prog * 0.32)) {
        drawLightning(cx, W / 2 + rnd(-160, 160), H * 0.67, W / 2 + rnd(-90, 90), H * 0.14, Math.random() < 0.35 ? "#7ef0ff" : "#b46bff", "#fff", 2.1, 2, 22);
      }
      for (let i = 0; i < (fin ? 0 : 2 + Math.round(prog * 5)); i++) {
        embers.push({ x: W / 2 + rnd(-W * 0.3, W * 0.3), y: H * 0.72, vx: rnd(-0.8, 0.8), vy: rnd(-3.4, -1.0) * (1 + prog), r: rnd(3, 12), l: 1, col: i % 2 ? "#9d5bff" : "#7ef0ff" });
      }
      cx.globalCompositeOperation = "lighter";
      for (let i = embers.length - 1; i >= 0; i--) {
        const p = embers[i];
        p.x += p.vx; p.y += p.vy; p.l -= 0.016;
        if (p.l <= 0) { embers.splice(i, 1); continue; }
        const g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, hexA(p.col, 0.55 * p.l));
        g.addColorStop(1, "rgba(0,0,0,0)");
        cx.fillStyle = g;
        cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, TAU); cx.fill();
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- 9. OVERHAULED RANK-UP CINEMATIC (rankCine) ---------- */
  function nxRankCine(from, to) {
    const rkArr = (window.__NOCTIS_M6__ && window.__NOCTIS_M6__.RK) || [
      { k: "E", c: "#a8b3c7" }, { k: "D", c: "#7ee0a0" }, { k: "C", c: "#4fc3ff" },
      { k: "B", c: "#6f8cff" }, { k: "A", c: "#b46bff" }, { k: "S", c: "#ffcc33" },
      { k: "S+", c: "#ff5a8a", re: 1 }
    ];
    const R = rkArr[clamp(to, 0, rkArr.length - 1)] || { k: "S", c: "#ffcc33" };
    const F = rkArr[clamp(from, 0, rkArr.length - 1)] || { k: "E", c: "#a8b3c7" };
    const old = document.getElementById("nxRankCine");
    if (old) old.remove();

    const d = document.createElement("div");
    d.id = "nxRankCine";
    d.style.setProperty("--rc", R.c);
    d.style.setProperty("--rc2", R.re ? "#7ef0ff" : "#b46bff");
    d.innerHTML =
      `<canvas class="nxr-fx"></canvas>` +
      `<div class="nxr-core">` +
        `<div class="nxr-lbl">${R.re ? "[ RE-AWAKENING • KEBANGKITAN ULANG ]" : "[ ASOSIASI HUNTER • NAIK RANK ]"}</div>` +
        `<div class="nxr-ltr">${F.k}</div>` +
        `<div class="nxr-sub">${R.re ? "RANK MELAMPAUI BATAS" : "RANK " + F.k + " → " + R.k}</div>` +
        `<div class="nxr-msg"></div>` +
        `<button class="nxr-btn">LANJUT</button>` +
      `</div>`;
    document.body.appendChild(d);
    if (window.__noctisInvalidateOcc) window.__noctisInvalidateOcc();

    const fxCv = d.querySelector("canvas.nxr-fx");
    const cx = fxCv.getContext("2d");
    const ltr = d.querySelector(".nxr-ltr");
    const msg = d.querySelector(".nxr-msg");
    safeSfx("evoCharge");
    const t0 = performance.now();
    let swapped = false;
    const shards = [];

    const loop = (now) => {
      if (!d.isConnected) return;
      const e = (now - t0) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.8);
      const W = window.innerWidth, H = window.innerHeight;
      if (fxCv.width !== Math.round(W * dpr) || fxCv.height !== Math.round(H * dpr)) {
        fxCv.width = Math.round(W * dpr); fxCv.height = Math.round(H * dpr);
      }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      const mx = W / 2, my = H / 2;

      drawMagicRing(cx, mx, my, Math.min(W, H) * (swapped ? 0.36 : 0.24 + e * 0.14), e * (swapped ? 1.8 : 6.2), R.c, R.re ? "#7ef0ff" : "#ffffff", 0.55);

      if (e > 0.78 && !swapped) {
        swapped = true;
        ltr.textContent = R.k;
        ltr.style.animation = "none";
        void ltr.offsetWidth;
        ltr.style.animation = "";
        msg.textContent = R.re ? "Otoritas sejati Anda telah terbangun." : "Selamat! Anda resmi mencapai Rank " + R.k + ".";
        d.classList.add("ready");
        safeSfx("evoBurst");
        nxZapSfx(R.re ? 1.25 : 1.0, true);
        if (typeof shake === "function") shake(null, true);
        for (let i = 0; i < 65; i++) {
          const a = Math.random() * TAU, sp = rnd(4, 16);
          shards.push({ x: mx, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, l: 1, s: rnd(4, 14), a, col: i % 2 ? R.c : (R.re ? "#7ef0ff" : "#fff") });
        }
      }
      if (swapped && Math.random() < (R.re ? 0.34 : 0.16)) {
        drawLightning(cx, rnd(0, W), 0, mx + rnd(-110, 110), H, Math.random() < 0.4 && R.re ? "#7ef0ff" : R.c, "#fff", 2.5, 2, 26);
      }
      cx.globalCompositeOperation = "lighter";
      for (let i = shards.length - 1; i >= 0; i--) {
        const s = shards[i];
        s.x += s.vx; s.y += s.vy; s.vx *= 0.95; s.vy *= 0.95; s.l -= 0.018;
        if (s.l <= 0) { shards.splice(i, 1); continue; }
        cx.save(); cx.translate(s.x, s.y); cx.rotate(s.a);
        cx.fillStyle = hexA(s.col, s.l);
        cx.beginPath(); cx.moveTo(s.s, 0); cx.lineTo(-s.s * 0.6, -s.s * 0.45); cx.lineTo(-s.s * 0.6, s.s * 0.45); cx.closePath(); cx.fill();
        cx.restore();
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    d.querySelector(".nxr-btn").onclick = () => {
      safeSfx("click");
      d.classList.add("out");
      setTimeout(() => { d.remove(); if (window.__noctisInvalidateOcc) window.__noctisInvalidateOcc(); }, 280);
    };
  }

  /* ---------- 10. OVERHAULED DOMAIN, ULT & BOSS INTRO ---------- */
  function nxDomainFx(done) {
    const old = document.getElementById("nxDomCine");
    if (old) old.remove();
    const d = document.createElement("div");
    d.id = "nxDomCine";
    d.style.setProperty("--c1", "#c084fc");
    d.style.setProperty("--c2", "#ffd24a");
    d.innerHTML = `<canvas></canvas><div class="nxd-txt"><small>[ OTORITAS PEWARIS ]</small><b>WILAYAH SANG PEWARIS</b></div>`;
    document.body.appendChild(d);
    if (window.__noctisInvalidateOcc) window.__noctisInvalidateOcc();
    safeSfx("domain"); nxZapSfx(0.82, true);
    const cv = d.querySelector("canvas"), cx = cv.getContext("2d"), t0 = performance.now();
    const loop = (now) => {
      if (!d.isConnected) return;
      const p = clamp((now - t0) / 1450, 0, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.8), W = window.innerWidth, H = window.innerHeight;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      drawMagicRing(cx, W / 2, H / 2, Math.min(W, H) * (0.28 + p * 0.2), p * 3.5, "#c084fc", "#ffd24a", 0.85);
      drawMagicRing(cx, W / 2, H / 2, Math.min(W, H) * (0.18 + p * 0.12), -p * 5.2, "#ffd24a", "#ffffff", 0.72);
      if (Math.random() < 0.35) drawLightning(cx, W / 2 + rnd(-220, 220), 0, W / 2 + rnd(-120, 120), H, Math.random() < 0.5 ? "#ffd24a" : "#c084fc", "#fff", 2.6, 2, 26);
      if (p < 1) requestAnimationFrame(loop);
      else { d.classList.add("out"); setTimeout(() => { d.remove(); if (window.__noctisInvalidateOcc) window.__noctisInvalidateOcc(); done && done(); }, 250); }
    };
    requestAnimationFrame(loop);
  }

  function nxUltCine(done) {
    const old = document.getElementById("nxUltCine");
    if (old) old.remove();
    const d = document.createElement("div");
    d.id = "nxUltCine";
    d.style.setProperty("--c1", "#ff1e3c");
    d.style.setProperty("--c2", "#ffd24a");
    d.innerHTML = `<canvas></canvas><div class="nxu-txt"><small>[ ULTIMATE SOVEREIGN ]</small><b>GERHANA PENJAGAL</b></div>`;
    document.body.appendChild(d);
    if (window.__noctisInvalidateOcc) window.__noctisInvalidateOcc();
    nxZapSfx(0.75, true);
    const cv = d.querySelector("canvas"), cx = cv.getContext("2d"), t0 = performance.now();
    const loop = (now) => {
      if (!d.isConnected) return;
      const p = clamp((now - t0) / 1350, 0, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.8), W = window.innerWidth, H = window.innerHeight;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      drawMagicRing(cx, W / 2, H / 2, Math.min(W, H) * (0.2 + p * 0.28), p * 5, "#ff1e3c", "#ffd24a", 0.85);
      drawLightning(cx, 0, H * (0.78 - p * 0.1), W, H * (0.24 + p * 0.08), "#ff1e3c", "#fff", 4.2, 4, 30);
      if (p > 0.35) drawLightning(cx, W * 0.15, 0, W * 0.85, H, "#ffd24a", "#fff", 3.4, 3, 28);
      if (p < 1) requestAnimationFrame(loop);
      else { d.classList.add("out"); setTimeout(() => { d.remove(); if (window.__noctisInvalidateOcc) window.__noctisInvalidateOcc(); done && done(); }, 260); }
    };
    requestAnimationFrame(loop);
  }

  function nxBossIntro(b, done) {
    if (!b) { done && done(); return; }
    const old = document.getElementById("nxBossCine");
    if (old) old.remove();
    const col = b.c || "#ff3b5c";
    const d = document.createElement("div");
    d.id = "nxBossCine";
    d.style.setProperty("--bc", col);
    d.innerHTML =
      `<canvas class="nxb-fx"></canvas>` +
      `<div class="nxb-slash"></div>` +
      `<div class="nxb-rig"><canvas data-rig="${String(b.fk || "g_gob").replace(/[^a-zA-Z0-9_-]/g, "")}" data-flip="1"></canvas></div>` +
      `<div class="nxb-txt"><small>[ BOSS LEGENDA ]</small><b></b><em></em></div>`;
    d.querySelector(".nxb-txt b").textContent = b.n || "Boss";
    d.querySelector(".nxb-txt em").textContent = b.t || "";
    document.body.appendChild(d);
    if (window.RIG && typeof RIG.scan === "function") RIG.scan(d);
    if (window.__noctisInvalidateOcc) window.__noctisInvalidateOcc();
    safeSfx("bossIn"); nxZapSfx(0.72, true);
    const cv = d.querySelector("canvas.nxb-fx"), cx = cv.getContext("2d"), t0 = performance.now();
    const loop = (now) => {
      if (!d.isConnected) return;
      const p = clamp((now - t0) / 1850, 0, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.8), W = window.innerWidth, H = window.innerHeight;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      if (Math.random() < 0.25) drawLightning(cx, rnd(0, W), 0, rnd(0, W), H, col, "#fff", 2.8, 2, 26);
      if (p < 1) requestAnimationFrame(loop);
      else { d.classList.add("out"); setTimeout(() => { d.remove(); if (window.__noctisInvalidateOcc) window.__noctisInvalidateOcc(); done && done(); }, 280); }
    };
    requestAnimationFrame(loop);
  }

  /* ---------- 10B. PANGGIL KELAM / SQUAD SERBU CINEMATIC ---------- */
  function nxSquadCine(keys, done) {
    const old = document.getElementById("nxSquadCine");
    if (old) old.remove();
    const pool = (Array.isArray(keys) && keys.length ? keys : (typeof getSq === "function" ? getSq() : []))
      .filter(Boolean).slice(0, 3);
    const list = pool.length ? pool : ["sh_igris", "sh_beru", "sh_tusk"];
    const SH_C = { sh_igris: "#ff4d6a", sh_beru: "#c084fc", sh_tusk: "#9d5bff", sh_baruka: "#7fe0ff", sh_kamish: "#ffcc33" };

    const d = document.createElement("div");
    d.id = "nxSquadCine";
    d.innerHTML =
      `<canvas class="nxq-fx"></canvas>` +
      `<div class="nxq-rigs">` +
        list.map(k => `<div class="nxq-slot" style="--sc:${SH_C[k] || "#9d5bff"}"><canvas data-rig="${k}"></canvas></div>`).join("") +
      `</div>` +
      `<div class="nxq-txt">` +
        `<small>[ PANGGIL KELAM • ${list.length} PRAJURIT ]</small>` +
        `<b>SERBU!</b>` +
        `<em>PASUKAN BAYANGAN BANGKIT</em>` +
      `</div>`;
    document.body.appendChild(d);
    if (window.RIG && typeof RIG.scan === "function") RIG.scan(d);
    if (window.__noctisInvalidateOcc) window.__noctisInvalidateOcc();
    safeSfx("skSummon");
    nxZapSfx(0.84, true);

    const cv = d.querySelector("canvas.nxq-fx"), cx = cv.getContext("2d"), t0 = performance.now();
    const loop = (now) => {
      if (!d.isConnected) return;
      const p = clamp((now - t0) / 1080, 0, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.8), W = window.innerWidth, H = window.innerHeight;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      drawMagicRing(cx, W / 2, H * 0.64, Math.min(W, H) * (0.28 + p * 0.16), p * 4.4, "#9d5bff", "#7ef0ff", 0.8 * (1 - p * 0.25));
      for (let i = 0; i < 3; i++) {
        if (Math.random() < 0.34) {
          const sx = W * (0.22 + i * 0.28);
          drawLightning(cx, sx + rnd(-28, 28), 0, sx + rnd(-20, 20), H * 0.72, i % 2 ? "#7ef0ff" : "#b46bff", "#fff", 2.4, 2, 22);
        }
      }
      if (p < 1) requestAnimationFrame(loop);
      else {
        d.classList.add("out");
        setTimeout(() => { d.remove(); if (window.__noctisInvalidateOcc) window.__noctisInvalidateOcc(); done && done(); }, 220);
      }
    };
    requestAnimationFrame(loop);
  }

  /* ---------- 11. INSTALL ALL CINEMATIC OVERRIDES & PANEL LAUNCHER ---------- */
  function installCinematicOverrides() {
    if (typeof evoCine === "function") evoCine = nxEvoCine;
    window.evoCine = nxEvoCine;

    if (typeof ariseFx === "function") ariseFx = nxAriseFx;
    window.ariseFx = nxAriseFx;

    if (typeof domainFx === "function") domainFx = nxDomainFx;
    window.domainFx = nxDomainFx;

    if (typeof bossIntro === "function") bossIntro = nxBossIntro;
    window.bossIntro = nxBossIntro;

    window.nxUltCine = nxUltCine;
    window.nxSquadCine = nxSquadCine;
    window.nxPlaySkillCine = playSkillCine;
    window.nxGetWeaponFx = getWeaponFx;

    if (window.__NOCTIS_M6__) {
      window.__NOCTIS_M6__.rankCine = nxRankCine;
    }

    // Upgrade doUlt to flash our rapid Sovereign Ultimate cut-in before finishing blow
    if (typeof doUlt === "function" && !doUlt.__nxHooked) {
      const _prevUlt = doUlt;
      const wrappedUlt = function() {
        if (typeof B !== "undefined" && B.on && !B.over && !B.lock && B.ult >= 100) {
          nxUltCine();
        }
        return _prevUlt.apply(this, arguments);
      };
      wrappedUlt.__nxHooked = true;
      doUlt = wrappedUlt;
    }

    // Upgrade doShadow (Panggil Kelam / Squad Serbu) with lightning fissure army cutscene
    if (typeof doShadow === "function" && !doShadow.__nxHooked) {
      const _prevSh = doShadow;
      const wrappedSh = function() {
        const can = typeof B !== "undefined" && B.on && !B.over && !B.lock && (ST.pevo || 0) >= 2 && B.Q && B.Q.length && ((B.cds && B.cds.sh) || 0) <= B.now && ST.mp >= 35;
        if (can) {
          nxSquadCine(B.Q.map(q => q.k));
        }
        return _prevSh.apply(this, arguments);
      };
      wrappedSh.__nxHooked = true;
      doShadow = wrappedSh;
    }
  }

  function installTopOverlayHook() {
    if (typeof window.__noctisTopOverlay !== "function" || window.__noctisTopOverlay.__nxHooked) return;
    const _origTop = window.__noctisTopOverlay;
    const NX_IDS = ["nxSkCine", "nxSquadCine", "nxRankCine", "nxUltCine", "nxDomCine", "nxBossCine", "nxAriseCine", "nxEvoCine"];
    const wrappedTop = function() {
      for (let i = 0; i < NX_IDS.length; i++) {
        const el = document.getElementById(NX_IDS[i]);
        if (el && el.isConnected && !el.classList.contains("out")) return el;
      }
      return _origTop();
    };
    wrappedTop.__nxHooked = true;
    window.__noctisTopOverlay = wrappedTop;
  }

  function cleanupRemovedPanels() {
    try { localStorage.removeItem("nx_scene_panel_pos"); } catch (_) {}
    try { localStorage.removeItem("noctis_debug"); } catch (_) {}
    ["nxScenePanel", "nxScenePill", "noctisCheat", "noctisTempoBar"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });
  }

  function boot() {
    cleanupRemovedPanels();
    installTopOverlayHook();
    installBattleFxHooks();
    installHitHook();
    installCombatTempoHooks();
    installSkillHooks();
    installCinematicOverrides();
    setTimeout(() => {
      cleanupRemovedPanels();
      installTopOverlayHook();
      installCombatTempoHooks();
      installCinematicOverrides();
    }, 900);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
;

/* === script@L16767 === */
/* NOCTIS REMODEL v1 — visual layer only; save IDs, rewards and story keys stay intact. */
(() => {
  'use strict';
  if (window.NOCTIS && NOCTIS.remodel && NOCTIS.remodel.version === '1.0') return;
  const D = RIG.DEFS;
  const combat = FD;
  const priv = RIG._priv;
  const TAU = Math.PI * 2;
  const rgba = (col, a) => priv.rgba(col, a);
  const glow = (c, x, y, r, col, a) => priv.glow(c, x, y, r, col, a);
  const poly = (c, pts, fill, stroke, width, alpha) => { priv.poly(c, pts); priv.fr(c, fill, stroke, width, alpha); };
  const stroke = (c, pts, col, width) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.strokeStyle = col; c.lineWidth = width || 1; c.stroke(); };
  const raw = {};
  const baseIds = ['goblin', 'wolf', 'kasaka', 'orc', 'baran', 'frost', 'antqueen', 'boss_igris'];
  const variantIds = [];
  for (let i = 0; i < 7; i++) for (const p of ['kr_', 'mn_', 'bs_', 'el_']) variantIds.push(p + i);
  for (const id of baseIds.concat(variantIds)) if (D[id]) raw[id] = D[id];

  const FAMILIES = [
    {
      key: 'goblin', shape: 'human', fx: 'venom', power: .8,
      pal: { b1: '#101a0a', b2: '#4a7a2a', metal: '#6a5a1a', metal2: '#ffcc33', rim: '#b6ff5a', eye: '#ffffaa', back: '#0a1208', skin: '#5c8a3a', skinHands: '#5c8a3a' },
      common: { head: 'goblin', skinHands: '#5c8a3a', belt: '#2a1a0e' },
      base: { shape: 'human', power: .6, options: { k: .72, bulk: 1.15, weapon: 'club', armor: false, paul: 0, cape: null, acc: {} } },
      kr: { shape: 'human', power: .45, options: { k: .66, bulk: 1.05, weapon: 'club', armor: false, paul: 0, cape: null, acc: {} } },
      mn: { shape: 'human', power: .75, options: { k: .84, bulk: 1.3, weapon: 'sword', armor: true, paul: 6, cape: '#3a0a0a', cape2: '#14030a', capeRim: '#ff6a3a', capeLen: 80, acc: { crown: '#ffcc33' } } },
      bs: { shape: 'human', power: 1.15, options: { k: 1.02, bulk: 1.75, weapon: 'great', weaponB: 'club', armor: true, paul: 14, paulSpike: true, cape: '#3a0a0a', cape2: '#0a0202', capeRim: '#ffcc33', capeLen: 145, tatter: true, acc: { crown: '#ffcc33', horns: '#b6ff5a' }, core: '#b6ff5a', h: 220, w: 210 } },
      el: { shape: 'human', power: 1.25, options: { k: 1.08, bulk: 1.85, weapon: 'great', weaponB: 'club', armor: true, paul: 15, paulSpike: true, cape: '#2a0a2a', cape2: '#080202', capeRim: '#ff1e3c', capeLen: 155, tatter: true, acc: { crown: '#ff1e3c', horns: '#ff5ec8' }, core: '#ff1e3c', h: 230, w: 220 } }
    },
    {
      key: 'wolf', shape: 'wolf', fx: 'frost', power: .85,
      pal: { b1: '#0c0f16', b2: '#3a4256', metal: '#6a7388', metal2: '#eaf2ff', rim: '#7fd3ff', eye: '#ff3b3b', back: '#05070c' },
      common: { head: 'bear', claws: '#eaf2ff', skinHands: '#5a6272' },
      base: { shape: 'wolf', power: .6, options: { k: .8 } },
      kr: { shape: 'wolf', power: .45, options: { k: .72, h: 110, w: 200 } },
      mn: { shape: 'human', power: .75, options: { k: .95, bulk: 1.45, head: 'bear', weapon: null, claws: '#ffd0d0', armor: true, paul: 9, paulSpike: true, h: 205, w: 170 } },
      bs: { shape: 'human', power: 1.15, options: { k: 1.2, bulk: 2.05, head: 'bear', weapon: null, claws: '#ffffff', armor: true, paul: 14, paulSpike: true, spikes: true, cape: '#10141c', cape2: '#05070c', capeRim: '#9fb4c8', capeLen: 130, tatter: true, acc: { crown: '#c0c8d8' }, fx: 'frost', h: 250, w: 230 } },
      el: { shape: 'human', power: 1.25, options: { k: 1.28, bulk: 2.15, head: 'bear', weapon: null, claws: '#ffd6f4', armor: true, paul: 15, paulSpike: true, spikes: true, cape: '#2a0a2a', cape2: '#05070c', capeRim: '#ff1e3c', capeLen: 145, tatter: true, acc: { crown: '#ff1e3c' }, fx: 'shadow', h: 260, w: 240 } }
    },
    {
      key: 'kasaka', shape: 'snake', fx: 'venom', power: .85,
      pal: { b1: '#041a14', b2: '#1f6a4f', metal: '#9fffcc', metal2: '#ffcc33', rim: '#5affc8', eye: '#ffe14d', back: '#02100c', belly: '#d8f0b0' },
      common: { belly: '#d8f0b0' },
      base: { shape: 'snake', power: .6, options: { k: .85 } },
      kr: { shape: 'snake', power: .45, options: { k: .65, h: 200, w: 190 } },
      mn: { shape: 'drake', power: .75, options: { k: .85, h: 200, w: 230, wingCol: '#1a4a2a', fx: 'venom', evo: 1 } },
      bs: { shape: 'snake', power: 1.15, options: { k: 1.15, h: 290, w: 290, fx: 'venom', acc: { crown: '#ffcc33' }, core: '#5affc8' } },
      el: { shape: 'snake', power: 1.25, options: { k: 1.22, h: 300, w: 300, fx: 'shadow', acc: { crown: '#ff1e3c' }, core: '#ff1e3c', pal: { rim: '#ff5ec8', eye: '#ffffff', b2: '#3a0a4a', belly: '#ffd6f4' } } }
    },
    {
      key: 'orc', shape: 'human', fx: 'fire', power: .9,
      pal: { b1: '#120c06', b2: '#46602a', metal: '#2a2a32', metal2: '#ff8a4a', rim: '#ff3a1a', eye: '#ffd24d', back: '#080402', skin: '#46602a', skinHands: '#46602a', tusk: '#ffd2a0' },
      common: { head: 'orc', skin: '#46602a', skinHands: '#46602a', tusk: '#ffd2a0' },
      base: { shape: 'human', power: .6, options: { k: 1, bulk: 1.4, weapon: 'axe', armor: true, paul: 11 } },
      kr: { shape: 'human', power: .45, options: { k: .62, bulk: 1.1, weapon: 'club', armor: false, paul: 0, cape: null, acc: {} } },
      mn: { shape: 'human', power: .75, options: { k: .95, bulk: 1.45, weapon: 'axe', armor: true, shield: true, paul: 10, cape: '#3a1408', cape2: '#0a0402', capeRim: '#ff5a2a', capeLen: 80 } },
      bs: { shape: 'human', power: 1.15, options: { k: 1.3, bulk: 1.85, weapon: 'axe', weaponB: 'axe', wOffB: -1.35, armor: true, paul: 15, paulSpike: true, cape: '#2a0a0a', cape2: '#080202', capeRim: '#ff3a1a', capeLen: 140, tatter: true, acc: { crown: '#8a8a98' }, h: 260, w: 220 } },
      el: { shape: 'human', power: 1.25, options: { k: 1.36, bulk: 1.95, weapon: 'axe', weaponB: 'axe', wOffB: -1.35, armor: true, paul: 16, paulSpike: true, cape: '#2a0a2a', cape2: '#080202', capeRim: '#ff1e3c', capeLen: 155, tatter: true, acc: { crown: '#ff1e3c' }, h: 270, w: 230 } }
    },
    {
      key: 'baran', shape: 'human', fx: 'fire', power: 1,
      pal: { b1: '#0a0204', b2: '#2a0a10', metal: '#3a1a08', metal2: '#ffcc33', rim: '#ffcc33', eye: '#ff3a1f', back: '#060102' },
      common: { head: 'demon', wings: 'bat', wingCol: '#2a0408', armor: true },
      base: { shape: 'human', power: .65, options: { k: 1, bulk: 1.2, weapon: 'scepter', armor: true, paul: 10, wings: 'bat' } },
      kr: { shape: 'human', power: .45, options: { k: .62, bulk: 1.05, weapon: null, armor: false, paul: 0, cape: null, wings: 'bat', wingCol: '#5a1a08', acc: {} } },
      mn: { shape: 'human', power: .75, options: { k: 1, bulk: 1.25, weapon: 'sword', armor: true, paul: 9, wings: 'bat', wingCol: '#4a0a12' } },
      bs: { shape: 'human', power: 1.15, options: { k: 1.3, bulk: 1.55, weapon: 'scepter', armor: true, paul: 14, paulSpike: true, wings: 'bat', wingCol: '#2a0408', cape: '#2a0408', cape2: '#060102', capeRim: '#ffcc33', capeLen: 160, tatter: true, acc: { crown: '#ffcc33', horns: '#ff4a1f' }, core: '#ff3a1f', fx: 'fire', h: 270, w: 260 } },
      el: { shape: 'human', power: 1.25, options: { k: 1.36, bulk: 1.65, weapon: 'scepter', armor: true, paul: 15, paulSpike: true, wings: 'bat', wingCol: '#3a0a2a', cape: '#2a0a2a', cape2: '#060102', capeRim: '#ff1e3c', capeLen: 170, tatter: true, acc: { crown: '#ff1e3c', horns: '#ff5ec8' }, core: '#ff1e3c', fx: 'shadow', h: 280, w: 270 } }
    },
    {
      key: 'frost', shape: 'human', fx: 'frost', power: .95,
      pal: { b1: '#0a1a30', b2: '#cfe9ff', metal: '#a8dcf5', metal2: '#ffffff', rim: '#7fe0ff', eye: '#ffffff', back: '#050c14', skinHands: '#cfe9ff' },
      common: { head: 'giant', skinHands: '#cfe9ff', weapon: 'icecl' },
      base: { shape: 'human', power: .65, options: { k: 1.1, bulk: 1.55, weapon: 'icecl', armor: true, paul: 12 } },
      kr: { shape: 'orb', power: .45, options: { k: .8, h: 130, w: 130, evo: 1, fx: 'frost', weapon: null, armor: false, cape: null, acc: {} } },
      mn: { shape: 'human', power: .75, options: { k: .95, bulk: 1.35, head: 'helm', helmT: 'iron', armor: true, weapon: 'icecl', shield: true, paul: 10 } },
      bs: { shape: 'human', power: 1.15, options: { k: 1.35, bulk: 2, weapon: 'icecl', armor: true, paul: 16, paulSpike: true, acc: { crown: '#bfeaff', horns: '#eafcff' }, cape: '#1a3350', cape2: '#050c14', capeRim: '#eafcff', capeLen: 150, tatter: true, core: '#7fe0ff', fx: 'frost', h: 285, w: 230 } },
      el: { shape: 'human', power: 1.25, options: { k: 1.42, bulk: 2.1, weapon: 'icecl', armor: true, paul: 17, paulSpike: true, acc: { crown: '#ff1e3c', horns: '#ff5ec8' }, cape: '#2a0a2a', cape2: '#050c14', capeRim: '#ff1e3c', capeLen: 160, tatter: true, core: '#ff1e3c', fx: 'shadow', h: 295, w: 240 } }
    },
    {
      key: 'antqueen', shape: 'human', fx: 'red', power: .95,
      pal: { b1: '#100303', b2: '#4a0f0a', metal: '#2a0a06', metal2: '#ffcc33', rim: '#ff3a1a', eye: '#ffcc33', back: '#080102' },
      common: { head: 'ant', crest: true, insect: true, limb: .8, claws: '#ffd27a', spikes: true, hipH: 96, lean: .08, waist: 5 },
      base: { shape: 'human', power: .65, options: { k: 1, bulk: 1.2, abdomen: true, wings: 'insect', weapon: null } },
      kr: { shape: 'human', power: .45, options: { k: .5, bulk: 1, abdomen: false, wings: null, crest: false, weapon: null, acc: {} } },
      mn: { shape: 'human', power: .75, options: { k: .82, bulk: 1.15, abdomen: false, wings: 'insect', crest: true, weapon: null } },
      bs: { shape: 'human', power: 1.15, options: { k: 1.12, bulk: 1.45, abdomen: true, wings: 'insect', crest: true, acc: { crown: '#ffcc33', horns: '#ff3a1a' }, core: '#ff3a1a', h: 260, w: 250 } },
      el: { shape: 'human', power: 1.25, options: { k: 1.2, bulk: 1.55, abdomen: true, wings: 'insect', crest: true, acc: { crown: '#ff1e3c', horns: '#ff5ec8' }, core: '#ff1e3c', fx: 'shadow', h: 270, w: 260 } }
    },
    {
      key: 'vargo', shape: 'human', fx: 'shadow', power: 1.1,
      pal: { b1: '#1a0408', b2: '#4a0a16', metal: '#2a0c12', metal2: '#8a1a2a', rim: '#ff3355', eye: '#ffd0d8', back: '#0a0204' },
      common: { head: 'helm', helmT: 'igris', armor: true, paul: 10, paulSpike: true, cape: '#5a0a18', cape2: '#14030a', capeRim: '#ff4d6a', tatter: true, capeLen: 125, weapon: 'great', wOff: -1.05, blade: '#ff4d6a' },
      base: { shape: 'human', power: .8, options: { k: 1.1 } },
      bs: { shape: 'human', power: 1.2, options: { k: 1.18, bulk: 1.35, weapon: 'great', weaponB: 'sword', wOffB: 2.2, armor: true, paul: 14, paulSpike: true, cape: '#5a0a18', cape2: '#14030a', capeRim: '#ff3355', capeLen: 165, tatter: true, acc: { crown: '#ffcc33', visor: '#ff3355' }, core: '#ff3355', h: 270, w: 250 } },
      el: { shape: 'human', power: 1.25, options: { k: 1.25, bulk: 1.45, weapon: 'great', weaponB: 'sword', armor: true, paul: 15, paulSpike: true, acc: { crown: '#ff1e3c', visor: '#ff1e3c' }, core: '#ff1e3c', h: 280, w: 260 } }
    }
  ];

  function configFor(familyIndex, variant, override) {
    const f = FAMILIES[familyIndex];
    const v = f[variant] || f.bs || f.base;
    const overrideOptions = override && override.options ? override.options : {};
    const options = Object.assign({}, f.common || {}, v.options || {}, overrideOptions);
    if (v.options && v.options.acc || overrideOptions.acc) options.acc = Object.assign({}, (v.options && v.options.acc) || {}, overrideOptions.acc || {});
    return {
      family: familyIndex, variant, chapter: !!(override && override.chapter), fx: f.fx,
      shape: (override && override.shape) || v.shape || f.shape,
      power: (v.power || f.power || 1) * ((override && override.power) || 1),
      pal: Object.assign({}, f.pal || {}, v.pal || {}, (override && override.pal) || {}),
      options,
      label: (override && override.label) || f.key
    };
  }

  function anchor(cf, A, cfg) {
    const k = cf.k || 1, ax = A.dx || 0, ay = A.dy || 0;
    if (cfg.shape === 'wolf') return { x: 44 * k + ax * 1.3 * k, y: -76 * k + ay, cx: ax * .5 * k, cy: -60 * k + ay, k };
    if (cfg.shape === 'snake') return { x: 18 * k + ax * 1.6 * k, y: -158 * k + ay, cx: -10 * k, cy: -75 * k + ay, k };
    if (cfg.shape === 'drake') return { x: 30 * k + ax * k, y: -90 * k + ay, cx: ax * k, cy: -70 * k + ay, k };
    if (cfg.shape === 'orb') return { x: ax * k, y: -60 * k + ay, cx: ax * k, cy: -60 * k + ay, k };
    return { x: ax * k + 5 * k, y: -(cf.hipH || 88) * k - (cf.torso || 56) * k - 20 * k + ay, cx: ax * k, cy: -(cf.hipH || 88) * k - (cf.torso || 56) * .45 * k + ay, k };
  }

  function backGoblin(c, t, a, cfg) {
    const k = a.k, p = cfg.power, cy = a.cy;
    if (p > .9) {
      const x = -48 * k, top = a.y - 34 * k;
      stroke(c, [[x, 0], [x, top]], rgba(cfg.pal.rim, .55), 3 * k);
      for (let j = 0; j < 3; j++) {
        const y = top + j * 28 * k;
        poly(c, [[x - 10 * k, y], [x, y - 12 * k], [x + 10 * k, y], [x, y + 12 * k]], rgba(cfg.pal.b2, .8), cfg.pal.rim, 1.2, .8);
        glow(c, x, y, 13 * k, cfg.pal.rim, .45);
      }
    }
    const n = Math.max(2, Math.round(3 * p));
    for (let i = 0; i < n; i++) {
      const ang = t * .65 + i * TAU / n, x = Math.cos(ang) * 58 * k, y = cy + Math.sin(ang) * 22 * k;
      glow(c, x, y, 12 * k, cfg.pal.rim, .45);
      poly(c, [[x, y - 6 * k], [x + 5 * k, y], [x, y + 6 * k], [x - 5 * k, y]], rgba(cfg.pal.rim, .35), cfg.pal.rim, 1, .8);
    }
  }

  function backWolf(c, t, a, cfg) {
    const k = a.k, p = cfg.power, n = Math.max(4, Math.round(7 * p));
    for (let i = 0; i < n; i++) {
      const x = (-72 + i * 24) * k, y = a.cy - (18 + (i % 3) * 13) * k + Math.sin(t * 1.8 + i) * 4 * k;
      poly(c, [[x - 5 * k, y + 22 * k], [x, y - 22 * k], [x + 5 * k, y + 22 * k]], rgba(cfg.pal.b2, .45), cfg.pal.rim, 1, .65);
      glow(c, x, y, 12 * k, cfg.pal.rim, .25);
    }
    if (p > .9) {
      c.strokeStyle = rgba(cfg.pal.metal2, .55); c.lineWidth = 2 * k; c.setLineDash([7 * k, 6 * k]); c.lineDashOffset = -t * 18;
      c.beginPath(); c.ellipse(a.cx, a.cy, 76 * k, 48 * k, -.15, 0, TAU); c.stroke(); c.setLineDash([]);
    }
  }

  function backViper(c, t, a, cfg) {
    const k = a.k, p = cfg.power;
    for (let j = 0; j < (p > .9 ? 3 : 2); j++) {
      c.beginPath(); c.moveTo(-86 * k, (-8 - j * 13) * k);
      c.bezierCurveTo(-50 * k, (-65 - j * 12) * k + Math.sin(t + j) * 8 * k, 38 * k, (-35 - j * 18) * k, 48 * k, a.cy);
      c.strokeStyle = rgba(j % 2 ? cfg.pal.rim : cfg.pal.b2, .45); c.lineWidth = (5 - j) * k; c.stroke();
    }
    const n = Math.max(2, Math.round(4 * p));
    for (let i = 0; i < n; i++) {
      const ang = t * .9 + i * TAU / n, x = Math.cos(ang) * 62 * k, y = a.cy + Math.sin(ang) * 32 * k;
      glow(c, x, y, 11 * k, cfg.pal.rim, .5);
      c.fillStyle = rgba(cfg.pal.eye, .8); c.beginPath(); c.arc(x, y, 2.5 * k, 0, TAU); c.fill();
    }
  }

  function backOrc(c, t, a, cfg) {
    const k = a.k, p = cfg.power;
    if (p > .55) {
      const x = -58 * k, top = a.y - 42 * k, wave = Math.sin(t * 2.2) * 5 * k;
      stroke(c, [[x, 0], [x, top]], rgba(cfg.pal.metal2, .7), 3 * k);
      poly(c, [[x, top], [x + 44 * k + wave, top + 8 * k], [x + 35 * k, top + 46 * k], [x, top + 38 * k]], rgba(cfg.pal.b2, .85), cfg.pal.rim, 1.2, .85);
      poly(c, [[x + 16 * k, top + 15 * k], [x + 25 * k, top + 10 * k], [x + 31 * k, top + 18 * k], [x + 23 * k, top + 29 * k], [x + 15 * k, top + 23 * k]], rgba(cfg.pal.eye, .65), cfg.pal.rim, 1, .8);
    }
    for (let i = 0; i < Math.max(2, Math.round(4 * p)); i++) {
      const ang = t * 1.1 + i * TAU / 4, x = Math.cos(ang) * 55 * k, y = a.cy + Math.sin(ang) * 30 * k;
      glow(c, x, y, 10 * k, cfg.pal.rim, .35);
    }
  }

  function backDemon(c, t, a, cfg) {
    const k = a.k, p = cfg.power, n = Math.max(4, Math.round(7 * p));
    for (let i = 0; i < n; i++) {
      const ang = t * (1 + i * .03) + i * TAU / n, r = (42 + (i % 3) * 15) * k;
      const x = a.cx + Math.cos(ang) * r, y = a.cy + Math.sin(ang) * r * .65;
      glow(c, x, y, (10 + i % 3 * 4) * k, i % 2 ? cfg.pal.rim : '#ff4a1f', .5);
      poly(c, [[x, y - 5 * k], [x + 3 * k, y + 4 * k], [x - 3 * k, y + 4 * k]], rgba(cfg.pal.eye, .75), null, 0, .8);
    }
    if (p > .9) {
      c.strokeStyle = rgba(cfg.pal.rim, .45); c.lineWidth = 2 * k; c.beginPath(); c.ellipse(a.cx, a.cy, 78 * k, 58 * k, t * .1, 0, TAU); c.stroke();
    }
  }

  function backFrost(c, t, a, cfg) {
    const k = a.k, p = cfg.power, n = Math.max(4, Math.round(7 * p));
    for (let i = 0; i < n; i++) {
      const x = (-76 + i * 25) * k, y = a.cy - (12 + (i % 3) * 18) * k + Math.sin(t * 1.4 + i) * 5 * k, h = (24 + i % 3 * 12) * k;
      poly(c, [[x - 7 * k, y + h], [x, y - h], [x + 7 * k, y + h], [x, y + h * .55]], rgba(cfg.pal.b2, .35), cfg.pal.rim, 1.1, .7);
      glow(c, x, y, 14 * k, cfg.pal.rim, .3);
    }
    if (p > .9) {
      c.strokeStyle = rgba(cfg.pal.metal2, .5); c.lineWidth = 1.5 * k; c.setLineDash([4 * k, 8 * k]); c.lineDashOffset = t * 12;
      c.beginPath(); c.ellipse(a.cx, a.cy, 82 * k, 62 * k, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    }
  }

  function backInsect(c, t, a, cfg) {
    const k = a.k, p = cfg.power, n = Math.max(5, Math.round(10 * p));
    for (let i = 0; i < n; i++) {
      const ang = t * (.8 + (i % 3) * .15) + i * TAU / n, r = (48 + (i % 4) * 13) * k;
      const x = a.cx + Math.cos(ang) * r, y = a.cy + Math.sin(ang) * r * .55;
      glow(c, x, y, 8 * k, cfg.pal.rim, .45);
      c.fillStyle = rgba(cfg.pal.eye, .8); c.beginPath(); c.ellipse(x, y, 2.2 * k, 4 * k, ang, 0, TAU); c.fill();
      c.strokeStyle = rgba(cfg.pal.rim, .55); c.lineWidth = .8 * k; c.beginPath(); c.moveTo(x - 4 * k, y - 2 * k); c.lineTo(x - 8 * k, y - 7 * k); c.moveTo(x + 4 * k, y - 2 * k); c.lineTo(x + 8 * k, y - 7 * k); c.stroke();
    }
    if (p > .9) {
      c.strokeStyle = rgba(cfg.pal.metal2, .4); c.lineWidth = 1.5 * k; c.setLineDash([3 * k, 7 * k]); c.lineDashOffset = -t * 15;
      c.beginPath(); c.ellipse(a.cx, a.cy, 82 * k, 55 * k, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    }
  }

  function backVargo(c, t, a, cfg) {
    const k = a.k, p = cfg.power;
    for (let i = 0; i < Math.max(3, Math.round(6 * p)); i++) {
      const ang = -t * .7 + i * TAU / 6, x = a.cx + Math.cos(ang) * 68 * k, y = a.cy + Math.sin(ang) * 42 * k;
      glow(c, x, y, 12 * k, cfg.pal.rim, .5);
      poly(c, [[x, y - 7 * k], [x + 4 * k, y], [x, y + 7 * k], [x - 4 * k, y]], rgba(cfg.pal.rim, .3), cfg.pal.rim, 1, .8);
    }
    c.strokeStyle = rgba(cfg.pal.metal2, .45); c.lineWidth = 2 * k; c.beginPath(); c.arc(a.cx, a.cy, 76 * k, t * .3, t * .3 + Math.PI * 1.4); c.stroke();
  }

  function drawBack(c, t, m, A, cf, cfg) {
    if (!A || A.alpha <= .02) return;
    const a = anchor(cf, A, cfg);
    c.save(); c.globalCompositeOperation = 'source-over';
    if (cfg.family === 0) backGoblin(c, t, a, cfg);
    else if (cfg.family === 1) backWolf(c, t, a, cfg);
    else if (cfg.family === 2) backViper(c, t, a, cfg);
    else if (cfg.family === 3) backOrc(c, t, a, cfg);
    else if (cfg.family === 4) backDemon(c, t, a, cfg);
    else if (cfg.family === 5) backFrost(c, t, a, cfg);
    else if (cfg.family === 6) backInsect(c, t, a, cfg);
    else backVargo(c, t, a, cfg);
    c.restore();
  }

  function drawFront(c, t, m, A, cf, cfg) {
    if (!A || A.alpha <= .02) return;
    const a = anchor(cf, A, cfg), k = a.k, p = cfg.pal;
    c.save(); c.globalAlpha *= A.alpha == null ? 1 : A.alpha; c.globalCompositeOperation = 'source-over';
    glow(c, a.x + 4 * k, a.y, 10 * k, p.eye, .8);
    glow(c, a.x + 12 * k, a.y, 7 * k, p.rim, .65);
    if (cfg.family === 0) {
      for (let i = 0; i < 3; i++) { const x = a.x + Math.sin(t * 2 + i * 2) * 24 * k, y = a.y - 12 * k - i * 9 * k; glow(c, x, y, 5 * k, p.rim, .6); }
    } else if (cfg.family === 1) {
      for (let i = 0; i < 4; i++) { const x = a.x + (18 + i * 7) * k, y = a.y + 5 * k + Math.sin(t * 3 + i) * 3 * k; glow(c, x, y, 5 * k, p.rim, .45); }
    } else if (cfg.family === 2) {
      c.fillStyle = rgba(p.rim, .8); c.beginPath(); c.arc(a.x + 19 * k, a.y + 10 * k + Math.sin(t * 3) * 2 * k, 2.5 * k, 0, TAU); c.fill();
      glow(c, a.x + 19 * k, a.y + 10 * k, 9 * k, p.rim, .55);
    } else if (cfg.family === 3) {
      const hand = m.J && cfg.shape === 'human' && m.J.wF ? m.J.wF : [a.x + 28 * k, a.y + 48 * k];
      glow(c, hand[0], hand[1], 18 * k, p.rim, .7);
      c.strokeStyle = rgba(p.eye, .75); c.lineWidth = 1.5 * k; c.beginPath(); c.arc(hand[0], hand[1], 10 * k, t, t + Math.PI * 1.4); c.stroke();
    } else if (cfg.family === 4) {
      glow(c, a.cx, a.cy, 24 * k, p.rim, .65 + Math.sin(t * 3) * .15);
      for (let i = 0; i < 3; i++) { const ang = t * 2 + i * TAU / 3; glow(c, a.cx + Math.cos(ang) * 28 * k, a.cy + Math.sin(ang) * 18 * k, 6 * k, p.eye, .7); }
    } else if (cfg.family === 5) {
      glow(c, a.cx, a.cy, 22 * k, p.rim, .6);
      const hand = m.J && cfg.shape === 'human' && m.J.wF ? m.J.wF : [a.x + 28 * k, a.y + 48 * k];
      poly(c, [[hand[0], hand[1] - 15 * k], [hand[0] + 6 * k, hand[1]], [hand[0], hand[1] + 15 * k], [hand[0] - 6 * k, hand[1]]], rgba(p.metal2, .65), p.rim, 1, .8);
    } else if (cfg.family === 6) {
      glow(c, a.x, a.y - 24 * k, 18 * k, p.metal2, .65);
      for (let i = 0; i < 3; i++) { const ang = t * 1.4 + i * TAU / 3; glow(c, a.x + Math.cos(ang) * 30 * k, a.y + Math.sin(ang) * 18 * k, 5 * k, p.rim, .6); }
    } else {
      glow(c, a.cx, a.cy, 25 * k, p.rim, .7);
      const hand = m.J && cfg.shape === 'human' && m.J.wF ? m.J.wF : [a.x + 28 * k, a.y + 48 * k];
      glow(c, hand[0], hand[1], 20 * k, p.metal2, .75);
    }
    c.restore();
  }

  function decorate(base, cfg) {
    const d = Object.assign({}, base || {});
    const oldDraw = d.draw, oldBack = d.drawBack;
    const opts = Object.assign({}, cfg.options || {});
    d.pal = Object.assign({}, d.pal || {}, cfg.pal || {});
    if (opts.pal) { d.pal = Object.assign({}, d.pal, opts.pal); delete opts.pal; }
    if (opts.acc) { d.acc = Object.assign({}, d.acc || {}, opts.acc); delete opts.acc; }
    Object.assign(d, opts);
    if (!cfg.options || !cfg.options.fx) d.fx = cfg.fx || d.fx;
    d.drawBack = function(c, t, m, A, cf) { if (oldBack) oldBack.call(this, c, t, m, A, cf); drawBack(c, t, m, A, cf, cfg); };
    d.draw = function(c, t, m, A, cf) { if (oldDraw) oldDraw.call(this, c, t, m, A, cf); drawFront(c, t, m, A, cf, cfg); };
    d.__noctisRemodel = cfg.family + ':' + (cfg.chapter ? 'chapter' : cfg.variant);
    return d;
  }

  function install(id, base, cfg) {
    const old = base || D[id];
    if (!old) return;
    if (typeof old === 'function') {
      const wrapped = function(o) { return decorate(old.call(this, o || {}), cfg); };
      wrapped.__noctisRemodel = cfg.family + ':' + (cfg.chapter ? 'chapter' : cfg.variant);
      D[id] = wrapped;
    } else D[id] = decorate(old, cfg);
  }

  const baseRegistryIds = { goblin: 'goblin', wolf: 'wolf', kasaka: 'kasaka', orc: 'orc', baran: 'baran', frost: 'frost', antqueen: 'antqueen' };
  for (let i = 0; i < 7; i++) {
    const f = FAMILIES[i];
    for (const variant of ['base', 'kr', 'mn', 'bs', 'el']) {
      const id = variant === 'base' ? baseRegistryIds[f.key] : variant + '_' + i;
      if (raw[id]) install(id, raw[id], configFor(i, variant));
    }
  }

  const chapterSources = ['bs_0', 'bs_1', 'bs_2', 'boss_igris', 'bs_4', 'bs_5', 'bs_6'];
  const chapterFamilies = [0, 1, 2, 7, 4, 5, 6];
  const chapterIds = chapterSources.map((_, i) => 'rm_ch' + (i + 1));
  const chapterOverrides = [
    { label: 'Raja Goblin Kutukan', pal: { rim: '#d8ff6a', eye: '#fff2a0', metal2: '#ffcc33' }, options: { acc: { crown: '#ffcc33', horns: '#d8ff6a' }, core: '#d8ff6a', orbs: 3, bloom: 32 }, chapter: true, power: 1.15 },
    { label: 'Penjaga Ambang', pal: { rim: '#bfeaff', eye: '#ff3b3b', metal2: '#ffffff' }, options: { acc: { crown: '#eaf2ff' }, core: '#7fd3ff', orbs: 3, bloom: 32 }, chapter: true, power: 1.15 },
    { label: 'Vipera Ingatan', pal: { rim: '#8affd8', eye: '#fff2a0', b2: '#174a5a', belly: '#d8f0ff' }, options: { acc: { crown: '#ffcc33' }, core: '#8affd8', orbs: 3, bloom: 32 }, chapter: true, power: 1.15 },
    { label: 'Vargo, Ksatria Terakhir', pal: { rim: '#ff3355', eye: '#fff0f2', metal2: '#ffcc33' }, options: { acc: { crown: '#ffcc33', visor: '#ff3355' }, core: '#ff3355', orbs: 3, bloom: 34 }, chapter: true, power: 1.2 },
    { label: 'Barzul dan Menara Abu', pal: { rim: '#ffcc33', eye: '#ff3a1f', b2: '#3a0a10' }, options: { acc: { crown: '#ffcc33', horns: '#ff4a1f' }, core: '#ff4a1f', orbs: 3, bloom: 36 }, chapter: true, power: 1.2 },
    { label: 'Raksasa Es Kuno', pal: { rim: '#eafcff', eye: '#7fe0ff', b2: '#d8f4ff' }, options: { acc: { crown: '#ffffff', horns: '#bfeaff' }, core: '#bfeaff', orbs: 3, bloom: 36 }, chapter: true, power: 1.2 },
    { label: 'Ratu Kawanan', pal: { rim: '#ff5a2a', eye: '#ffcc33', b2: '#4a0f2a' }, options: { acc: { crown: '#ffcc33', horns: '#ff1e3c' }, core: '#ff1e3c', orbs: 3, bloom: 36 }, chapter: true, power: 1.2 }
  ];
  chapterIds.forEach((id, i) => {
    const source = chapterSources[i], family = chapterFamilies[i];
    if (raw[source]) install(id, raw[source], configFor(family, 'bs', chapterOverrides[i]));
  });

  const MOVES = [
    { kr: [['melee', 3], ['multi', 1]], mn: [['melee', 2], ['proj', 2], ['multi', 1]], bs: [['melee', 2], ['proj', 2], ['summonx', 1], ['roar', 1]], el: [['multi', 2], ['proj', 2], ['summonx', 1], ['roar', 1]] },
    { kr: [['melee', 3], ['multi', 1]], mn: [['blitz', 2], ['melee', 2], ['proj', 1]], bs: [['blitz', 3], ['vanish', 2], ['spikes', 2], ['melee', 1]], el: [['blitz', 3], ['vanish', 2], ['spikes', 2], ['multi', 1]] },
    { kr: [['melee', 3], ['proj', 1]], mn: [['proj', 3], ['multi', 2], ['devour', 1]], bs: [['proj', 3], ['multi', 2], ['bolt', 2], ['devour', 1]], el: [['proj', 3], ['multi', 2], ['bolt', 2], ['devour', 1]] },
    { kr: [['melee', 3], ['multi', 1]], mn: [['melee', 2], ['wave', 2], ['blitz', 1]], bs: [['blitz', 3], ['wave', 2], ['melee', 2], ['roar', 1]], el: [['blitz', 3], ['wave', 2], ['multi', 2], ['roar', 1]] },
    { kr: [['melee', 3], ['proj', 1]], mn: [['melee', 2], ['breath', 1], ['proj', 2]], bs: [['breath', 3], ['meteor', 2], ['vanish', 1], ['summonx', 1]], el: [['breath', 3], ['meteor', 2], ['vanish', 2], ['summonx', 1]] },
    { kr: [['melee', 3], ['proj', 1]], mn: [['melee', 2], ['spikes', 2], ['proj', 1]], bs: [['spikes', 3], ['wave', 2], ['proj', 2], ['roar', 1]], el: [['spikes', 3], ['wave', 2], ['multi', 2], ['roar', 1]] },
    { kr: [['melee', 3], ['multi', 1]], mn: [['multi', 2], ['summonx', 1], ['proj', 2]], bs: [['summonx', 3], ['multi', 3], ['devour', 1], ['proj', 2]], el: [['summonx', 3], ['multi', 3], ['devour', 1], ['proj', 2]] }
  ];
  for (let i = 0; i < 7; i++) {
    const f = FAMILIES[i];
    for (const variant of ['kr', 'mn', 'bs', 'el']) {
      const id = variant + '_' + i;
      if (!combat[id]) continue;
      combat[id] = Object.assign({}, combat[id], { moves: MOVES[i][variant].map(x => x.slice()), col: f.pal.rim, pcol: f.pal.eye || f.pal.rim });
    }
    const baseId = ({ goblin: 'goblin', wolf: 'wolf', kasaka: 'kasaka', orc: 'orc', baran: 'baran', frost: 'frost', antqueen: 'antqueen' })[f.key];
    if (combat[baseId]) combat[baseId] = Object.assign({}, combat[baseId], { col: f.pal.rim, pcol: f.pal.eye || f.pal.rim });
  }
  chapterIds.forEach((id, i) => {
    const source = chapterSources[i], family = chapterFamilies[i];
    if (!combat[source]) return;
    const moves = family === 7 ? [['blitz', 3], ['vanish', 2], ['melee', 2], ['roar', 1]] : MOVES[family].bs;
    combat[id] = Object.assign({}, combat[source], { moves: moves.map(x => x.slice()), col: (chapterOverrides[i].pal && chapterOverrides[i].pal.rim) || FAMILIES[family].pal.rim, pcol: (chapterOverrides[i].pal && chapterOverrides[i].pal.eye) || FAMILIES[family].pal.eye || FAMILIES[family].pal.rim });
  });

  // Story bosses use dedicated visual/FD IDs only at battle entry. CH, saves and rewards are untouched.
  const oldEnter = enterGate;
  enterGate = function(g) {
    if (g && g.mode === 'story') {
      let ci = -1;
      try { ci = CH.findIndex(c => c.n === g.n); } catch (e) {}
      if (ci < 0 && g.gi != null) ci = +g.gi;
      if (ci >= 0 && ci < chapterIds.length) g = Object.assign({}, g, { fk: chapterIds[ci] });
    }
    return oldEnter(g);
  };

  try {
    if (typeof TNAME !== 'undefined') {
      chapterIds.forEach((id, i) => { TNAME[id] = chapterOverrides[i].label; });
      for (let i = 0; i < 7; i++) for (const v of ['kr', 'mn', 'bs', 'el']) TNAME[v + '_' + i] = FAMILIES[i].key + ' ' + v;
    }
  } catch (e) {}

  window.NOCTIS.remodel = {
    version: '1.0', name: 'NOCTIS Remodel v1',
    families: FAMILIES.map((f, i) => ({ index: i, key: f.key, shape: f.shape })),
    gateIds: variantIds, chapterIds, chapterSources,
    compatibility: { saveKeys: 'unchanged', rewards: 'unchanged', story: 'unchanged', stats: 'HP/ATK unchanged; moves redesigned' },
    getDef: id => D[id]
  };
})();
;

/* === id="noctis-combat-v2" === */
/* NOCTIS Combat v2 — target-aware hitboxes, fluid movement, aggressive foe AI */
(function(){
'use strict';
const C=window.NOCTIS.combat=window.NOCTIS.combat||{};
let originalHit=null;
const objList=()=>Array.isArray(B.objs)?B.objs.filter(o=>o&&o.hp>0):[];
const objById=id=>objList().find(o=>o.id===id)||null;
function liveShieldTarget(){
 const live=objList();if(!live.length)return null;
 return live.find(o=>o.id===B.targetObj)||live[0];
}
const isObj=o=>!!(o&&o!==B.F&&o!==B.P&&objList().includes(o));
function defFor(o){
  let kind=o===B.P?'player':o===B.F?B.fk:o.cv&&o.cv._rig&&o.cv._rig.kind;
  let D=kind&&RIG.DEFS[kind];if(typeof D==='function'){try{D=D(o.cv&&o.cv._rig&&o.cv._rig.o||{});}catch(e){D=null;}}
  return D||{};
}
function scaleFor(o,D){
  const cv=o.cv,m=cv&&cv._rig,ratio=cv&&o.w?cv.width/o.w:1;
  let s=m&&m.sc?m.sc/(ratio||1):0;
  if(!isFinite(s)||s<=0){const h=D.h||o.h||200,w=D.w||o.w||150;s=Math.min((o.h||200)*.86/h,(o.w||150)*.9/w)||1;}
  return s;
}
/* Logical CSS-pixel anchors. RIG draws feet at 95% of each character canvas. */
function anchor(o){
  if(!o)return {x:(B.W||390)/2,y:(B.GY||600)-90,w:80,h:180,feet:B.GY||600,left:0,right:0,top:0,bottom:0};
  if(isObj(o)){
    const w=o.w||44,h=o.h||54,x=o.x,y=o.y==null?B.GY:o.y;
    return {x,y:y-h*.5,w,h,feet:y,left:x-w*.5,right:x+w*.5,top:y-h,bottom:y,object:true};
  }
  const D=defFor(o),s=scaleFor(o,D),cv=o.cv,flip=!!(cv&&cv._rig&&cv._rig.o&&cv._rig.o.flip);
  const x=o.x-(D.ox||0)*s*(flip?-1:1),feet=B.GY+(o.y||0);
  const h=Math.max(42,(D.h||o.h||200)*s),w=Math.max(28,Math.min((o.w||150)*.82,(D.w||o.w||150)*s*.62));
  return {x,y:feet-h*.5,w,h,feet,left:x-w*.5,right:x+w*.5,top:feet-h,bottom:feet};
}
function targetKey(t){return t===B.F?'boss':t&&t.id?t.id:'boss';}
function resolveTarget(ref){
  if(ref===B.F||ref==='boss')return B.F;
  if(ref&&ref.id&&objList().includes(ref))return ref;
  if(typeof ref==='string'&&ref!=='boss')return objById(ref);
  return null;
}
function currentTarget(){
  if(B.targetObj){const o=objById(B.targetObj);if(o)return o;B.targetObj=null;}
  return B.F;
}
function validTarget(t){
 if(t===B.F)return B.F&&B.F.hp>0?B.F:null;
 if(isObj(t)&&t.hp>0)return t;
 /* A delayed hit may outlive its captured object. Recover only that lost
    object reference to a living object; never fall through to a shielded boss. */
 if(t&&typeof t==='object'&&t!==B.F&&B.bossShielded){
  const next=liveShieldTarget();if(next){B.targetObj=next.id;return next;}
 }
 return currentTarget();
}
function reachFor(target,attacker){
  const a=anchor(attacker||B.P),b=anchor(target||B.F),extra=target===B.F?34:target===B.P?28:14;
  return a.w*.5+b.w*.5+extra;
}
function faceTarget(t){
  const a=anchor(t);if(B.P.cv&&B.P.cv._rig)B.P.cv._rig.o.flip=a.x<B.P.x;
  if(B.F.cv&&B.F.cv._rig)B.F.cv._rig.o.flip=B.P.x<B.F.x;
}
function approach(t,cb){
  t=validTarget(t)||currentTarget();if(!t)return;const a=anchor(t);let side=B.P.x<=a.x?-1:1;
  let tx=a.x+side*reachFor(t,B.P);if(tx<B.W*.07||tx>B.W*.93){side=-side;tx=a.x+side*reachFor(t,B.P);}
  tx=clamp(tx,B.W*.07,B.W*.93);faceTarget(t);
  if(Math.abs(B.P.x-tx)>14)dash(B.P,tx,cb);else cb();
}
function restPosition(t){
  t=validTarget(t)||currentTarget();if(!t)return B.P.home;const a=anchor(t);let side=B.P.x<=a.x?-1:1;
  let x=a.x+side*reachFor(t,B.P)*1.16;if(x<B.W*.07||x>B.W*.93){side=-side;x=a.x+side*reachFor(t,B.P)*1.16;}
  return clamp(x,B.W*.07,B.W*.93);
}
function defaultFoeHome(){return B.W*(B.W>B.H&&B.H<560?.75:B.W<560?.74:.7);}
function foeRest(){
  const p=anchor(B.P),f=anchor(B.F);let side=f.x<=p.x?-1:1,x=p.x+side*reachFor(B.P,B.F)*1.22;
  if(x<B.W*.07||x>B.W*.93){side=-side;x=p.x+side*reachFor(B.P,B.F)*1.22;}
  return clamp(x,B.W*.07,B.W*.93);
}
function inPlayerRange(t,step){const p=anchor(B.P),a=anchor(t);return Math.abs(p.x-a.x)<=reachFor(t,B.P)*(step===4?1.28:1.16)+18;}
function hitAt(t,base,o){t=validTarget(t)||currentTarget();if(!t)return 0;o=Object.assign({},o||{},{target:targetKey(t),toBoss:t===B.F});return hit(base,o);}

/* One damage pipeline for both the monster and arena objects. */
function calcDamage(base,o,target){
  o=o||{};base=Math.max(0,Number(base)||0);if(!base)return {dmg:0,crit:false};
  let m=1;try{if(typeof dmgM==='function')m*=dmgM();}catch(e){}
  if(o.kind==='sh'&&(ST.pevo||0)>=3)m*=1.25;
  if(o.kind==='s'&&!o.noSkMul&&B.skId){m*=skMul(B.skId);if(B.chain){m*=1.3;B.chain=false;}}
  try{const pv=(window.ST&&ST.prog)||{};let bm=(pv.baraForge||0)*.03;if(pv.moralBab1==='take')bm+=.06;if(pv.moralBab6==='break')bm+=.08;m*=1+bm;}catch(e){}
  base*=m*10;
  try{if(B.magic||(o.kind==='s'&&window.__MAGIC&&window.__MAGIC.includes(B.skId)))base*=1+Math.min(.8,tot('INT')*.008);}catch(e){}
  try{if(ST.eq.weapon==='w_knight'&&o.kind==='fin')base*=1.15;}catch(e){}
  try{if(ST.eq.weapon==='w_kamish'&&(B.wave>=2||(B.g&&B.g.mode)))base*=1.08;}catch(e){}
  try{if(ST.eq.weapon==='w_baruka'&&ST.eq.off==='o_baruka'){base*=1.06;B.P.pairSpd=1.1;}}catch(e){}
  if(target===B.F)try{
    if(ST.eq.weapon==='w_kasaka'){if(window.NOCTIS_STATUS)NOCTIS_STATUS.apply('foe','poison',3400);if(Math.random()<.08&&(!B.F.stun||B.F.stun<B.now)){B.F.stun=B.now+2000;RIG.act(B.F.cv,'stun');plog('Racun Kasaka','musuh terhuyung 2 detik');if(window.NOCTIS_STATUS)NOCTIS_STATUS.apply('foe','stun',2000);}}
    if(ST.eq.weapon==='w_kamish'&&window.NOCTIS_STATUS&&Math.random()<.28)NOCTIS_STATUS.apply('foe','burn',3200);
    if((ST.eq.weapon==='w_baruka'||ST.eq.off==='o_baruka')&&window.NOCTIS_STATUS&&Math.random()<.22)NOCTIS_STATUS.apply('foe','freeze',2800);
    if(ST.eq.off==='o_fang'&&o.kind==='fin'&&window.NOCTIS_STATUS)NOCTIS_STATUS.apply('foe','curse',3600);
  }catch(e){}
  const crit=o.crit||B.nextCrit||critRoll();if(B.nextCrit&&o.kind!=='u')B.nextCrit=false;
  const mult=(1+Math.min(B.combo||0,200)*.004)*(B.fear>B.now?1.3:1);
  const m7=(window.ST&&ST.prog&&ST.prog.moralBab7==='accept')?(crit?1.18:1.08):1;
  let dmg=base*mult*m7*(1+(fxSum('dmg')+rageB())/100)*(crit?2+pasV('critD')+fxSum('critd')/100:1)*(B.g&&(B.wave>=2||(B.g&&B.g.mode))&&ST.eq.face==='fc_oni'?1.05:1)*rr(.97,1.03);
  if(target===B.F&&B.bossShielded&&objList().length)dmg*=.25;
  return {dmg:Math.max(1,Math.round(dmg)),crit};
}
function updateCombo(o){
  if(!o.noCombo){B.combo=(B.combo||0)+1;B.comboT=B.now;B.maxCombo=Math.max(B.maxCombo||0,B.combo);const e=bq('btCombo');if(e){e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump');}if(!o.noFx&&COMBO_T.includes(B.combo))combatComboBurst(B.combo,B._hitTarget||currentTarget());}
  B.ult=Math.min(100,B.ult+(o.kind==='u'?0:o.crit?3.5:o.kind==='s'?1.4:2));
}
function combatComboBurst(n,t){
  if(!t&&B._hitTarget)t=B._hitTarget;t=validTarget(t)||currentTarget();if(!t)return;const a=anchor(t),col=n>=50?'#ffcc33':n>=20?'#b46bff':'#4fc3ff';
  try{sfx('combo',n);RIG.hitstop(170,.02);big(`${n} COMBO<small>COMBO BURST</small>`,'#fff',col);speed(col,520);flash(col,.32,380);quake(9,320);zoom(1.08,120,a.x,a.y);later(300,()=>zoom(1,380));}catch(e){}
  B.ult=Math.min(100,B.ult+10);
  for(let i=0;i<3;i++)later(140+i*110,()=>{if(B.over)return;cut(a.x+rr(-30,30),a.y+rr(-40,30),a.h*1.1,rr(-1.2,1.2),col,4,380);sfx('skMut');hitAt(t,pBase()*.7*(1+n/60),{kind:'s',noCombo:true,col});});
}
function bossRawDamage(x,label){
  if(!B.on||B.over||!B.F||B.F.hp<=0)return 0;let dmg=Math.max(1,Math.round(x));if(B.bossShielded&&objList().length)dmg=Math.max(1,Math.round(dmg*.25));
  if(B.phaseLock&&window.NOCTIS.battleExt&&NOCTIS.battleExt.applyPhaseLock)dmg=NOCTIS.battleExt.applyPhaseLock(B.F,dmg);
  const before=B.F.hp;B.F.hp=Math.max(0,B.F.hp-dmg);const dealt=before-B.F.hp;B.dealt=(B.dealt||0)+dealt;const a=anchor(B.F);
  try{num(label||fmt(dealt),a.x,a.y-a.h*.35,'s');spark(a.x,a.y,B.bc||'#fff',10,5);}catch(e){}
  if(B.F.hp<=0&&!B.over)try{victory();}catch(e){}return dealt;
}
function bossHit(base,o){
  const F=B.F;if(!F||F.hp<=0||B.over)return 0;const calc=calcDamage(base,o,F);let dmg=calc.dmg;
  if(B.phaseLock&&window.NOCTIS.battleExt&&NOCTIS.battleExt.applyPhaseLock)dmg=NOCTIS.battleExt.applyPhaseLock(F,dmg);
  const before=F.hp;F.hp=Math.max(0,F.hp-dmg);const dealt=before-F.hp;B.dealt=(B.dealt||0)+dealt;
  if(!o.noFx)try{hitFx(dealt,calc.crit,o);}catch(e){window.NOCTIS.logError('combat:hitFx',e);}if(B.over)return dealt;
  const a=anchor(F),k=o.kind||'n',cls=k==='u'?'u':calc.crit?'c':(k==='s'||k==='sh')?'s':'';
  try{num(fmt(dealt),a.x+rr(-18,18),a.y-a.h*.18,cls);}catch(e){}
  const armor=F.state==='tele'||F.state==='atk'||F.state==='lift';
  if(o.kd&&F.hp>0&&F.state==='tele'&&!F.heavy){try{cancelFoe();num('STAGGER',a.x,a.y-a.h*.45,'m');}catch(e){}}
  if(F.hp>0&&!armor)try{RIG.act(F.cv,o.kd?'kd':'hit',o.kd?1:1.7);}catch(e){}else if(F.cv&&F.cv._rig)F.cv._rig.burst=true;
  if(!o.noFx){try{const hs={n:40,fin:110,s:50,sh:70,u:0}[k]||40;if(hs)RIG.hitstop(calc.crit?hs+45:hs);quake({n:3,fin:10,s:4,sh:6,u:0}[k]+(calc.crit?4:0));spark(a.x+rr(-22,22),a.y+rr(-34,30),o.col||'#fff',calc.crit?22:12,calc.crit?9:6);spark(a.x,a.y,'#ffffff',6,4,.7);if(k==='n')sfx(calc.crit?'hitC':'hitN');else if(k==='fin')sfx('hitC');else sfx(calc.crit?'hitC':'hitS');}catch(e){}}
  if(F.hp>0&&!armor){const dir=F.x>=B.P.x?1:-1;F.x=clamp(F.x+dir*(o.kd?26:5),B.W*.06,B.W*.94);}
  updateCombo(o);if(!o.noFx)try{vib(k==='u'?60:k==='fin'?30:k==='s'?12:0);}catch(e){}
  if(F.hp<=0&&!B.over)try{victory();}catch(e){window.NOCTIS.logError('combat:victory',e);}return dealt;
}
function objectPassives(dmg,crit,o,skipCore){
 if(!window.PL)window.PL={lines:[],cnt:{},hits:0,crits:0,saved:0,heal:0};
 if(!skipCore){PL.hits++;if(crit)PL.crits++;try{const st=Math.min(15,fxSum('steal'));if(st){const hh=Math.max(1,Math.round(dmg*st/100));ST.hp=Math.min(maxHp(),ST.hp+hh);PL.heal=(PL.heal||0)+hh;}}catch(e){}}
 try{const v=pasV('vamp');if(v&&dmg>0)ST.hp=Math.min(maxHp(),ST.hp+dmg*v*(crit&&pas('vamp')>=3?2:1));}catch(e){}
}
function objectHit(base,o,obj){
  const calc=calcDamage(base,o,obj),a=anchor(obj),before=obj.hp,dealt=Math.min(before,calc.dmg);B.dealt=(B.dealt||0)+dealt;
  try{if(window.NOCTIS.battleExt&&NOCTIS.battleExt.damageObj)NOCTIS.battleExt.damageObj(obj.id,dealt);else{obj.hp=Math.max(0,obj.hp-dealt);if(!obj.hp)B.objs=B.objs.filter(x=>x!==obj);}}catch(e){window.NOCTIS.logError('combat:object',e);}
  const fxOpts=Object.assign({},o,{targetEntity:obj,target:obj.id,toBoss:false});
  const previousTarget=B._hitTarget;B._hitTarget=obj;
  try{
    try{if(!o.noFx&&typeof hitFx==='function')hitFx(dealt,calc.crit,fxOpts);}catch(e){NOCTIS.logError('combat:objectFx',e);}
    objectPassives(dealt,calc.crit,o,!o.noFx);
  }finally{B._hitTarget=previousTarget;}
  const k=o.kind||'n',cls=k==='u'?'u':calc.crit?'c':(k==='s'||k==='sh')?'s':'';
  try{num(fmt(dealt),a.x+rr(-10,10),a.y-a.h*.35,cls);spark(a.x,a.y,o.col||obj.col||'#fff',calc.crit?18:10,calc.crit?8:5);ring(a.x,a.feet,5,a.w*.8,o.col||obj.col||'#fff',280,.3);}catch(e){}
  if(!o.noFx)try{RIG.hitstop(calc.crit?70:35);quake(calc.crit?5:2,180);sfx(calc.crit?'hitC':'hitN');}catch(e){}
  updateCombo(o);
  if(!o.fromOrb&&!o.noOrb&&window.__NOCTIS_ORB__&&typeof window.__NOCTIS_ORB__.fireNextOrb==='function')window.__NOCTIS_ORB__.fireNextOrb();
  return dealt;
}
function combatHit(base,o){
  o=Object.assign({},o||{});if(!B.on||B.over||!B.F)return 0;let t;
  if(o.toBoss)t=B.F;else if(o.target!=null)t=resolveTarget(o.target);else t=currentTarget();if(!t&&o.toBoss===undefined&&o.target==null)t=currentTarget();if(!t)return 0;
  const previous=B._hitTarget;B._hitTarget=t;
  try{
    if(t===B.F){
      /* Keep the original boss pipeline so passives, phase locks and loot stay intact. */
      if(!originalHit)return bossHit(base,o);
      const F=B.F,before=F.hp;o.toBoss=true;originalHit(base,o);
      return Math.max(0,before-(B.F===F?F.hp:0));
    }
    return objectHit(base,o,t);
  }finally{B._hitTarget=previous;}
}

/* Basic combo: approach the selected body, check range at impact, and aim FX there. */
function doAtk(){if(!B.on||B.lock||B.over)return;if(B.now<B.busy){if(B.busy-B.now<400)B.buf=true;return;}const step=(B.now-B.lastEnd<560&&B.step<4)?B.step+1:1;B.step=step;const t=currentTarget();approach(t,()=>(window.strike||strike)(step,t));}
function strike(step,t){
  t=validTarget(t)||currentTarget();if(!t)return;const sp=pSpd(),[d,fr]=SDUR[step],ms=d/sp*1000;RIG.act(B.P.cv,'a'+step,sp);B.busy=B.now+ms*.8;B.lastEnd=B.now+ms;B.retT=B.now+ms+700;B.cstep=step;B.cT=B.now;if(step===4)B.finT=B.now+SDUR[4][0]/pSpd()*1000*SDUR[4][1];
  later(ms*fr,()=>{if(B.over)return;t=validTarget(t)||currentTarget();if(!t)return;if(!inPlayerRange(t,step)){const p=anchor(B.P);num('MISS',p.x,p.y-p.h*.3,'m');return;}const a=anchor(t),c=B.bc;
    if(step===1){sfx('sl1');slashArc(a.x-8,a.y,a.h*.34,-2.4,.6,c,14);}
    if(step===2){sfx('sl2');slashArc(a.x,a.y+8,a.h*.34,2.5,-.5,c,14);}
    if(step===3){sfx('sl3');cut(a.x,a.y,a.h*.8,.75,c,4);later(50,()=>cut(a.x,a.y,a.h*.8,-.75,c,4));}
    if(step===4){sfx('slF');slashArc(a.x,a.y-10,a.h*.42,-1.9,1.5,c,22,340);ring(a.x,a.feet,10,a.w*.8,c,520);crackFx(a.x,a.feet,c);quake(9,280);}
    const tGap=B.now-(B.lastHitT||0),tCap=fxSum('rage')?7:5;B.tempo=tGap<480?Math.min(tCap,(B.tempo||0)+1):1;B.lastHitT=B.now;B.streak=(B.streak||0)+1;
    let m=[1,1.15,1.55,2.7][step-1]*(1+.05*Math.max(0,(B.tempo||1)-1));if(t===B.F&&B.F.stun&&B.F.stun>B.now)m*=1.25;if(step===4&&B.tempo>=tCap){m*=1.6;try{big('GERHANA<small>TEMPO PENUH</small>','#fff3c4','#ffcc33');RIG.hitstop(140);flash('#ffcc33',.22,300);}catch(e){}}
    if(B.balas&&B.now<B.balas){m*=1.35;B.balas=0;}if((B.riposte||0)>0){m*=1.2;B.riposte--;}
    const pOn=step===1&&B.parry&&B.now<B.parry;if(pOn){B.parry=0;m*=1.8;}hitAt(t,pBase()*m,{kind:step===4?'fin':'n',col:c,kd:step===4});
    if(pOn){parryHit(t);try{sfx('slF');RIG.hitstop(110);flash('#eaf6ff',.22,240);big('PARRI','#eaf6ff','#46f0a0');if(!B._parryStunCd||B.now>=B._parryStunCd){B._parryStunCd=B.now+4000;F_stun();}B.riposte=2;sys('PARRI: damage 1,8x, balasan 1,2x, dan 2 serangan berikutnya +20%.',2000);}catch(e){}}
    if(step===3)later(60,()=>{if(!B.over)hitAt(t,pBase()*.5,{kind:'n',col:c});});
    let uniq=0;try{const seen={};for(const sl in ST.eq){const id=ST.eq[sl],it=id&&ITEMS[id];if(it&&it.fx)for(const kk in it.fx)if(!seen[kk]){seen[kk]=1;uniq++;}}}catch(e){}
    if(uniq>=2&&B.streak%12===0)later(90,()=>{if(B.over)return;try{sfx('gong');flash('#b26bff',.2,300);big('SINKRONI<small>'+uniq+' PASIF AKTIF</small>','#e3d0ff','#b26bff');hitAt(t,pBase()*(.9+uniq*.15),{kind:'s',noSkMul:true,col:'#b26bff'});plog('Sinkroni',uniq+' pasif menyatu');}catch(e){}});
    if(step===4&&ST.eq.off==='o_fang')later(380,()=>{if(B.over)return;const z=anchor(t);fx({k:'crescent',x:z.x,y:z.y,r:z.h*.7,col:'#b26bff',life:420});hitAt(t,pBase()*1.2,{kind:'s',noSkMul:true,col:'#b26bff',noCombo:true});});
  });
}
function parryHit(t){try{hitAt(t||currentTarget(),pBase()*1.2,{kind:'fin',kd:true,col:'#eaf6ff'});plog('Parry','damage dipantulkan + musuh terhuyung');}catch(e){}}
function dashSlash(){if(!B.on||B.over||B.lock)return;const t=currentTarget();B.dodgeCD=B.now+780;B.busy=B.now+380;B.lock=true;sfx('dodge');const near=B.now-(B.lastWarn||-9999)<330;approach(t,()=>{if(B.over){B.lock=false;return;}const a=anchor(t);RIG.act(B.P.cv,'a3',1.7);ghostSnap(B.P);cut(a.x,a.y,a.h*.9,.8,B.bc,5);later(60,()=>cut(a.x,a.y,a.h*.9,-.8,'#eaf6ff',4));sfx('sl3');B.step=0;if(near){(window.perfectDodge||perfectDodge)();B.parry=B.now+1750;}hitAt(t,pBase()*1.9,{kind:'fin',col:B.bc});plog('Dash Tebas','serangan kejar +190% damage');later(220,()=>{B.lock=false;B.retT=B.now+380;});});}
function perfectDodge(){B.perfect++;sfx('pdodge');RIG.slow(760,.34);flash('#3fb6ff',.32,440);big('PERFECT<small>MENGHINDAR SEMPURNA</small>','#d6f1ff','#3fb6ff');B.ult=Math.min(100,B.ult+10);B.nextCrit=true;B.parry=B.now+1750;ghostSnap(B.P);const p=anchor(B.P);ring(p.x,p.y,10,140,'#3fb6ff',600,1);B.dodgeCD=Math.min(B.dodgeCD||B.now,B.now+240);try{ST.mp=Math.min(maxMp(),ST.mp+10);num('PARRY SIAP',p.x,p.y-p.h*.65,'m');sys('PERFECT DODGE: parry terbuka 1,75 dtk. Serangan berikutnya memantulkan damage.',1600);}catch(e){}if(pas('swift')>=3&&!B.over)later(260,()=>{if(B.over||B.lock)return;const t=currentTarget(),a=anchor(t);ghostSnap(B.P);cut(a.x,a.y,a.h*1.2,.6,'#9fe4ff',5,400);cut(a.x,a.y,a.h*1.2,-.6,'#fff',5,400);sfx('slF');hitAt(t,pBase()*2.2,{kind:'fin',crit:true,kd:true,col:'#9fe4ff'});});}

/* Target-aware skill set. Tiers and MP/cooldown rules stay compatible with v3. */
const skillFinish=(ms=0)=>later(ms,()=>{if(B.on){B.lock=false;B.retT=B.now+450;}});
function skillTarget(t){return validTarget(t)||currentTarget();}
function skillStrike(t,base,o){return hitAt(skillTarget(t),base,o);}
const combatSkills={
  mut(T,t){t=skillTarget(t);const n=[7,11,16][T],c=B.bc;approach(t,()=>{for(let i=0;i<n;i++)later(i*(T?78:95),()=>{if(B.over)return;const a=anchor(skillTarget(t));RIG.act(B.P.cv,['a1','a2','a3'][i%3],2.8);ghostSnap(B.P);cut(a.x+rr(-18,18),a.y+rr(-a.h*.25,a.h*.2),a.h*rr(.6,1),rr(-1.5,1.5),i%3?c:'#fff',T===2?4:3);sfx('skMut');skillStrike(t,pBase()*.55,{kind:'s',col:c});});later(n*(T?78:95)+80,()=>{if(B.over){B.lock=false;return;}const a=anchor(skillTarget(t));RIG.act(B.P.cv,'a4',1.6);later(230,()=>{if(B.over){B.lock=false;return;}const z=anchor(skillTarget(t));if(T===2){impact(2);fx({k:'xcross',x:z.x,y:z.y,r:B.W*.6,col:'#b26bff',w:16,life:700});speed('#b26bff',500);quake(20,500);}else{cut(z.x,z.y,z.h*1.5,.8,'#fff',6,500);cut(z.x,z.y,z.h*1.5,-.8,c,6,500);}flash('#fff',.4);sfx('slF');quake(12,300);skillStrike(t,pBase()*[2.4,3,4.2][T],{kind:'fin',kd:true,col:c});skillFinish(T?200:0);});});});},
  rush(T,t){
    t=skillTarget(t);const c=B.bc,n=[9,16,26][T];
    for(let j=0;j<[3,4,6][T];j++)later(j*150,()=>RIG.act(B.P.cv,'throw',1.8));
    for(let i=0;i<n;i++)later(80+i*(T?42:62),()=>{
      if(B.over)return;const a=anchor(skillTarget(t)),p=anchor(B.P);sfx('skThrow');
      fx({k:'proj',dag:true,x0:p.x+24,y0:p.y-12,x1:a.x+rr(-18,18),y1:a.y+rr(-28,24),arc:rr(-70,70),col:i%5?c:'#fff',life:T?200:240,end:()=>{
        if(B.over)return;const z=anchor(skillTarget(t));spark(z.x,z.y,c,4,5);skillStrike(t,pBase()*.45,{kind:'s',col:c});
      }});
    });
    const e=80+n*(T?42:62);
    if(T===2)later(e+80,()=>{
      if(B.over)return;const a=anchor(skillTarget(t)),p=anchor(B.P);
      fx({k:'proj',x0:p.x,y0:-60,x1:a.x,y1:a.y,r:46,col:'#b26bff',life:340,end:()=>{
        if(B.over)return;impact(1);flash('#fff',.6);ring(a.x,a.feet,10,B.W*.7,'#b26bff',800);crackFx(a.x,a.feet,'#b26bff');quake(18,500);skillStrike(t,pBase()*4,{kind:'fin',kd:true,col:'#b26bff'});
      }});
      skillFinish(e+500);
    });else skillFinish(e+380);
  },
  fear(T,t){t=skillTarget(t);const p=anchor(B.P);RIG.act(B.P.cv,'ult',1.8);sfx('skFear');ring(p.x,p.y,10,B.W*.95,'#ff1e3c',900,1);ring(p.x,p.y,10,B.W*.6,'#ff6a7a',700,1);flash('#ff0022',.3,700);B.dark=.4+T*.15;if(T===2){fx({k:'eyes',col:'#ff1e3c',life:1400});chroma(600);}if(T)later(250,()=>skillStrike(t,pBase()*1.5*T,{kind:'s',col:'#ff3355',noCombo:true}));later(380,()=>{if(B.over)return;if(t===B.F){cancelFoe();RIG.act(B.F.cv,'stun');const st=[3000,4000,5000][T];B.F.stun=B.now+st;B.F.next=Math.max(B.F.next,B.now+st+300);bq('btF').classList.add('stn');}const a=anchor(t);num('TAKUT',a.x,a.y-a.h*.45,'m');skillStrike(t,pBase()*.7,{kind:'s',col:'#ff3355',noCombo:true});});later(T===2?1300:800,()=>{B.dark=0;B.lock=false;});},
  ruler(T,t){t=skillTarget(t);const isBoss=t===B.F,p=anchor(B.P),a=anchor(t);RIG.act(B.P.cv,'skill',.55);sfx('skLift');fx({k:'tend',x0:p.x+30,y0:p.y-6,col:'#b46bff',life:1250+T*900});if(T===2)fx({k:'pool',x:a.x,y:a.feet,r:B.W*.4,col:'#b46bff',life:2800});const slams=T+1;for(let i=0;i<slams;i++){const t0=180+i*900;if(isBoss){later(t0,()=>tween(B.F,'y',-B.H*(.17+i*.04),620));later(t0+820,()=>tween(B.F,'y',0,110,'in'));}later(t0+930,()=>{if(B.over)return;const z=anchor(skillTarget(t));sfx('skSlam');ring(z.x,z.feet,20,280+i*60,'#b46bff',700);ring(z.x,z.feet,10,160,'#fff',500);crackFx(z.x,z.feet,'#b46bff');quake(14+i*4,500);flash('#d9b8ff',.5);RIG.hitstop(150);spark(z.x,z.feet,'#b46bff',30,10);skillStrike(t,pBase()*(i===slams-1?3.4:1.6),{kind:i===slams-1?'fin':'s',kd:true,col:'#b46bff'});});}later(180+slams*900+120,()=>{if(isBoss&&B.F){B.F.state='idle';B.F.next=Math.max(B.F.next,B.now+900);}B.lock=false;});},
  qsil(T,t){t=skillTarget(t);const n=[3,5,8][T],c='#9fe4ff',ls=[];RIG.act(B.P.cv,'dash',2);sfx('dodge');for(let i=0;i<n;i++)later(i*110,()=>{if(B.over)return;const a=anchor(skillTarget(t)),fromL=i%2===0,x0=fromL?a.x-a.w*.8:a.x+a.w*.8,x1=fromL?a.x+a.w*.8:a.x-a.w*.8,y0=a.y+rr(-a.h*.3,a.h*.25),y1=a.y+rr(-a.h*.3,a.h*.25);ghostSnap(B.P);B.P.x=clamp(x1,B.W*.08,B.W*.95);RIG.act(B.P.cv,'a3',3);sfx('sl3');ls.push(fx({k:'line',x0,y0,x1,y1,col:c,life:n*110+900}));});later(n*110+520,()=>{if(B.over){B.lock=false;return;}impact(T===2?2:1);flash('#e6f8ff',.6,300);sfx('slF');sfx('thunder');quake(14+T*4,400);ls.forEach(l=>{l.boom=B.now;l.life=Math.min(l.life,B.now-l.t0+400);});for(let i=0;i<n;i++)later(i*30,()=>{const a=anchor(skillTarget(t));spark(a.x+rr(-30,30),a.y+rr(-40,30),c,10,8);skillStrike(t,pBase()*.9,{kind:'s',col:c});});if(T===2)for(let i=0;i<4;i++)later(120+i*90,()=>{const a=anchor(skillTarget(t));fx({k:'bolt',x:a.x+rr(-40,40),y:a.feet,col:c,life:300});skillStrike(t,pBase()*.8,{kind:'s',col:c});});later(n*30+200,()=>{tween(B.P,'x',restPosition(t),260);B.lock=false;});});},
  xchg(T,t){t=skillTarget(t);const c='#8a5cff',p=anchor(B.P);RIG.act(B.P.cv,'cast',1.4);fx({k:'pool',x:p.x,y:p.feet,r:120,col:c,life:600});sfx('skSummon');later(260,()=>{B.P.cv.style.opacity=.15;ghostSnap(B.P);});later(520,()=>{if(B.over){B.P.cv.style.opacity='';B.lock=false;return;}const a=anchor(t);B.P.x=clamp(a.x+(B.P.x<=a.x?-1:1)*reachFor(t,B.P),B.W*.08,B.W*.95);B.P.cv.style.opacity='';RIG.act(B.P.cv,'rise',2);ring(B.P.x,B.GY,8,90,c,400,1);});const n=T+1;for(let i=0;i<n;i++)later(650+i*380,()=>{if(B.over)return;const a=anchor(skillTarget(t));fx({k:'pool',x:a.x,y:a.feet,r:a.w*.9,col:c,life:900});fx({k:'spike',x:a.x,y:a.feet+4,h:a.h*(T===2&&i===n-1?1.4:.9),n:7,sp:16,col:c,life:600});sfx('crack');quake(10,300);if(t===B.F)cancelFoe();skillStrike(t,pBase()*1.4,{kind:'s',kd:true,col:c});});later(650+n*380+80,()=>{if(B.over){B.lock=false;return;}const a=anchor(skillTarget(t));fx({k:'crescent',x:a.x,y:a.y,r:a.h*(T===2?1.4:.9),col:c,life:500,ang:-.6});if(T===2){impact(1);flash('#d9b8ff',.5);}sfx('slF');skillStrike(t,pBase()*[2,2.6,3.6][T],{kind:'fin',kd:true,col:c});skillFinish(150);});},
  dom(T,t){t=skillTarget(t);const c='#b26bff',dur=[10,12,15][T]*1000;RIG.act(B.P.cv,'ult',1.2);sfx('thunder');sfx('evoCharge');flash('#2a0a4a',.6,500);quake(10,700);B.dark=.3;fx({k:'domain',col:c,life:dur});B.dom=B.now+dur;B.domK=[1.4,1.5,1.6][T];later(350,()=>big('WILAYAH<small>DAMAGE +'+Math.round((B.domK-1)*100)+'%</small>','#fff',c));if(T===2)for(let tm=1500;tm<dur;tm+=1800)later(tm,()=>{if(B.over||!B.F||B.F.hp<=0)return;const z=anchor(currentTarget());cut(z.x+rr(-20,20),z.y+rr(-30,20),z.h,rr(-1.4,1.4),c,4,380);sfx('skMut');hitAt(currentTarget(),pBase()*.9,{kind:'sh',col:c,noCombo:true});});later(900,()=>{B.dark=0;B.lock=false;});later(dur,()=>{if(B.on)sys('Wilayah Pewaris berakhir.');});},
  dfear(T,t){t=skillTarget(t);const c='#ffcc33';if(t===B.F){cancelFoe();B.F.next=Math.max(B.F.next,B.now+4000);}RIG.act(B.P.cv,'ult',.9);sfx('skFear');B.dark=.75;fx({k:'eyes',col:c,life:1500});chroma(900);if(T===2)later(300,()=>fx({k:'dragon',col:'#b26bff',life:1600}));const w=[3,5,5][T];for(let i=0;i<w;i++)later(700+i*220,()=>{if(B.over)return;const p=anchor(B.P);ring(p.x,p.y,10,B.W*1.1,i%2?c:'#fff',700,1);sfx('eRoar');quake(16,350);if(t===B.F)RIG.act(B.F.cv,'stun');skillStrike(t,pBase()*1.1,{kind:'s',col:c});});if(T)for(let i=0;i<(T===2?8:4);i++)later(1300+i*120,()=>{if(B.over)return;const a=anchor(skillTarget(t));fx({k:'bolt',x:a.x+rr(-60,60),y:a.feet,col:T===2?'#b26bff':c,life:320});sfx('thunder');skillStrike(t,pBase()*.9,{kind:'s',col:c});});const e=700+w*220+(T?600:200);later(e,()=>{if(B.over){B.lock=false;B.dark=0;return;}const a=anchor(skillTarget(t));impact(T===2?3:1);flash('#fff',.8,500);ring(a.x,a.feet,10,B.W,c,900);crackFx(a.x,a.feet,c);quake(24,700);sfx('skSlam');skillStrike(t,pBase()*[4,5.5,8][T],{kind:'fin',kd:true,col:c});if(t===B.F){B.F.stun=B.now+2500;bq('btF').classList.add('stn');}B.dark=0;skillFinish(300);});}
};
Object.assign(SK,combatSkills);
function useSkill(id){
  const s=BSK.find(x=>x.id===id);if(!s||!B.on||B.over||B.lock)return;if((ST.pevo||0)<s.ev){sys(`${s.n} terkunci. Butuh evolusi ${PEVO[s.ev].n}.`);sfx('denied');return;}if((B.cds[id]||0)>B.now){sfx('denied');return;}const mp=skMP(s);if(ST.mp<mp){sys('MP tidak cukup.');sfx('denied');return;}
  ST.mp-=mp;B.cds[id]=B.now+skCD(s);B.skId=id;B.skLog=(B.skLog||[]).filter(o=>B.now-o.t<9000&&o.id!==id);B.skLog.push({id,t:B.now});const target=currentTarget(),T=skTier(id);
  const PJ=B.lastSkill&&B.now-(B.lastSkillT||0)<7000&&{'mut+rush':['Silang Badai',1.5,'#7fd3ff'],'fear+ruler':['Dominasi',1.3,'#b26bff'],'qsil+xchg':['Kilat Kelam',1.1,'#9aff6a'],'dfear+dom':['Teror Wilayah',1.4,'#ff4a1f']}[[B.lastSkill,id].sort().join('+')];if(PJ)later(120,()=>{if(B.over)return;sfx('gong');flash(PJ[2],.18,280);big(PJ[0].toUpperCase()+'<small>KOMBO SKILL</small>',PJ[2],'#fff');hitAt(target,pBase()*PJ[1],{kind:'fin',col:PJ[2]});B.ult=Math.min(100,B.ult+6);});
  B.lastSkill=id;B.lastSkillT=B.now;if((B.combo3||0)>0&&B.now-B.combo3<900){B.combo3=0;ST.mp=Math.min(maxMp(),ST.mp+10);B.ult=Math.min(100,B.ult+5);const p=anchor(B.P);num('WEAVE',p.x,p.y-p.h*.6,'m');}
  if(B.skLog.length>=3){B.skLog=[];later(600,()=>{if(B.over)return;sfx('gong');flash('#ffcc33',.3,400);big('RESONANSI<small>TIGA JURUS BERSAMBUNG</small>','#fff3c4','#ffcc33');hitAt(target,pBase()*2.2,{kind:'fin',col:'#ffcc33'});ST.mp=Math.min(maxMp(),ST.mp+20);B.ult=Math.min(100,B.ult+10);});}
  B.chain=B.now-(B.finT||-9e9)<700;if(B.chain){big('SKILL CHAIN<small>DAMAGE +30%</small>','#fff','#ffcc33');sfx('combo',30);flash('#ffcc33',.25,300);B.finT=-9e9;}sfx('skCast');const nm=skName(id);cutin(nm,T===2?'[ SKILL • MAX ]':T?'[ SKILL • TIER II ]':'[ SKILL ]',{sm:T<2,gold:T===2,ms:T===2?1100:undefined});if(T===2){chroma(400);RIG.hitstop(120);}B.lock=true;B.step=0;((SK&&SK[id])||combatSkills[id])(T,target);
}

/* Ultimate: all hits use the captured target; shielded bosses require objects first. */
function ultimateTargets(preferred){
  const objs=objList();if(B.bossShielded&&objs.length)return objs.slice();if(preferred&&validTarget(preferred))return [validTarget(preferred)];return [currentTarget()].filter(Boolean);
}
function doUlt(){
  if(!B.on||B.over||B.lock||B.ult<100)return;B.ult=0;B.lock=true;B.ultOn=true;cancelFoe();B.F.next=B.now+5200;B.step=0;const preferred=currentTarget(),pv=ST.pevo||0,nSh=Object.values(ST.shadows).reduce((a,b)=>a+b,0),army=pv>=2&&nSh>0,gold=pv>=4,col=gold?'#ffcc33':'#b46bff',name=gold?'Kerajaan Kelam':army?'Pasukan Kelam: BANGKIT':'Tebasan Sang Pemburu';const p=anchor(B.P);duck(.25,.2);sfx('ultStart');RIG.act(B.P.cv,'ult');B.dark=.78;zoom(1.14,700,p.x,p.y);cutin(name,'[ ULTIMATE ]',{gold,ms:1300});flash('#000',.6,700);
  later(1350,()=>{zoom(1,300);if(B.over)return;if(army){const list=[];const n=8+pv*5+Math.min(10,nSh);for(let i=0;i<n;i++)list.push({x0:-rr(20,320),y:rr(-12,26),h:B.PH*rr(.45,.85),d:rr(0,.45)});fx({k:'army',list,life:1350});}else B.P.cv.style.opacity=.15;for(let i=0;i<12;i++)later(i*95,()=>{if(B.over)return;const ts=ultimateTargets(preferred),t=ts[i%ts.length];if(!t)return;const a=anchor(t);cut(a.x+rr(-40,40),a.y+rr(-50,40),a.h*rr(.9,1.4),rr(-1.5,1.5),army?'#8a5cff':B.bc,4,360);if(i%2)sfx('ultWave');else sfx('skMut');hitAt(t,pBase()*.9,{kind:'s',col:'#8a5cff'});});});
  later(2700,()=>{B.P.cv.style.opacity=1;if(B.over){B.lock=false;B.ultOn=false;B.dark=0;return;}RIG.act(B.P.cv,'a4',1.4);later(260,()=>{if(B.over){B.lock=false;B.ultOn=false;B.dark=0;return;}const ts=ultimateTargets(preferred);for(const t of ts){const a=anchor(t);fx({k:'crescent',x:a.x,y:a.y,r:Math.max(a.w*1.4,B.W*.35),ang:-.55,col,life:750});ring(a.x,a.feet,20,Math.max(a.w*2,B.W*.45),col,900);crackFx(a.x,a.feet,col);hitAt(t,pBase()*(10+pv*3),{kind:'u',kd:true,col});}flash('#fff',1,380);sfx('ultHit');RIG.hitstop(260,.02);quake(22,700);speed(col,600);B.dark=0;zoom(1.16,90,p.x,p.y);later(420,()=>zoom(1,450));B.lock=false;B.ultOn=false;duck(1,1.2);B.retT=B.now+400;});});
}

/* Enemy pending attacks carry a real target/area and can miss after a dodge. */
function foeHits(p){
  const P=anchor(B.P),F=anchor(B.F);if(p.track){const range=reachFor(B.P,B.F)*1.25+22;return Math.abs(P.x-F.x)<=range;}
  const tx=p.tx==null?P.x:p.tx,ty=p.ty==null?(p.ground?P.feet:P.y):p.ty,py=p.ground?P.feet:P.y,r=p.radius||55;return Math.hypot(P.x-tx,(py-ty)*.7)<=r+P.w*.25;
}
function resolve(p){if(!p||B.over||!B.F||B.F.hp<=0)return;if(B.now<B.inv){if(B.now-B.dodgeT<300)(window.perfectDodge||perfectDodge)();else{const a=anchor(B.P);num('MISS',a.x,a.y-a.h*.3,'m');}if(B.pend===p)B.pend=null;return;}if(!foeHits(p)){const a=anchor(B.P);num('MISS',a.x,a.y-a.h*.3,'m');if(B.pend===p)B.pend=null;return;}if(B.pend===p)B.pend=null;pHurt(p.dmg,p);}
function pend(t,dmg,o){const p=Object.assign({t:B.now+t,dmg,move:B._foeMove||null,tx:B.P.x,ty:pcy(),track:false},o||{});B.pend=p;const g=B.gen;later(t,()=>{if(g!==B.gen)return;resolve(p);});return p;}
function foeEnd(ms,g){later(ms,()=>{if(g!==B.gen||!B.on)return;const F=B.F;F.state='idle';F.heavy=false;const rest=foeRest();F.home=rest;tween(F,'x',rest,320);F.next=B.now+rr(880,1480)/fs();});}
function foeAtk(){const F=B.F;if(!F||B.lock||B.over||!B.started||F.hp<=0)return;const fd=B.fd;if(F.hp<F.max*.5&&!F.enr){F.enr=true;bq('btF').classList.add('enr');bq('bfSt').textContent='MENGAMUK';return foeMove('roar',B.gen,true);}foeMove(pick(fd.moves||[['melee',1]]),B.gen);}
function cFoeMove(mv,g,en){
  const F=B.F,fd=B.fd;if(!F||!fd||g!==B.gen)return;B._foeMove=mv;F.state='tele';const s=fs();
  const laterG=(ms,fn)=>later(ms,()=>{if(g===B.gen)fn();});
  const pendFor=(delay,dmg,o)=>pend(delay,dmg,Object.assign({move:mv},o||{}));
  const end=ms=>foeEnd(ms,g);
  if(mv==='melee'||mv==='multi'){
    const heavy=mv==='melee'&&Math.random()<.35;F.heavy=heavy;warn(heavy);const hits=mv==='multi'?3:1;let t=heavy?220:320/s;
    for(let i=0;i<hits;i++){
      const imp=(heavy?260:220)/s,at=t+imp;
      laterG(t,()=>{if(g!==B.gen)return;F.state=heavy?'tele':'atk';RIG.act(F.cv,heavy?'heavy':'eatk',(heavy?.9:1.1)*s);const side=F.x<=B.P.x?-1:1,tx=B.P.x+side*reachFor(B.P,B.F)*.88;tween(F,'x',tx,130,'lin');});
      laterG(at,()=>{if(g!==B.gen)return;const a=anchor(B.P);slashArc(a.x,a.y,a.h*.3,i%2?2.3:-2.3,i%2?-.5:.6,fd.col,12);});
      pendFor(at,eDmg(heavy?1.8:hits>1?.6:1),{heavy,hitS:fd.hitS,fx:'claw',track:true});t+=imp+(i<hits-1?140/s:0);
    }
    end(t+380);return;
  }
  warn(false);
  if(mv==='proj'){
    RIG.act(F.cv,'eatk',.8*s);B.__proj=1;const rel=420/s;
    laterG(rel,()=>{if(g!==B.gen)return;F.state='atk';sfx(fd.projS||'eSpit');const a=anchor(B.P),f=anchor(F),tx=a.x,ty=a.y;fx({k:'proj',foe:1,x0:f.x-F.w*.18,y0:f.y-F.h*.15,x1:tx,y1:ty,r:16,arc:30,col:fd.pcol||fd.col,life:440});pendFor(440,eDmg(1.1),{hitS:fd.projHit||fd.hitS,col:fd.pcol,proj:true,tx,ty,radius:46});});
    end(rel+700);return;
  }
  if(mv==='bolt'||mv==='spikes'){
    RIG.act(F.cv,'roar',1.3*s);B.__proj=1;const n=mv==='bolt'?2:1;
    for(let i=0;i<n;i++){
      const t=i*1150/s,hit=pendFor(t+900/s,eDmg(1.3),{hitS:null,heavy:mv==='spikes',area:true,ground:true,radius:mv==='bolt'?58:78,tx:B.P.x,ty:B.GY});
      laterG(t,()=>{if(g!==B.gen)return;hit.tx=anchor(B.P).x;hit.ty=B.GY;fx({k:'tele',foe:1,x:hit.tx,y:B.GY,r:B.P.w*.42,col:mv==='bolt'?'#ff4a1f':'#bfeaff',life:900/s});});
      laterG(t+900/s,()=>{if(g!==B.gen)return;if(mv==='bolt'){fx({k:'bolt',foe:1,x:hit.tx,y:B.GY,col:'#ff5a2a',life:320});flash('#ff3b1f',.3,200);sfx(fd.boltS||'eBolt');}else{fx({k:'spike',foe:1,x:hit.tx,y:B.GY+4,n:7,sp:16,h:B.PH*.55,life:900});sfx(fd.spikeS||'eIce');}quake(7);});
    }
    end((n-1)*1150/s+1200);return;
  }
  if(mv==='wave'){
    F.heavy=true;RIG.act(F.cv,'heavy',s);const imp=1.2*.72/s*1000,hit=pendFor(imp+460,eDmg(1.5),{heavy:true,hitS:null,area:true,ground:true,radius:88,tx:B.P.x,ty:B.GY});
    laterG(imp,()=>{if(g!==B.gen)return;hit.tx=anchor(B.P).x;hit.ty=B.GY;sfx(fd.waveS||'eSlam');quake(10,350);const f=anchor(F);ring(f.x,f.feet,10,f.w*.6,fd.col,500);crackFx(f.x-20,f.feet,fd.col);fx({k:'wave',foe:1,x0:f.x-F.w*.2,x1:hit.tx,y:B.GY,col:fd.col,life:460});});
    end(imp+700);return;
  }
  if(mv==='roar'){
    RIG.act(F.cv,'roar',1);const f=anchor(F),hit=pendFor(420,eDmg(.45),{hitS:null,area:true,ground:true,radius:B.W*.7,tx:f.x,ty:f.feet});
    laterG(260,()=>{if(g!==B.gen)return;sfx(fd.roarS||'eRoar');ring(f.x,f.y-f.h*.2,10,B.W,fd.col,900,1);quake(9,600);flash('#ff1e3c',.18,400);if(en){big('MENGAMUK','#ff4d6a','#ff0022');sys(B.g.boss+' mengamuk. Serangannya makin cepat dan kuat.',2400);}});end(1100);return;
  }
  if(mv==='blitz'){
    let t=420/s;for(let i=0;i<5;i++){const at=t+150;laterG(t,()=>{if(g!==B.gen)return;F.state='atk';RIG.act(F.cv,'eatk',1.9*s);const side=F.x<=B.P.x?-1:1,tx=B.P.x+side*reachFor(B.P,B.F)*.86;tween(F,'x',tx,90,'lin');});laterG(at,()=>{if(g!==B.gen)return;const a=anchor(B.P);slashArc(a.x,a.y,a.h*.3,i%2?2.3:-2.3,i%2?-.5:.6,fd.col,12);});pendFor(at,eDmg(.42),{hitS:fd.hitS,fx:'claw',track:true});t+=300/s;}end(t+300);return;
  }
  if(mv==='vanish'){
    F.state='tele';sfx('vanish');F.cv.style.transition='opacity .22s';F.cv.style.opacity=0;spark(anchor(F).x,anchor(F).y,fd.col,18,6);const ap=650/s,hit=pendFor(ap+680,eDmg(1.7),{heavy:true,hitS:fd.hitS,area:true,radius:72,tx:B.P.x,ty:pcy()});
    laterG(ap,()=>{if(g!==B.gen)return;const side=F.x<=B.P.x?-1:1;F.x=B.P.x+side*reachFor(B.P,B.F)*.82;F.cv.style.opacity=1;sfx('vanish');warn(true);hit.tx=anchor(B.P).x;hit.ty=anchor(B.P).y;fx({k:'tele',foe:1,x:hit.tx,y:B.GY,r:B.P.w*.45,col:'#ff2a4a',life:700});RIG.act(F.cv,'heavy',1.3*s);F.heavy=true;});end(ap+1000);return;
  }
  if(mv==='breath'){
    F.state='tele';F.heavy=true;RIG.act(F.cv,'roar',s);warn(true);B.__proj=1;const st=1100/s,hit=pendFor(st+260,eDmg(2.1),{heavy:true,hitS:null,area:true,radius:100,tx:B.P.x,ty:pcy()});
    laterG(st,()=>{if(g!==B.gen)return;const a=anchor(B.P);hit.tx=a.x;hit.ty=a.y;sfx('breath');flash('#ff5a1f',.25,500);quake(9,800);const f=anchor(F);fx({k:'tele',foe:1,x:a.x,y:B.GY,r:B.P.w*.85,col:'#ff4a1f',life:1100/s});for(let i=0;i<16;i++)later(i*50,()=>{if(g!==B.gen)return;fx({k:'proj',foe:1,x0:f.x-F.w*.25,y0:f.y-F.h*.2,x1:hit.tx+rr(-30,30),y1:hit.ty+rr(-40,40),r:rr(14,24),arc:rr(-20,20),col:i%3?fd.pcol||fd.col:'#ffe14d',life:300});});});end(st+1100);return;
  }
  if(mv==='meteor'){
    F.state='tele';RIG.act(F.cv,'roar',1.2*s);B.__proj=1;
    for(let i=0;i<3;i++){const t=i*1000/s,hit=pendFor(t+850/s,eDmg(1.15),{hitS:null,area:true,ground:true,radius:76,tx:B.P.x,ty:B.GY});laterG(t,()=>{if(g!==B.gen)return;hit.tx=anchor(B.P).x;hit.ty=B.GY;fx({k:'tele',foe:1,x:hit.tx,y:B.GY,r:B.P.w*.45,col:fd.col,life:850/s});sfx('meteor');});laterG(t+600/s,()=>{if(g!==B.gen)return;fx({k:'proj',foe:1,x0:hit.tx+rr(-90,90),y0:-60,x1:hit.tx,y1:B.GY-10,r:26,col:fd.pcol||fd.col,life:250});});laterG(t+850/s,()=>{if(g!==B.gen)return;ring(hit.tx,B.GY,10,130,fd.col,500);crackFx(hit.tx,B.GY,fd.col);quake(10,300);flash('#ff7a2a',.2,200);sfx(fd.hitS||'eFire');});}
    end(3*1000/s+200);return;
  }
  if(mv==='devour'){
    F.state='tele';RIG.act(F.cv,'roar',1);sfx(fd.roarS||'eRoar');const h=Math.round(F.max*.05),f=anchor(F),hit=pendFor(450,eDmg(.3),{hitS:null,area:true,ground:true,radius:B.W*.55,tx:f.x,ty:f.feet});
    laterG(400,()=>{if(g!==B.gen)return;F.hp=Math.min(F.max,F.hp+h);num('+'+fmt(h),f.x,f.y-f.h*.4,'m');spark(f.x,f.y,'#46f0a0',26,7);ring(f.x,f.y,10,f.w*.6,'#46f0a0',600,1);sys(B.g.boss+' memangsa mana di sekitar. HP pulih.',1800);});end(1100);return;
  }
  if(mv==='summonx'){
    F.state='tele';RIG.act(F.cv,'roar',1);warn(false);sys('Pasukan '+B.g.boss+' muncul dari api.',1600);B.__proj=1;
    for(let i=0;i<3;i++){const t=500+i*480,hit=pendFor(t,eDmg(.55),{hitS:fd.hitS,proj:true,radius:46,tx:B.P.x,ty:pcy()});laterG(t-300,()=>{if(g!==B.gen)return;const a=anchor(B.P);hit.tx=a.x;hit.ty=a.y;fx({k:'proj',foe:1,x0:B.W+40,y0:B.GY-rr(30,120),x1:a.x,y1:a.y,r:18,arc:rr(-60,60),col:fd.col,life:320});sfx('vanish');});}end(500+3*480+200);return;
  }
  /* Unknown moves still produce a readable, dodgeable melee instead of a free hit. */
  const hit=pendFor(520,eDmg(1),{hitS:fd.hitS,track:true});laterG(260,()=>{if(g!==B.gen)return;RIG.act(F.cv,'eatk',1.2*s);});end(900);
}


/* Restore objects saved by the wave guard inside the original spawnWave scope. */
function restorePendingWaveObjects(i){
  if(!B.on||!B.plan||i!==B.plan.length-1||!B._pendingObjs||!NOCTIS.battleExt)return;
  const pending=B._pendingObjs;B._pendingObjs=null;
  const bmax=B.F?B.F.max:1000;B.bossShielded=true;
  pending.list.forEach(function(spec){
    const hp=Math.max(80,Math.round(bmax*spec.pct));spec.hp=hp;spec.max=hp;
    NOCTIS.battleExt.addObj(spec);
  });
  const ids=(B.objs||[]).map(o=>o.id);
  B.targetObj=ids.includes(pending.firstTarget)?pending.firstTarget:(ids[0]||null);
  if(!ids.length)B.bossShielded=false;
  try{if(typeof syncTargetBtn==='function')syncTargetBtn();if(pending.msg&&typeof sys==='function')sys(pending.msg,2600);}catch(e){}
}

/* Bonus damage must follow the same target as the hit that triggered it. */
const legacyBonusDmg=bonusDmg;
function bonusTarget(o){
 const alive=t=>t===B.F?(!!(B.F&&B.F.hp>0)):!!(t&&t.hp>0&&objList().includes(t));
 if(o&&o.toBoss)return alive(B.F)?B.F:null;
 if(o&&o.target==='boss')return alive(B.F)?B.F:null;
 if(o&&o.targetEntity)return alive(o.targetEntity)?o.targetEntity:null;
 if(o&&o.target!=null){const t=resolveTarget(o.target);return alive(t)?t:null;}
 /* A dead captured target must not silently retarget the boss. */
 let t=B._hitTarget?B._hitTarget:currentTarget();
 /* Implicit bonus damage cannot bypass an active object shield. Explicit boss
    contexts above remain intact for boss mechanics and direct boss abilities. */
 if(B.bossShielded&&t===B.F){const next=liveShieldTarget();if(next)return next;}
 return alive(t)?t:null;
}
window.bonusDmg=function(x,label,o){
 if(!window.B||!B.on||B.over||!B.F||B.F.hp<=0)return 0;
 const t=bonusTarget(o);if(!t)return 0;
 const amount=Math.max(1,Math.round(Number(x)||0));if(!amount)return 0;
 if(t===B.F)return typeof legacyBonusDmg==='function'?legacyBonusDmg(x,label):0;
 const before=t.hp;
 try{if(window.NOCTIS.battleExt&&NOCTIS.battleExt.damageObj)NOCTIS.battleExt.damageObj(t.id,amount);else{t.hp=Math.max(0,t.hp-amount);if(!t.hp)B.objs=B.objs.filter(v=>v!==t);}}catch(e){NOCTIS.logError('combat:bonusObject',e);}
 const dealt=Math.max(0,before-t.hp);if(!dealt)return 0;
 B.dealt=(B.dealt||0)+dealt;
 try{plog(label||'Bonus','+'+fmt(dealt)+' dmg');const a=anchor(t);num(fmt(dealt),a.x,a.y-a.h*.35,'s');if(label)num(label,a.x,a.y-a.h*.55,'m');}catch(e){NOCTIS.logError('combat:bonusFx',e);}
 return dealt;
};

/* Install on the existing global bindings, preserving the old loop and save systems. */
window.doAtk=doAtk;window.strike=strike;window.parryHit=parryHit;window.dashSlash=dashSlash;window.perfectDodge=perfectDodge;
window.useSkill=useSkill;window.doUlt=doUlt;window.resolve=resolve;window.pend=pend;window.foeEnd=foeEnd;window.foeAtk=foeAtk;
originalHit=hit;hit=combatHit;comboBurst=combatComboBurst;foeMove=cFoeMove;
fcy=function(){return anchor(B.F).y;};pcy=function(){return anchor(B.P).y;};reach=function(t){return reachFor(t||currentTarget(),B.P);};fs=function(){return B.F&&B.F.enr?1.45:1;};
const oldCancelFoe=cancelFoe;cancelFoe=function(){const r=oldCancelFoe();try{FX.forEach(o=>{if(o.foe)o.life=0;});}catch(e){}return r;};
const oldAutoAI=autoAI;autoAI=function(){const manual=B._manualTarget&&(B.targetObj===null||!!objById(B.targetObj));if(!manual)return oldAutoAI();const shield=B.bossShielded;B.bossShielded=false;const r=oldAutoAI();if(objList().length)B.bossShielded=shield;else B.bossShielded=false;return r;};
const oldToggleTarget=NOCTIS.battleExt&&NOCTIS.battleExt.toggleTarget;if(oldToggleTarget)NOCTIS.battleExt.toggleTarget=function(){B._manualTarget=true;const r=oldToggleTarget();return r;};
const oldEnterGate=enterGate;enterGate=function(g){const r=oldEnterGate(g);if(B.on&&B.F){B._manualTarget=false;B.F.home=defaultFoeHome();B.F.x=B.F.home;B.F.next=B.now+900;}return r;};
const oldBattleLoop=btLoop;btLoop=function(ts){if(B.on&&B.started&&!B.over&&B.P&&B.F)faceTarget(currentTarget());return oldBattleLoop(ts);};
C.version='2.2';C.bonusDmg=window.bonusDmg;C.restorePendingWaveObjects=restorePendingWaveObjects;C.anchor=anchor;C.currentTarget=currentTarget;C.reach=reachFor;C.hit=combatHit;C.targets=objList;C.foeHits=foeHits;C.restForFoe=foeRest;
})();
;
