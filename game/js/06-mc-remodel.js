
/* === id="mcRemodelPatch" === */
(function(){
  "use strict";
  const PI = Math.PI, TAU = PI * 2;
  const SEVEN_FLAMES = ["#b8c4d8","#4cc3ff","#9d5bff","#ff3b6b","#ffd24a","#2ee6a6","#f5f8ff"];
  const WEP_FX = [
    { hit:"#d5dde6", slash:"#b8d0e8", bolt:"#dff0ff", bolt2:"#7fb4e8", smoke:"#141a24", smokeLit:"#89a9c8", aura:"#8aa8c8", pm:1.18 },
    { hit:"#ff9e42", slash:"#ff7828", bolt:"#ffbe55", bolt2:"#ff4824", smoke:"#220b05", smokeLit:"#ff7c36", aura:"#ff6824", pm:0.86 },
    { hit:"#5cd6ff", slash:"#38b6ff", bolt:"#7ef0ff", bolt2:"#4080ff", smoke:"#061626", smokeLit:"#38c8ff", aura:"#2ea8ff", pm:1.28 },
    { hit:"#ff4264", slash:"#ff284c", bolt:"#ff6a85", bolt2:"#b424ff", smoke:"#20050e", smokeLit:"#ff385c", aura:"#ff284c", pm:0.78 },
    { hit:"#ffd24a", slash:"#c882ff", bolt:"#ffe680", bolt2:"#a855f7", smoke:"#130620", smokeLit:"#b86cff", aura:"#a855f7", pm:1.04 }
  ];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const r2a = (h, a) => {
    const al = clamp(Number.isFinite(a) ? a : 1, 0, 1);
    if (!h || typeof h !== "string" || h[0] !== "#") return "rgba(180,107,255," + al + ")";
    const x = h.length === 4 ? h[1]+h[1]+h[2]+h[2]+h[3]+h[3] : h.slice(1, 7);
    const n = parseInt(x, 16);
    if (Number.isNaN(n)) return "rgba(180,107,255," + al + ")";
    return "rgba(" + ((n>>16)&255) + "," + ((n>>8)&255) + "," + (n&255) + "," + al + ")";
  };
  const getWevo = () => {
    try {
      const id = ST && ST.eq && ST.eq.weapon;
      return clamp((id && ST.wevo && ST.wevo[id]) || 0, 0, 4);
    } catch { return 0; }
  };
  const getWfx = () => WEP_FX[getWevo()];
  const getPevo = () => {
    try { return clamp((ST && ST.pevo) || 0, 0, 4); } catch { return 0; }
  };

  window.__NOCTIS_SPD__ = 1.0;

  /* ---------- 7-Orb Combat & Center Summon Portal State ---------- */
  const ORB = window.__NOCTIS_ORB__ = {
    slots: Array.from({ length: 7 }, () => ({ state: "orbit", popT: 1 })),
    cursor: 0,
    shots: [],
    world: Array.from({ length: 7 }, () => ({ x: 0, y: 0, ok: false })),
    center: { x: 0, y: 0, ok: false },
    summon: { active: false, phase: "idle", t: 0, spawned: 0, open: 0, flash: 0 },
    reset() {
      for (let i = 0; i < 7; i++) { this.slots[i].state = "orbit"; this.slots[i].popT = 1; }
      this.cursor = 0;
      this.shots.length = 0;
      this.summon = { active: false, phase: "idle", t: 0, spawned: 0, open: 0, flash: 0 };
    }
  };

  /* ---------- Crisp Recursive Lightning Helper ---------- */
  function drawBolt(c, x0, y0, x1, y1, col, lw, jit, segs, alpha, seed) {
    let s = (seed || 1) * 9301 + 49297;
    const rn = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const pts = [[x0, y0]];
    for (let i = 1; i < segs; i++) {
      const u = i / segs;
      const off = (rn() - 0.5) * 2 * jit * Math.sin(u * PI);
      pts.push([x0 + dx * u + nx * off, y0 + dy * u + ny * off]);
    }
    pts.push([x1, y1]);
    c.save();
    c.globalCompositeOperation = "lighter";
    c.lineCap = "round"; c.lineJoin = "round";
    c.strokeStyle = r2a(col, alpha * 0.65);
    c.lineWidth = Math.max(0.9, lw * 2.6);
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.stroke();
    c.strokeStyle = "rgba(255,255,255," + clamp(alpha * 0.92, 0, 1) + ")";
    c.lineWidth = Math.max(0.5, lw * 0.85);
    c.stroke();
    c.restore();
  }

  const EVO_ORBS = [1, 2, 3, 5, 7];
  // Progressive clarity of back magic circle: almost invisible at E0, razor-sharp at E4!
  const EVO_CIRCLE_VIS = [0.06, 0.20, 0.44, 0.72, 1.0];
  const orbMax = (pv) => EVO_ORBS[clamp(pv == null ? getPevo() : pv, 0, 4)];
  const orbCol = (i) => SEVEN_FLAMES[((i || 0) % 7 + 7) % 7];

  /* ---------- Evolution 3D Direction-Matched Ring + Orbiting Sphere Balls + Center Summon Portal ---------- */
  function drawSevenFlameWheel(c, t, k, A, m, D) {
    const pv = (D && D.evo != null) ? clamp(D.evo, 0, 4) : getPevo();
    const count = orbMax(pv);
    const isFront = !!(m && m.o && m.o.front);
    const isBattleMC = !!(typeof B !== "undefined" && B.on && B.P && m && m.cv === B.P.cv);
    const dx = (A.dx || 0) * k * 0.45;
    const sx = isFront ? 1.0 : 0.44;
    const cx = isFront ? dx : dx - 30 * k;
    const cy = isFront ? -112 * k : -108 * k;
    const R = Math.max(12, 48 * k);
    const orbR = R * 1.44;
    const rot = t * 1.65;
    const rotRev = -t * 2.45;
    const orbitSpd = 2.85;
    const seg = TAU / Math.max(1, count);
    const pulse = 0.88 + Math.sin(t * 5.2) * 0.12;
    const sum = isBattleMC ? ORB.summon : { active: false, open: 0, flash: 0, phase: "idle" };
    const pOpen = clamp(sum.open || 0, 0, 1);
    const cVis = clamp(pOpen > 0.05 ? Math.max(EVO_CIRCLE_VIS[pv], 0.55 + pOpen * 0.45) : EVO_CIRCLE_VIS[pv], 0.05, 1.0);

    // Sync exact world center + 7 ball screen coordinates during live battle
    if (isBattleMC) {
      const fl = (m.o && m.o.flip) ? -1 : 1;
      const dpr = Math.min(window.GFX ? GFX.dpr : 2, devicePixelRatio || 1);
      const cs = (m.sc || dpr) / dpr;
      const ox = (D.ox || 0);
      ORB.center.x = B.P.x + (cx - ox) * cs * fl;
      ORB.center.y = B.GY + (B.P.y || 0) + cy * cs;
      ORB.center.ok = true;
    }

    // Glowing spine tether in side view anchoring the wheel to MC's upper back (fades with evolution)
    if (!isFront && cVis > 0.14) {
      c.save();
      c.globalAlpha = cVis;
      c.globalCompositeOperation = "lighter";
      const anchorX = dx - 8 * k, anchorY = -104 * k;
      const tg = c.createLinearGradient(anchorX, anchorY, cx, cy);
      tg.addColorStop(0, "rgba(255,212,84,0)");
      tg.addColorStop(0.5, "rgba(255,212,84,0.34)");
      tg.addColorStop(1, "rgba(255,212,84,0.70)");
      c.strokeStyle = tg;
      c.lineWidth = Math.max(1, 2.0 * k);
      c.beginPath(); c.moveTo(anchorX, anchorY); c.lineTo(cx, cy); c.stroke();
      c.restore();
    }

    const balls = [];
    for (let i = 0; i < count; i++) {
      const oa = t * orbitSpd + i * seg;
      const targetX = Math.cos(oa) * orbR * sx;
      const targetY = Math.sin(oa) * orbR;
      const depth = isFront ? 0.15 : Math.cos(oa);
      const slot = isBattleMC ? ORB.slots[i] : { state: "orbit", popT: 1 };
      let bx = targetX, by = targetY, bScale = 1 + depth * 0.22;
      if (slot.state === "spawn") {
        const u = clamp(slot.popT || 0, 0, 1);
        const ease = 1 - Math.pow(1 - u, 3);
        const swirl = (1 - ease) * PI * 0.85;
        const dist = Math.hypot(targetX, targetY) * ease;
        const ba = Math.atan2(targetY, targetX) + swirl;
        bx = Math.cos(ba) * dist * (isFront ? 1 : (0.7 + 0.3 * ease));
        by = Math.sin(ba) * dist;
        bScale *= (0.35 + 0.65 * ease + Math.sin(u * PI) * 0.35);
      }
      if (isBattleMC) {
        const fl = (m.o && m.o.flip) ? -1 : 1;
        const dpr = Math.min(window.GFX ? GFX.dpr : 2, devicePixelRatio || 1);
        const cs = (m.sc || dpr) / dpr;
        const ox = (D.ox || 0);
        ORB.world[i].x = B.P.x + (cx + bx - ox) * cs * fl;
        ORB.world[i].y = B.GY + (B.P.y || 0) + (cy + by) * cs;
        ORB.world[i].ok = true;
      }
      balls.push({ i, oa, bx, by, targetX, targetY, depth, bScale, state: slot.state, popT: slot.popT || 0, col: orbCol(i) });
    }
    const backBalls = isFront ? [] : balls.filter(b => b.depth < 0).sort((a, b) => a.depth - b.depth);
    const frontBalls = isFront ? balls : balls.filter(b => b.depth >= 0).sort((a, b) => a.depth - b.depth);

    const drawBall = (b) => {
      const br = Math.max(3.2, 8.2 * k * b.bScale);
      if (b.state === "empty") {
        c.save();
        c.translate(cx + b.targetX, cy + b.targetY);
        const er = Math.max(2.5, 6.0 * k * (1 + b.depth * 0.16));
        c.globalCompositeOperation = "lighter";
        c.strokeStyle = r2a(b.col, 0.28 + pOpen * 0.38);
        c.lineWidth = Math.max(0.7, 1.2 * k);
        c.setLineDash([Math.max(1.5, 2.5 * k), Math.max(1.5, 2.5 * k)]);
        c.beginPath(); c.arc(0, 0, er, 0, TAU); c.stroke();
        c.setLineDash([]);
        c.restore();
        return;
      }
      const alphaDim = isFront ? 1 : clamp(0.70 + (b.depth + 1) * 0.18, 0.62, 1);
      if (b.state === "spawn" && b.popT < 0.85) {
        c.save();
        c.globalCompositeOperation = "lighter";
        c.strokeStyle = r2a(b.col, (1 - b.popT) * 0.85);
        c.lineWidth = Math.max(0.9, 2.0 * k);
        c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + b.bx, cy + b.by); c.stroke();
        c.restore();
      }
      if (b.state === "orbit" && Math.sin(t * 11.5 + b.i * 2.1) > 0.44 && cVis >= 0.35) {
        drawBolt(c, cx + b.bx, cy + b.by, cx + Math.cos(b.oa) * R * sx, cy + Math.sin(b.oa) * R, b.col, 0.72 * k, 3.8 * k, 3, 0.45 * alphaDim * cVis, Math.floor(t * 15) + b.i * 19);
      }
      c.save();
      c.translate(cx + b.bx, cy + b.by);
      c.globalAlpha = alphaDim;
      c.globalCompositeOperation = "lighter";
      const auraR = Math.max(5, br * 2.15);
      const ag = c.createRadialGradient(0, 0, Math.max(0.5, br * 0.25), 0, 0, auraR);
      ag.addColorStop(0, r2a(b.col, 0.8)); ag.addColorStop(0.5, r2a(b.col, 0.3)); ag.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = ag; c.beginPath(); c.arc(0, 0, auraR, 0, TAU); c.fill();
      c.globalCompositeOperation = "source-over";
      const sg = c.createRadialGradient(-br * 0.3, -br * 0.32, Math.max(0.4, br * 0.12), 0, 0, br);
      sg.addColorStop(0, "#fff"); sg.addColorStop(0.28, b.col); sg.addColorStop(0.84, "#090312"); sg.addColorStop(1, "#020108");
      c.fillStyle = sg; c.beginPath(); c.arc(0, 0, br, 0, TAU); c.fill();
      c.globalCompositeOperation = "lighter";
      const swA = t * 6.5 + b.i * 1.1;
      c.strokeStyle = r2a(b.col, 0.92); c.lineWidth = Math.max(0.7, 1.45 * k * b.bScale);
      c.beginPath(); c.arc(0, 0, br * 0.68, swA, swA + PI * 1.15); c.stroke();
      c.strokeStyle = r2a(b.col, 0.95); c.lineWidth = Math.max(0.6, 1.2 * k * b.bScale);
      c.beginPath(); c.arc(0, 0, br * 0.96, 0, TAU); c.stroke();
      c.fillStyle = "rgba(255,255,255,0.92)";
      c.beginPath(); c.arc(-br * 0.32, -br * 0.34, Math.max(0.8, br * 0.24), 0, TAU); c.fill();
      c.restore();
    };

    for (const b of backBalls) drawBall(b);

    // Foreshortened 3D Sacred Ring + Center Summon Portal scaled clearly by Evolution!
    c.save();
    c.translate(cx, cy);
    c.scale(sx, 1);
    c.globalAlpha = cVis;

    if (pv >= 2 || pOpen > 0.08) {
      c.strokeStyle = "#07030e"; c.lineWidth = Math.max(2.5, (5.5 + cVis * 4.0) * k);
      c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
    }
    c.strokeStyle = pOpen > 0.1 ? "rgba(255,226,120,0.95)" : r2a("#dab04e", 0.32 + cVis * 0.56);
    c.lineWidth = Math.max(0.8, (1.1 + cVis * 0.6 + pOpen * 1.0) * k);
    c.beginPath(); c.arc(0, 0, R + 4.5 * k, 0, TAU); c.stroke();
    if (pv >= 1 || pOpen > 0.08) {
      c.beginPath(); c.arc(0, 0, Math.max(2, R - 4.5 * k), 0, TAU); c.stroke();
    }

    c.globalCompositeOperation = "lighter";
    // Sacred heptagram wakes up clearly from E2 -> E4
    if (pv >= 2 || pOpen > 0.12) {
      c.save(); c.rotate(rot);
      c.strokeStyle = pOpen > 0.1 ? "rgba(255,232,140,0.88)" : r2a("#ffd866", 0.16 + cVis * 0.42);
      c.lineWidth = Math.max(0.6, (0.85 + cVis * 0.45) * k);
      c.beginPath();
      for (let i = 0; i <= 7; i++) {
        const a = (i * 3 % 7) * seg;
        const x = Math.cos(a) * R * 0.88, y = Math.sin(a) * R * 0.88;
        if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke(); c.restore();
    }

    // Inner rotating dashed rune ring (E1+ faint, E3-E4 sharp)
    if (pv >= 1 || pOpen > 0.05) {
      c.save(); c.rotate(rotRev);
      const inR = Math.max(5, R * (0.48 + pOpen * 0.24));
      c.strokeStyle = pOpen > 0.1 ? "rgba(255,236,160,0.92)" : r2a("#ffd052", 0.22 + cVis * 0.48);
      c.lineWidth = Math.max(0.7, (1.0 + cVis * 0.55 + pOpen * 0.8) * k);
      c.setLineDash([Math.max(2, 4 * k), Math.max(2, 3.8 * k)]);
      c.beginPath(); c.arc(0, 0, inR, 0, TAU); c.stroke();
      c.setLineDash([]);
      // E3+ rune glyphs around the ring
      if (pv >= 3 || pOpen > 0.25) {
        const ticks = pv >= 4 ? 14 : 7;
        for (let rI = 0; rI < ticks; rI++) {
          const ra = (rI / ticks) * TAU;
          c.fillStyle = r2a(rI % 2 ? "#ffd866" : "#d8a8ff", 0.55 + cVis * 0.4);
          c.beginPath();
          c.arc(Math.cos(ra) * (R * 0.72), Math.sin(ra) * (R * 0.72), Math.max(1, 1.8 * k), 0, TAU);
          c.fill();
        }
      }
      c.restore();
    }

    // 7-Flame colored wheel segments (only glowing segments up to evo clarity)
    for (let i = 0; i < 7; i++) {
      const fc = SEVEN_FLAMES[i];
      const a0 = rot + i * seg + 0.11, a1 = rot + (i + 1) * seg - 0.11, na = rot + i * seg;
      const activeSeg = i < count && !(isBattleMC && ORB.slots[i].state === "empty");
      c.strokeStyle = r2a(fc, (activeSeg ? 0.78 : 0.16) * pulse * cVis + pOpen * 0.35);
      c.lineWidth = Math.max(1.0, (activeSeg ? 2.6 + cVis * 1.4 : 1.3) * k);
      c.beginPath(); c.arc(0, 0, R, a0, a1); c.stroke();
      if (pv >= 2 || pOpen > 0.12) {
        c.strokeStyle = r2a(fc, (activeSeg ? 0.30 : 0.10) * cVis); c.lineWidth = Math.max(0.5, 1.0 * k);
        c.beginPath(); c.moveTo(Math.cos(na) * R * 0.28, Math.sin(na) * R * 0.28); c.lineTo(Math.cos(na) * R * 0.90, Math.sin(na) * R * 0.90); c.stroke();
      }
    }

    // Center Summon Portal (soft/faint when low evo, blazing abyssal vortex at E4 or during summon!)
    const portR = Math.max(5, R * (0.18 + cVis * 0.12 + pOpen * 0.56));
    if (pv >= 1 || pOpen > 0.04) {
      c.globalCompositeOperation = "source-over";
      c.fillStyle = r2a("#04010c", 0.35 + cVis * 0.65); c.beginPath(); c.arc(0, 0, portR, 0, TAU); c.fill();
      c.globalCompositeOperation = "lighter";
      const pG = c.createRadialGradient(0, 0, Math.max(0.5, portR * 0.1), 0, 0, portR * 1.18);
      pG.addColorStop(0, pOpen > 0.05 ? "rgba(255,250,220,0.95)" : r2a("#ffe8a5", 0.25 + cVis * 0.42));
      pG.addColorStop(0.45, pOpen > 0.05 ? "rgba(176,92,255,0.90)" : r2a("#9d5bff", 0.14 + cVis * 0.30));
      pG.addColorStop(0.85, r2a("#ffcc33", 0.12 + cVis * 0.28)); pG.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = pG; c.beginPath(); c.arc(0, 0, portR * 1.18, 0, TAU); c.fill();
      const vSpd = pOpen > 0.05 ? 9.5 : 4.2;
      const vCnt = pv >= 4 || pOpen > 0.08 ? 3 : pv >= 2 ? 2 : 1;
      for (let v = 0; v < vCnt; v++) {
        const va = (v % 2 ? -1 : 1) * t * vSpd + v * (TAU / vCnt), vr = portR * (0.38 + v * 0.22);
        c.strokeStyle = v === 1 ? r2a("#ffffff", 0.35 + cVis * 0.5) : r2a(v === 0 ? "#ffd24a" : "#b26bff", 0.35 + cVis * 0.38 + pOpen * 0.35);
        c.lineWidth = Math.max(0.7, (0.9 + cVis * 0.4 + pOpen * 1.1) * k);
        c.beginPath(); c.arc(0, 0, vr, va, va + PI * 1.08); c.stroke();
      }
      c.strokeStyle = pOpen > 0.05 ? "rgba(255,236,155,0.96)" : r2a("#ffd456", 0.35 + cVis * 0.55);
      c.lineWidth = Math.max(0.9, (1.1 + cVis * 0.6 + pOpen * 1.4) * k);
      c.beginPath(); c.arc(0, 0, portR, 0, TAU); c.stroke();
    }
    if ((sum.flash || 0) > 0.02) {
      c.globalAlpha = 1;
      c.strokeStyle = "rgba(255,244,195," + (sum.flash * 0.9) + ")";
      c.lineWidth = Math.max(1, 4.5 * k * sum.flash);
      c.beginPath(); c.arc(0, 0, R * (0.45 + (1 - sum.flash) * 1.45), 0, TAU); c.stroke();
    }
    c.restore();

    for (const b of frontBalls) drawBall(b);
  }

  /* ---------- Weapon-Tinted Aura Smoke & Crackling Lightning Around MC ---------- */
  function drawMcAuraBack(c, t, m, A, D, W, pv) {
    const k = D.k || 1, pow = 0.45 + pv * 0.16;
    const baseH = 166 * k;
    const cx = (A.dx || 0) * k * 0.45;
    c.save();
    // Dark weapon-tinted billowing smoke plumes
    c.globalCompositeOperation = "source-over";
    for (let i = 0; i < 6 + pv; i++) {
      const ph = (t * (0.42 + (i % 3) * 0.08) + i * 0.19) % 1;
      const px = cx + (i % 2 ? 1 : -1) * (8 + (i % 3) * 7) * k + Math.sin(ph * PI * 1.4 + i * 2.1) * 18 * k;
      const py = -8 * k - ph * baseH * (0.76 + (i % 2) * 0.22);
      const pr = Math.max(4, (14 + ph * 22) * k * (0.7 + pow * 0.25));
      const g = c.createRadialGradient(px, py, 1, px, py, pr);
      g.addColorStop(0, r2a(W.smoke, Math.sin(ph * PI) * 0.42));
      g.addColorStop(0.6, r2a(W.smokeLit, Math.sin(ph * PI) * 0.22));
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill();
    }
    // Crackling weapon-colored body lightning arcs
    const arcCnt = pv >= 3 ? 3 : pv >= 1 ? 2 : 1;
    for (let i = 0; i < arcCnt; i++) {
      if (Math.sin(t * (9 + i * 3.1) + i * 2.4) > 0.35) {
        const y0 = -20 * k - (i * 42) * k;
        drawBolt(c, cx + Math.sin(t * 7 + i) * 20 * k, y0, cx + Math.cos(t * 6 + i * 2) * 24 * k, y0 - 44 * k, i % 2 ? W.bolt2 : W.bolt, 0.9 * k, 8 * k, 5, 0.65, Math.floor(t * 14) + i * 31);
      }
    }
    c.restore();
  }

  /* ---------- Avatar Customization Plus: 12 Hairs, 12 3-5 Color Gradients, 11 Eyes, 14 Accessories, 8 Redesigned Wings ---------- */
  const RP = (typeof RIG !== "undefined" && RIG._priv) ? RIG._priv : null;
  const _L = (a, b, u) => a + (b - a) * u;
  const _mixC = (a, b, u) => {
    try {
      if (RP && RP.mixC) return RP.mixC(a, b, u);
      const p = h => [1,3,5].map(i => parseInt(h.slice(i, i + 2), 16));
      const A = p(a), B = p(b);
      return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join("");
    } catch { return a; }
  };
  const _rgba = (h, a) => (RP && RP.rgba) ? RP.rgba(h, a) : r2a(h, a);
  const _poly = (c, pts) => { if (RP && RP.poly) return RP.poly(c, pts); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  const _fr = (c, f, s, lw, a) => { if (RP && RP.fr) return RP.fr(c, f, s, lw, a); c.fillStyle = f; c.fill(); if (s) { c.strokeStyle = s; c.lineWidth = lw || 1; c.stroke(); } };
  const _limb = (c, a, b, r1, r2) => { if (RP && RP.limb) return RP.limb(c, a, b, r1, r2); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); };
  const _glow = (c, x, y, r, col, a) => { if (RP && RP.glow) return RP.glow(c, x, y, r, col, a); };
  const _hornP = (c, x0, y0, cx, cy, tx, ty, w, fill, rim) => { if (RP && RP.hornP) return RP.hornP(c, x0, y0, cx, cy, tx, ty, w, fill, rim); };
  const _eye = (c, x, y, rx, ry, col, tilt, t, a) => { if (RP && RP.eye) return RP.eye(c, x, y, rx, ry, col, tilt, t, a); };
  const _feye = (c, x, y, col, s, t, g, ev) => { if (RP && RP.feye) return RP.feye(c, x, y, col, s, t, g, ev); };
  const _chain = (m, id, n, len, root, g, wind) => (RP && RP.chain) ? RP.chain(m, id, n, len, root, g, wind) : Array.from({ length: n }, (_, i) => ({ x: root[0] - i * len, y: root[1] + i * 2 }));
  const L = _L, mixC = _mixC, rgba = _rgba, poly = _poly, fr = _fr, limb = _limb, glow = _glow, hornP = _hornP, eye = _eye, feye = _feye, chain = _chain;
  const WINGS_REF = RP ? RP.WINGS : null;
  const HEADS_REF = RP ? RP.HEADS : null;

  const HAIRS_PLUS = [
    "Runcing Do-Yun", "Kuncir Tinggi", "Pendek Rapi", "Liar Panjang",
    "Berombak Tengah", "Gondrong Ksatria", "Mullet Rebel", "Bob Asimetris",
    "Spiky Api", "Kepang Samping", "Mahkota Singa", "Emo Bayangan"
  ];
  const HAIR_PRESETS = [
    { id: "noctis",  n: "Malam Void",      stops: ["#090c1c", "#24356e", "#6f4dff", "#c4a8ff"] },
    { id: "sunset",  n: "Senja Api",       stops: ["#280612", "#8f1d2c", "#ff5e2b", "#ffbe3d", "#fff1a8"] },
    { id: "astral",  n: "Samudra Astral",  stops: ["#04122e", "#0e3b7a", "#1e96fc", "#59f0ff", "#e8fcff"] },
    { id: "galaxy",  n: "Galaksi Ungu",    stops: ["#0a031d", "#32136b", "#8a3ffc", "#e056fd", "#66e3ff"] },
    { id: "sakura",  n: "Sakura Neon",     stops: ["#2b0d26", "#7a235e", "#ff4da6", "#ff9bd2", "#fff0f8"] },
    { id: "emerald", n: "Petir Zamrud",    stops: ["#031c18", "#0b5c4b", "#10b981", "#5ef2b6", "#d8ff66"] },
    { id: "silver",  n: "Perak Es",        stops: ["#1e293b", "#475569", "#94a3b8", "#e2e8f0", "#ffffff"] },
    { id: "monarch", n: "Raja Emas",       stops: ["#140c06", "#4a300b", "#b87914", "#ffd24a", "#fff6c2"] },
    { id: "crimson", n: "Kaisar Karmin",   stops: ["#180206", "#640816", "#c81d25", "#ff3b5c", "#ffc2ce"] },
    { id: "phoenix", n: "Bara Phoenix",    stops: ["#240500", "#8a1c06", "#dc2626", "#f97316", "#fde047"] },
    { id: "aurora",  n: "Aurora Borealis", stops: ["#09142b", "#1d4ed8", "#10b981", "#67e8f9", "#c084fc"] },
    { id: "prism",   n: "Tujuh Pelangi",   stops: ["#ff3b6b", "#ff9e2c", "#ffe14d", "#2ee6a6", "#4cc3ff"] }
  ];
  const EYE_PRESETS = [
    { id: "auto",    n: "Auto (Evo)",     l: "#3fb6ff", r: "#5dffd8" },
    { id: "monarch", n: "Biru Monarch",   l: "#3fb6ff", r: "#7ef0ff" },
    { id: "gold",    n: "Emas Kaisar",    l: "#ffd24a", r: "#fff2a6" },
    { id: "blood",   n: "Merah Darah",    l: "#ff2e55", r: "#ff7a92" },
    { id: "void",    n: "Ungu Void",      l: "#a855f7", r: "#e879f9" },
    { id: "emerald", n: "Zamrud",         l: "#10b981", r: "#6ee7b7" },
    { id: "ice",     n: "Perak Es",       l: "#cbd5e1", r: "#ffffff" },
    { id: "ember",   n: "Bara Api",       l: "#f97316", r: "#fde047" },
    { id: "het_bg",  n: "Biru & Emas",    l: "#38bdf8", r: "#ffd24a" },
    { id: "het_rv",  n: "Merah & Ungu",   l: "#ff2e55", r: "#c084fc" },
    { id: "astral",  n: "Pelangi Astral", l: "#2ee6a6", r: "#e056fd" }
  ];
  const ACC_PRESETS = [
    { id: "none",        n: "Kosong" },
    { id: "ear_cross",   n: "Anting Salib" },
    { id: "ear_ring",    n: "Anting Emas" },
    { id: "scar",        n: "Luka Mata" },
    { id: "eyepatch",    n: "Penutup Mata" },
    { id: "glasses",     n: "Kacamata Rim" },
    { id: "kitsune",     n: "Topeng Kitsune" },
    { id: "skull_mask",  n: "Topeng Kelam" },
    { id: "crown_thorn", n: "Mahkota Duri" },
    { id: "halo",        n: "Halo Retak" },
    { id: "horn_imp",    n: "Tanduk Iblis" },
    { id: "horn_dragon", n: "Tanduk Naga" },
    { id: "headband",    n: "Ikat Shinobi" },
    { id: "necklace",    n: "Kalung Kristal" }
  ];
  const WING_PRESETS = [
    { id: "auto",       n: "Auto (E4)" },
    { id: "none",       n: "Tanpa Sayap" },
    { id: "gagak",      n: "Gagak Kelam" },
    { id: "fallen",     n: "Malaikat Jatuh" },
    { id: "dragon",     n: "Naga Astral" },
    { id: "blade",      n: "Pedang Energi" },
    { id: "phoenix",    n: "Api Phoenix" },
    { id: "monarch_bf", n: "Kupu Void" },
    { id: "seraph",     n: "Seraphim Enam" }
  ];

  const getHairStops = (hcVal) => {
    const p = HAIR_PRESETS.find(x => x.id === hcVal);
    if (p) return p.stops;
    const h = (typeof hcVal === "string" && /^#[0-9a-f]{6}$/i.test(hcVal)) ? hcVal : "#090c1c";
    return [h, mixC(h, "#4d67c8", 0.35), mixC(h, "#c4a8ff", 0.45)];
  };
  const makeHairGrad = (c, x0, y0, x1, y1, stops) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    const n = stops.length;
    for (let i = 0; i < n; i++) g.addColorStop(n === 1 ? 0 : i / (n - 1), stops[i]);
    return g;
  };
  const getEyeCols = (evVal, fallback) => {
    const p = EYE_PRESETS.find(x => x.id === evVal);
    if (p && p.id !== "auto") return { l: p.l, r: p.r };
    if (typeof evVal === "string" && /^#[0-9a-f]{6}$/i.test(evVal)) return { l: evVal, r: evVal };
    const fb = fallback || "#3fb6ff";
    return { l: fb, r: fb };
  };
  const resolveWingId = (wVal, pv) => {
    if (wVal && wVal !== "auto") return wVal === "none" ? null : wVal;
    return pv >= 4 ? "gagak" : null;
  };

  /* ---------- Semi-Transparent Susanoo-Style Holographic Chakra Wings (Front & Side!) ---------- */
  function drawSusanooPinion(c, len, w, cCore, cMid, cEdge, pulse, k, t) {
    c.beginPath();
    c.moveTo(0, -w * 0.16);
    c.quadraticCurveTo(len * 0.34, -w * 1.16, len * 0.88, -w * 0.24);
    c.lineTo(len, 0);
    c.quadraticCurveTo(len * 0.54, w * 0.66, 0, w * 0.22);
    c.closePath();

    // Ultra-clean translucent hologram fill (background & Seven-Flame circle stay vivid right through the wing!)
    const g = c.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, r2a(cCore, 0.08 * pulse));
    g.addColorStop(0.38, r2a(cMid, 0.19 * pulse));
    g.addColorStop(0.80, r2a(cEdge, 0.30 * pulse));
    g.addColorStop(1, r2a("#ffffff", 0.38 * pulse));
    c.fillStyle = g;
    c.fill();

    // Crisp luminous chakra rim outline
    c.strokeStyle = r2a(cEdge, 0.72 * pulse);
    c.lineWidth = Math.max(0.65, 1.2 * k);
    c.stroke();

    // Glowing skeletal energy spine down the pinion center
    c.strokeStyle = r2a("#ffffff", 0.52 * pulse);
    c.lineWidth = Math.max(0.45, 0.8 * k);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(len * 0.46, -w * 0.24, len * 0.96, 0);
    c.stroke();

    // Subtle drifting holographic scanline bands inside the translucent blade
    const shift = t ? ((t * 0.28) % 0.28) : 0;
    c.strokeStyle = r2a(cEdge, 0.24 * pulse);
    c.lineWidth = Math.max(0.35, 0.55 * k);
    for (let s = 0; s < 3; s++) {
      const f = 0.16 + s * 0.24 + shift * 0.45;
      if (f >= 0.9) continue;
      c.beginPath();
      c.moveTo(len * f, -w * 0.50 * (1 - f * 0.42));
      c.lineTo(len * (f + 0.09), w * 0.24 * (1 - f * 0.42));
      c.stroke();
    }
  }

  function drawCustomWingHalf(c, type, side, rootX, rootY, t, k, rim, isSide) {
    const s = side; // -1 left, +1 right
    const fl = Math.sin(t * (type === "monarch_bf" ? 3.2 : 1.75) + (side < 0 ? 0 : 0.25)) * 0.13;
    const pulse = 0.86 + Math.sin(t * 4.4 + side * 0.7) * 0.14;
    c.save();
    c.translate(rootX, rootY);
    if (isSide) {
      c.scale(s < 0 ? 0.76 : 1, s < 0 ? 0.76 : 1);
      c.rotate((s < 0 ? -0.15 : -0.02) - fl * (s < 0 ? 0.72 : 1));
    } else {
      c.scale(s, 1);
      c.rotate(-fl * 0.62);
    }
    const dir = isSide ? -1 : 1;

    // Shared Susanoo spectral blending
    c.globalCompositeOperation = "lighter";

    if (type === "gagak") {
      // Iconic Sasuke Susanoo Hologram Wings — translucent violet/indigo chakra armored ribs + rim harmony
      const cCore = "#2e1065";
      const cMid  = mixC("#7c3aed", rim || "#a855f7", 0.35);
      const cEdge = mixC("#d8b4fe", rim || "#c084fc", 0.40);

      // Soft outer spectral aura haze
      const aura = c.createRadialGradient(dir * 42 * k, -28 * k, 4, dir * 50 * k, -28 * k, 96 * k);
      aura.addColorStop(0, r2a(cMid, 0.22 * pulse));
      aura.addColorStop(0.6, r2a(cCore, 0.09 * pulse));
      aura.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = aura;
      c.beginPath(); c.arc(dir * 50 * k, -28 * k, 96 * k, 0, TAU); c.fill();

      // Primary curved Susanoo chakra pinions (long razor silhouettes)
      const outerCnt = 6;
      for (let i = 0; i < outerCnt; i++) {
        const a = -1.04 + i * 0.27;
        const len = (104 - i * 8 + Math.sin(t * 3.1 + i) * 3.5) * k;
        const w = (14.5 - i * 0.9) * k;
        c.save(); c.rotate(isSide ? PI - a : a);
        drawSusanooPinion(c, len, w, cCore, cMid, cEdge, pulse, k, t);
        c.restore();
      }
      // Secondary inner armor feather tier
      for (let i = 0; i < 4; i++) {
        const a = -0.82 + i * 0.26;
        const len = (62 - i * 5) * k;
        const w = (10 - i * 0.6) * k;
        c.save(); c.rotate(isSide ? PI - a : a);
        drawSusanooPinion(c, len, w, cCore, cMid, "#ffffff", pulse * 0.88, k, t);
        c.restore();
      }
      // Curved skeletal Susanoo main bone crest (shoulder -> high arch -> razor tip) with glowing energy joints
      c.strokeStyle = r2a(cEdge, 0.86 * pulse);
      c.lineWidth = Math.max(1.15, 2.6 * k);
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(dir * 26 * k, -42 * k, dir * 74 * k, -76 * k);
      c.stroke();
      c.strokeStyle = r2a("#ffffff", 0.78 * pulse);
      c.lineWidth = Math.max(0.55, 1.0 * k);
      c.stroke();
      for (const [jx, jy, jr] of [[dir * 20 * k, -26 * k, 2.2], [dir * 46 * k, -52 * k, 1.9], [dir * 72 * k, -74 * k, 1.5]]) {
        c.fillStyle = r2a("#ffffff", 0.85 * pulse);
        c.beginPath(); c.arc(jx, jy, jr * k, 0, TAU); c.fill();
      }
      glow(c, dir * 32 * k, -32 * k, 20 * k, cEdge, 0.30 * pulse);
    } else if (type === "fallen") {
      // Dual Spectral Angel: one translucent violet Susanoo wing, one translucent radiant ivory-gold wing!
      const isDark = side > 0;
      const cCore = isDark ? "#2e1065" : "#92400e";
      const cMid  = isDark ? mixC("#9333ea", rim || "#a855f7", 0.25) : "#fbbf24";
      const cEdge = isDark ? mixC("#e9d5ff", rim || "#c084fc", 0.25) : "#fef3c7";
      for (let tier = 0; tier < 2; tier++) {
        const cnt = tier === 0 ? 6 : 4;
        const baseL = tier === 0 ? 102 : 62;
        for (let i = 0; i < cnt; i++) {
          const a = (tier === 0 ? -1.02 : -0.80) + i * 0.27;
          const len = (baseL - i * 7) * k;
          const w = (tier === 0 ? 13.5 : 9.5) * k;
          c.save(); c.rotate(isSide ? PI - a : a);
          drawSusanooPinion(c, len, w, cCore, cMid, cEdge, pulse, k, t);
          c.restore();
        }
      }
      c.strokeStyle = r2a(cEdge, 0.8 * pulse);
      c.lineWidth = Math.max(1.05, 2.3 * k);
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(dir * 28 * k, -40 * k, dir * 74 * k, -70 * k); c.stroke();
      glow(c, dir * 56 * k, -40 * k, 32 * k, cEdge, 0.26 * pulse);
    } else if (type === "dragon") {
      // Astral Azure Dragon Susanoo — translucent holographic membrane + luminous skeletal ribs & claw crest!
      const elb = [dir * 38 * k, -58 * k];
      const tips = [[dir * 82 * k, -92 * k], [dir * 112 * k, -40 * k], [dir * 98 * k, 8 * k], [dir * 66 * k, 34 * k], [dir * 26 * k, 28 * k]];
      c.beginPath(); c.moveTo(0, 0); c.lineTo(elb[0], elb[1]); c.lineTo(tips[0][0], tips[0][1]);
      for (let i = 1; i < tips.length; i++) {
        const a = tips[i - 1], b = tips[i];
        c.quadraticCurveTo((a[0] + b[0]) * 0.5 - dir * 12 * k, (a[1] + b[1]) * 0.5 - 6 * k, b[0], b[1]);
      }
      c.quadraticCurveTo(dir * 10 * k, 18 * k, 0, 10 * k); c.closePath();
      const mg = c.createLinearGradient(0, -14 * k, tips[1][0], tips[3][1]);
      mg.addColorStop(0, r2a("#0c1445", 0.08 * pulse));
      mg.addColorStop(0.5, r2a("#2563eb", 0.20 * pulse));
      mg.addColorStop(1, r2a("#38bdf8", 0.28 * pulse));
      c.fillStyle = mg; c.fill();
      c.strokeStyle = r2a("#7ef0ff", 0.80 * pulse); c.lineWidth = Math.max(0.85, 1.45 * k); c.stroke();

      // Skeletal Susanoo bone frame & inner chakra rib filaments
      c.strokeStyle = r2a("#e0f2fe", 0.88 * pulse); c.lineWidth = Math.max(1.15, 2.6 * k);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(elb[0], elb[1]); c.lineTo(tips[0][0], tips[0][1]); c.stroke();
      c.strokeStyle = r2a("#7ef0ff", 0.68 * pulse); c.lineWidth = Math.max(0.65, 1.35 * k);
      for (let i = 1; i < tips.length - 1; i++) {
        c.beginPath(); c.moveTo(elb[0], elb[1]); c.lineTo(tips[i][0], tips[i][1]); c.stroke();
      }
      // Subtle translucent energy cross-veins
      c.strokeStyle = r2a("#bae6fd", 0.24 * pulse); c.lineWidth = Math.max(0.45, 0.75 * k);
      for (let v = 0.35; v <= 0.7; v += 0.35) {
        c.beginPath();
        c.moveTo(elb[0] + (tips[0][0] - elb[0]) * v, elb[1] + (tips[0][1] - elb[1]) * v);
        for (let i = 1; i < tips.length - 1; i++) {
          c.lineTo(elb[0] + (tips[i][0] - elb[0]) * v, elb[1] + (tips[i][1] - elb[1]) * v);
        }
        c.stroke();
      }
      glow(c, elb[0], elb[1], 18 * k, "#7ef0ff", 0.48 * pulse);
    } else if (type === "blade") {
      // Hologram geometric crystalline energy sword-pinions (semi-transparent + laser core!)
      const blades = [
        { a: -0.98, len: 92, w: 8.0, off: 14, col: "#ffd24a" },
        { a: -0.62, len: 78, w: 6.8, off: 18, col: "#5cd6ff" },
        { a: -0.26, len: 68, w: 6.2, off: 16, col: "#c084fc" },
        { a:  0.12, len: 56, w: 5.6, off: 14, col: "#ffd24a" },
        { a:  0.46, len: 44, w: 5.0, off: 12, col: "#5cd6ff" }
      ];
      for (let i = 0; i < blades.length; i++) {
        const b = blades[i], bob = Math.sin(t * 4.2 + i * 0.9) * 3.5 * k;
        c.save(); c.rotate(isSide ? PI - b.a : b.a); c.translate(b.off * k + bob * 0.5, 0);
        const bg = c.createLinearGradient(0, 0, b.len * k, 0);
        bg.addColorStop(0, r2a("#ffffff", 0.44 * pulse));
        bg.addColorStop(0.45, r2a(b.col, 0.26 * pulse));
        bg.addColorStop(1, r2a(b.col, 0.10 * pulse));
        c.beginPath();
        c.moveTo(0, 0); c.lineTo(b.len * 0.22 * k, -b.w * k); c.lineTo(b.len * k, 0); c.lineTo(b.len * 0.22 * k, b.w * k); c.closePath();
        c.fillStyle = bg; c.fill();
        c.strokeStyle = r2a("#ffffff", 0.72 * pulse); c.lineWidth = Math.max(0.6, 1.0 * k); c.stroke();
        c.strokeStyle = r2a(b.col, 0.58 * pulse); c.lineWidth = Math.max(0.5, 0.9 * k);
        c.beginPath(); c.moveTo(4 * k, 0); c.lineTo(b.len * 0.92 * k, 0); c.stroke();
        c.restore();
      }
      glow(c, dir * 48 * k, -26 * k, 32 * k, "#5cd6ff", 0.20 * pulse);
    } else if (type === "phoenix") {
      // Spectral translucent solar-chakra phoenix flames
      for (let i = 0; i < 6; i++) {
        const a = -1.04 + i * 0.27;
        const len = (100 - i * 8 + Math.sin(t * 6.5 + i) * 7) * k;
        const w = (14.5 - i * 1.1) * k;
        c.save(); c.rotate(isSide ? PI - a : a);
        drawSusanooPinion(c, len, w, "#7c2d12", "#f97316", "#fde047", pulse, k, t);
        c.restore();
      }
      c.strokeStyle = r2a("#fef08a", 0.76 * pulse); c.lineWidth = Math.max(1.0, 2.2 * k);
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(dir * 26 * k, -40 * k, dir * 70 * k, -66 * k); c.stroke();
      glow(c, dir * 52 * k, -38 * k, 40 * k, "#f97316", 0.26 * pulse);
    } else if (type === "monarch_bf") {
      // Delicate semi-transparent stained-glass hologram Void Butterfly wings
      const up = [[0, 0], [dir * 28 * k, -68 * k], [dir * 90 * k, -80 * k], [dir * 98 * k, -26 * k], [dir * 52 * k, 2 * k]];
      const lw = [[0, 6 * k], [dir * 68 * k, 4 * k], [dir * 74 * k, 50 * k], [dir * 32 * k, 60 * k], [dir * 8 * k, 24 * k]];
      const drawLobe = (pts, cA, cB) => {
        c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) {
          const prev = pts[i - 1], cur = pts[i];
          c.quadraticCurveTo((prev[0] + cur[0]) * 0.5, (prev[1] + cur[1]) * 0.5 - 6 * k, cur[0], cur[1]);
        }
        c.closePath();
        const g = c.createLinearGradient(0, -60 * k, dir * 92 * k, 40 * k);
        g.addColorStop(0, r2a("#2e1065", 0.10 * pulse));
        g.addColorStop(0.5, r2a(cA, 0.20 * pulse));
        g.addColorStop(1, r2a(cB, 0.30 * pulse));
        c.fillStyle = g; c.fill();
        c.strokeStyle = r2a("#e8f8ff", 0.72 * pulse); c.lineWidth = Math.max(0.85, 1.25 * k); c.stroke();
        // Inner stained-glass hologram veins
        c.strokeStyle = r2a(cB, 0.32 * pulse); c.lineWidth = Math.max(0.5, 0.75 * k);
        for (let i = 1; i < pts.length - 1; i++) {
          c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); c.lineTo(pts[i][0], pts[i][1]); c.stroke();
        }
      };
      drawLobe(up, "#a855f7", "#38bdf8");
      drawLobe(lw, "#ec4899", "#2ee6a6");
      c.fillStyle = r2a("#ffffff", 0.85 * pulse);
      for (const [px, py, pr] of [[dir * 62 * k, -52 * k, 2.4], [dir * 74 * k, -34 * k, 1.8], [dir * 46 * k, 32 * k, 2.2]]) {
        c.beginPath(); c.arc(px, py, pr * k, 0, TAU); c.fill();
      }
      glow(c, dir * 56 * k, -28 * k, 38 * k, "#c084fc", 0.22 * pulse);
    } else if (type === "seraph") {
      // 3 pairs of luminous semi-transparent white-gold/cyan Seraphim hologram pinions (6 wings total!)
      const sets = [
        { ang: -0.94, len: 96, y: -12 },
        { ang: -0.32, len: 78, y: 2 },
        { ang:  0.22, len: 62, y: 16 }
      ];
      sets.forEach((st, idx) => {
        c.save(); c.translate(dir * 6 * k, st.y * k); c.rotate((isSide ? PI - st.ang : st.ang) + Math.sin(t * 2.1 + idx) * 0.08);
        for (let f = 0; f < 5; f++) {
          const fa = (f - 2) * 0.12, flen = (st.len - f * 7) * k, fw = (10 - f * 0.7) * k;
          c.save(); c.rotate(fa);
          drawSusanooPinion(c, flen, fw, "#fef3c7", idx === 1 ? "#7dd3fc" : "#fde047", "#ffffff", pulse * 0.90, k, t);
          c.restore();
        }
        c.restore();
      });
      glow(c, dir * 56 * k, -20 * k, 40 * k, "#ffd24a", 0.24 * pulse);
    }
    c.restore();
  }

  // Register custom wings onto WINGS table for side-view characters & battles
  if (WINGS_REF) {
    const mkSideWing = (type) => function(c, t, m, J, cf) {
      const { sB, k } = J, P = cf.pal;
      const rx = sB[0] - 4 * k, ry = sB[1] - 4 * k;
      drawCustomWingHalf(c, type, -1, rx, ry, t, k, P.rim, true);
      drawCustomWingHalf(c, type,  1, rx + 2 * k, ry + 2 * k, t, k, P.rim, true);
    };
    ["gagak", "fallen", "dragon", "blade", "phoenix", "monarch_bf", "seraph"].forEach(w => { WINGS_REF[w] = mkSideWing(w); });
    WINGS_REF.shadow = mkSideWing("gagak"); // Upgrade old ugly shadow wings everywhere!
  }

  /* ---------- Custom Accessories (Front & Side) ---------- */
  function drawExtraAccFront(c, t, hy, sh, avAcc, rim) {
    if (!avAcc || avAcc === "none") return;
    c.save();
    if (avAcc === "ear_cross") {
      for (const s of [-1, 1]) {
        const px = s * 11.8, py = hy + 6 + Math.sin(t * 3 + s) * 0.5;
        c.strokeStyle = "#e2e8f0"; c.lineWidth = 1.25;
        c.beginPath(); c.moveTo(px, py - 2); c.lineTo(px, py + 7); c.moveTo(px - 2.4, py + 2); c.lineTo(px + 2.4, py + 2); c.stroke();
        glow(c, px, py + 2, 5, "#e2e8f0", 0.5);
      }
    } else if (avAcc === "ear_ring") {
      for (const s of [-1, 1]) {
        c.strokeStyle = "#ffd24a"; c.lineWidth = 1.4;
        c.beginPath(); c.arc(s * 11.8, hy + 4.5, 2.8, 0, TAU); c.stroke();
        glow(c, s * 11.8, hy + 4.5, 5, "#ffd24a", 0.45);
      }
    } else if (avAcc === "scar") {
      c.strokeStyle = "#b91c1c"; c.lineWidth = 1.3; c.lineCap = "round";
      c.beginPath(); c.moveTo(2.8, hy - 6.5); c.lineTo(7.4, hy + 5.2); c.stroke();
      c.strokeStyle = "rgba(255,180,180,0.45)"; c.lineWidth = 0.6; c.stroke();
    } else if (avAcc === "eyepatch") {
      c.strokeStyle = "#111"; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(-10, hy - 5.5); c.lineTo(10, hy + 2.5); c.stroke();
      c.fillStyle = "#090b12"; c.strokeStyle = rim; c.lineWidth = 0.8;
      c.beginPath(); c.ellipse(-4.6, hy - 1.6, 3.8, 3.0, -0.1, 0, TAU); c.fill(); c.stroke();
    } else if (avAcc === "glasses") {
      c.strokeStyle = "#ffd24a"; c.lineWidth = 0.9;
      c.fillStyle = "rgba(120,210,255,0.18)";
      for (const s of [-1, 1]) {
        c.beginPath(); c.roundRect(s === -1 ? -8.6 : 1.0, hy - 4.0, 7.6, 4.6, 1.4); c.fill(); c.stroke();
      }
      c.beginPath(); c.moveTo(-1.0, hy - 2.0); c.lineTo(1.0, hy - 2.0); c.stroke();
    } else if (avAcc === "kitsune") {
      // Sleek half kitsune mask worn angled on right temple/cheek
      c.save(); c.translate(6.5, hy - 12); c.rotate(0.28);
      c.beginPath(); c.moveTo(-6, -4); c.lineTo(-4.5, -10); c.lineTo(-1, -5); c.lineTo(2, -5); c.lineTo(5, -10.5); c.lineTo(6.5, -3); c.lineTo(4, 5); c.lineTo(0, 7.5); c.lineTo(-5, 4); c.closePath();
      fr(c, "#f8fafc", "#ff2e55", 0.9, 0.96);
      c.strokeStyle = "#ff2e55"; c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(-3.2, -1); c.lineTo(-1, -0.2); c.moveTo(1.5, -0.2); c.lineTo(3.6, -1); c.stroke();
      c.restore();
    } else if (avAcc === "skull_mask") {
      c.beginPath(); c.moveTo(-9.5, hy + 1.5); c.lineTo(9.5, hy + 1.5); c.lineTo(8, hy + 10); c.quadraticCurveTo(0, hy + 16, -8, hy + 10); c.closePath();
      fr(c, "#0e1018", "#94a3b8", 1.0, 0.96);
      c.fillStyle = "#e2e8f0";
      for (let i = -2; i <= 2; i++) c.fillRect(i * 2.6 - 0.8, hy + 5.5, 1.6, 5.2);
    } else if (avAcc === "crown_thorn") {
      c.beginPath();
      c.moveTo(-11.5, hy - 14);
      for (let i = 0; i <= 6; i++) c.lineTo(-11.5 + i * 23 / 6, hy - (i % 2 ? 20 : 28) - (i === 3 ? 4 : 0));
      c.lineTo(11.5, hy - 14); c.closePath();
      const cg = c.createLinearGradient(0, hy - 32, 0, hy - 14);
      cg.addColorStop(0, "#fff8d6"); cg.addColorStop(0.5, "#ffd24a"); cg.addColorStop(1, "#452305");
      fr(c, cg, "#ffe896", 0.9, 0.95);
      glow(c, 0, hy - 26, 12, "#ffd24a", 0.55);
    } else if (avAcc === "halo") {
      c.save(); c.translate(0, hy - 29 + Math.sin(t * 2.2) * 1.6);
      c.globalCompositeOperation = "lighter";
      c.strokeStyle = "#ffe896"; c.lineWidth = 2.0;
      c.beginPath(); c.ellipse(0, 0, 15, 4.2, -0.06, 0.35, TAU - 0.25); c.stroke();
      c.strokeStyle = "#b89bff"; c.lineWidth = 1.0;
      c.beginPath(); c.ellipse(0, 0, 19, 5.6, -0.06, 0, PI * 1.2); c.stroke();
      glow(c, 0, 0, 18, "#ffd24a", 0.35);
      c.restore();
    } else if (avAcc === "horn_imp") {
      for (const s of [-1, 1]) {
        hornP(c, s * 6, hy - 13, s * 10, hy - 22, s * 14, hy - 26, 2.2, "#240812", "#ff3b6b");
      }
    } else if (avAcc === "horn_dragon") {
      for (const s of [-1, 1]) {
        hornP(c, s * 6, hy - 12, s * 18, hy - 22, s * 26, hy - 38, 2.8, "#523209", "#ffd24a");
        glow(c, s * 24, hy - 36, 7, "#ffd24a", 0.45);
      }
    } else if (avAcc === "headband") {
      c.fillStyle = "#181826"; c.fillRect(-11.2, hy - 11.5, 22.4, 3.6);
      c.fillStyle = "#cbd5e1"; c.strokeStyle = rim; c.lineWidth = 0.7;
      c.fillRect(-4.8, hy - 11.3, 9.6, 3.2); c.strokeRect(-4.8, hy - 11.3, 9.6, 3.2);
      // flowing headband tails
      const sway = Math.sin(t * 3.1) * 4;
      c.strokeStyle = "#b91c1c"; c.lineWidth = 2.2; c.lineCap = "round";
      c.beginPath(); c.moveTo(10.5, hy - 9.8); c.quadraticCurveTo(18, hy - 5, 22 + sway, hy + 8); c.stroke();
    } else if (avAcc === "necklace") {
      c.strokeStyle = "#e2e8f0"; c.lineWidth = 1.0;
      c.beginPath(); c.arc(0, sh - 2, 10, 0.25, PI - 0.25); c.stroke();
      poly(c, [[0, sh + 6], [3.5, sh + 11], [0, sh + 16], [-3.5, sh + 11]]);
      fr(c, "#5cd6ff", "#ffffff", 0.8, 0.95);
      glow(c, 0, sh + 11, 10, "#5cd6ff", 0.75);
    }
    c.restore();
  }

  function drawExtraAccSide(c, t, J, avAcc, rim) {
    if (!avAcc || avAcc === "none") return;
    const [x, y] = J.hd, k = J.k;
    c.save();
    if (avAcc === "ear_cross") {
      const px = x - 3 * k, py = y + 5 * k;
      c.strokeStyle = "#e2e8f0"; c.lineWidth = 1.1 * k;
      c.beginPath(); c.moveTo(px, py - 2 * k); c.lineTo(px, py + 6 * k); c.moveTo(px - 2.2 * k, py + 2 * k); c.lineTo(px + 2.2 * k, py + 2 * k); c.stroke();
    } else if (avAcc === "ear_ring") {
      c.strokeStyle = "#ffd24a"; c.lineWidth = 1.2 * k;
      c.beginPath(); c.arc(x - 3 * k, y + 4 * k, 2.5 * k, 0, TAU); c.stroke();
    } else if (avAcc === "scar") {
      c.strokeStyle = "#b91c1c"; c.lineWidth = 1.1 * k;
      c.beginPath(); c.moveTo(x + 5 * k, y - 5 * k); c.lineTo(x + 8.5 * k, y + 4.5 * k); c.stroke();
    } else if (avAcc === "eyepatch") {
      c.fillStyle = "#090b12"; c.strokeStyle = rim; c.lineWidth = 0.8 * k;
      c.beginPath(); c.ellipse(x + 7 * k, y - 1.3 * k, 3.2 * k, 2.5 * k, 0, 0, TAU); c.fill(); c.stroke();
    } else if (avAcc === "glasses") {
      c.strokeStyle = "#ffd24a"; c.lineWidth = 0.8 * k;
      c.beginPath(); c.moveTo(x - 2 * k, y - 1.5 * k); c.lineTo(x + 11 * k, y - 1.5 * k); c.stroke();
      c.fillStyle = "rgba(120,210,255,0.2)"; c.fillRect(x + 5 * k, y - 3.6 * k, 5.5 * k, 3.8 * k); c.strokeRect(x + 5 * k, y - 3.6 * k, 5.5 * k, 3.8 * k);
    } else if (avAcc === "kitsune") {
      c.save(); c.translate(x - 1 * k, y - 11 * k); c.rotate(-0.22);
      c.beginPath(); c.moveTo(-6 * k, -2 * k); c.lineTo(-3 * k, -9 * k); c.lineTo(2 * k, -3 * k); c.lineTo(6 * k, 0); c.lineTo(2 * k, 5 * k); c.closePath();
      fr(c, "#f8fafc", "#ff2e55", 0.8 * k, 0.95); c.restore();
    } else if (avAcc === "skull_mask") {
      c.beginPath(); c.moveTo(x + 1 * k, y + 1.5 * k); c.lineTo(x + 12 * k, y + 1.5 * k); c.lineTo(x + 10 * k, y + 10 * k); c.lineTo(x + 2 * k, y + 11 * k); c.closePath();
      fr(c, "#0e1018", "#94a3b8", 0.9 * k, 0.95);
    } else if (avAcc === "crown_thorn") {
      poly(c, [[x - 8 * k, y - 12 * k], [x - 5 * k, y - 22 * k], [x - 1 * k, y - 14 * k], [x + 3 * k, y - 25 * k], [x + 7 * k, y - 14 * k], [x + 9 * k, y - 11 * k]]);
      fr(c, "#ffd24a", "#fff2c0", 0.8 * k, 0.95); glow(c, x + 1 * k, y - 21 * k, 9 * k, "#ffd24a", 0.45);
    } else if (avAcc === "halo") {
      c.save(); c.translate(x - 2 * k, y - 24 * k + Math.sin(t * 2.2) * 1.4 * k);
      c.globalCompositeOperation = "lighter";
      c.strokeStyle = "#ffe896"; c.lineWidth = 1.8 * k;
      c.beginPath(); c.ellipse(0, 0, 12 * k, 3.6 * k, -0.1, 0.25, TAU - 0.2); c.stroke();
      glow(c, 0, 0, 13 * k, "#ffd24a", 0.32); c.restore();
    } else if (avAcc === "horn_imp") {
      hornP(c, x + 2 * k, y - 12 * k, x - 3 * k, y - 23 * k, x - 11 * k, y - 25 * k, 2.0 * k, "#240812", "#ff3b6b");
    } else if (avAcc === "horn_dragon") {
      hornP(c, x + 1 * k, y - 12 * k, x - 10 * k, y - 22 * k, x - 22 * k, y - 34 * k, 2.5 * k, "#523209", "#ffd24a");
      glow(c, x - 20 * k, y - 33 * k, 6 * k, "#ffd24a", 0.4);
    } else if (avAcc === "headband") {
      c.fillStyle = "#181826"; c.fillRect(x - 11 * k, y - 10 * k, 21 * k, 3.4 * k);
      c.fillStyle = "#cbd5e1"; c.fillRect(x + 4 * k, y - 9.8 * k, 6 * k, 3.0 * k);
      const sw = Math.sin(t * 3.1) * 3 * k;
      c.strokeStyle = "#b91c1c"; c.lineWidth = 2.0 * k;
      c.beginPath(); c.moveTo(x - 10 * k, y - 8.5 * k); c.quadraticCurveTo(x - 19 * k, y - 4 * k, x - 24 * k - sw, y + 6 * k); c.stroke();
    } else if (avAcc === "necklace") {
      glow(c, J.chest[0] + 4 * k, J.chest[1] + 5 * k, 8 * k, "#5cd6ff", 0.72);
      c.fillStyle = "#5cd6ff"; c.beginPath(); c.arc(J.chest[0] + 4 * k, J.chest[1] + 5 * k, 2.1 * k, 0, TAU); c.fill();
    }
    c.restore();
  }

  /* ---------- Multi-Stop Gradient Hair Renderer (12 Hairstyles, Front & Side) ---------- */
  function drawFrontHair(c, hy, hs, stops, rim, t, hb) {
    const sw = Math.sin(t * 1.35) * 0.65;
    const gMain = makeHairGrad(c, 0, hy - 26, 0, hy + 14, stops);
    const gLong = makeHairGrad(c, 0, hy - 22, 0, hy + 36, stops);
    const lock = (x0, y0, x1, y1, tx, ty, bend, gr) => {
      c.beginPath();
      c.moveTo(x0, y0);
      c.quadraticCurveTo((x0 + tx) * 0.5 + bend, (y0 + ty) * 0.5 - Math.abs(bend) * 0.25, tx, ty);
      c.quadraticCurveTo((x1 + tx) * 0.5 + bend * 0.6, (y1 + ty) * 0.5, x1, y1);
      c.closePath();
      fr(c, gr || gMain, r2a(stops[stops.length - 1] || rim, 0.55), 0.55, 0.92);
    };

    // Back hair volume silhouettes
    if (hs === 3 || hs === 5 || hs === 6 || hs === 10) {
      const bot = hs === 5 ? hy + 42 : hs === 6 ? hy + 34 : hy + 28;
      const wid = hs === 10 ? 20 : hs === 5 ? 16 : 15;
      c.beginPath();
      c.moveTo(-12, hy - 8);
      c.quadraticCurveTo(-wid - 4, hy + 10, -wid, bot + Math.sin(t * 1.7) * 1.8);
      c.lineTo(-wid * 0.4, bot - 6); c.lineTo(0, bot + 3); c.lineTo(wid * 0.4, bot - 6);
      c.lineTo(wid, bot + Math.sin(t * 1.7 + 1) * 1.8);
      c.quadraticCurveTo(wid + 4, hy + 10, 12, hy - 8);
      c.closePath();
      fr(c, gLong, r2a(stops[stops.length - 1], 0.5), 0.75, 0.95);
    }
    if (hs === 1) {
      // High Ponytail
      const py = hy - 22;
      c.beginPath();
      c.moveTo(0, py); c.quadraticCurveTo(18, py - 10, 26 + sw * 2, hy + 10);
      c.quadraticCurveTo(20, hy + 24, 14 + sw * 1.5, hy + 30);
      c.quadraticCurveTo(14, hy + 4, 2, py + 4); c.closePath();
      fr(c, gLong, r2a(stops[stops.length - 1], 0.55), 0.7, 0.95);
      c.fillStyle = "#ffd24a"; c.beginPath(); c.ellipse(4, py + 1, 4.2, 2.2, 0.25, 0, TAU); c.fill();
    }
    if (hs === 9) {
      // Side Braid
      for (let i = 0; i < 6; i++) {
        c.beginPath(); c.ellipse(12 + Math.sin(i * 0.6 + t) * 0.8, hy + 2 + i * 5.2, 3.8 - i * 0.3, 3.2, 0.35, 0, TAU);
        fr(c, gLong, r2a(stops[stops.length - 1], 0.6), 0.6, 0.95);
      }
      c.fillStyle = "#ff4da6"; c.beginPath(); c.arc(12, hy + 26, 2.2, 0, TAU); c.fill();
    }

    // Crown dome
    c.beginPath();
    c.moveTo(-12.5, hy - 2);
    c.quadraticCurveTo(-15.5, hy - 18, 0, hy - 22.5);
    c.quadraticCurveTo(15.5, hy - 18, 12.5, hy - 2);
    c.lineTo(10.5, hy - 8.5);
    c.quadraticCurveTo(0, hy - 15.5, -10.5, hy - 8.5);
    c.closePath();
    fr(c, gMain, r2a(stops[stops.length - 1], 0.55), 0.8, 0.96);

    // Side face-framing locks
    if (hs === 7) {
      // Asymmetric Bob
      lock(-11, hy - 10, -14.5, hy - 4, -14, hy + 15 + hb * 0.4, -1.5, gMain);
      lock(10, hy - 10, 14, hy - 4, 10, hy + 9 + hb * 0.3, 1.2, gMain);
    } else if (hs !== 2) {
      for (const s of [-1, 1]) {
        lock(s * 10, hy - 10, s * 14, hy - 5, s * 14.5, hy + (hs === 4 || hs === 5 ? 16 : 8) + hb * 0.3, s * 1.4, gMain);
        lock(s * 12, hy - 12, s * 15.5, hy - 6, s * 17.5, hy + 3, s * 1.6, gMain);
      }
    }

    // Signature Top & Bangs per style
    if (hs === 0 || hs === 6) {
      // Classic Do-Yun sharp layered bangs (+ spiky crown for mullet)
      const T = [[-13,hy-12,-8,hy-19,-16+sw,hy-20,-1.5],[-8,hy-19,-2,hy-22,-7+sw,hy-28,-1.5],[-2,hy-22,4,hy-22,1+sw,hy-29,1],[4,hy-21,10,hy-17,11+sw,hy-26,1.5],[9,hy-17,13.5,hy-10,17+sw,hy-16,1.5]];
      for (const [a,b,d,e,f,g2,bd] of T) lock(a,b,d,e,f,g2+hb*0.4,bd,gMain);
      const BG = [[11,hy-15,7,hy-18,11.2,hy-4,1.2],[7,hy-18,2.5,hy-19,6.5,hy-6.5,1],[2.8,hy-19,-1.4,hy-19,0.6,hy-2.4,-0.5],[-1,hy-19,-5.5,hy-18,-4.5,hy-6.4,-1],[-5,hy-18,-9.5,hy-16,-9,hy-4.8,-1.1]];
      for (let i = 0; i < BG.length; i++) { const [a,b,d,e,f,g2,bd]=BG[i]; lock(a,b,d,e,f+sw*0.4,g2+hb*(i%2?0.3:0.5),bd,gMain); }
    } else if (hs === 1 || hs === 9) {
      // Swept bangs for ponytail / side braid
      lock(-9,hy-18,0,hy-20,-8,hy-4, -1.6, gMain);
      lock(0,hy-20,9,hy-18, 9,hy-4,  1.6, gMain);
      lock(-3,hy-19,3,hy-19, 1,hy-7, 0.3, gMain);
    } else if (hs === 2) {
      // Sleek cropped short
      for (let i = -3; i <= 3; i++) lock(i * 3 - 1.5, hy - 18, i * 3 + 1.5, hy - 18, i * 3.1, hy - 11 + Math.abs(i), 0, gMain);
    } else if (hs === 3 || hs === 8 || hs === 10) {
      // Wild Spiky / Blazing Flame / Lion Mane
      const spN = hs === 10 ? 9 : 7, spH = hs === 8 ? 38 : hs === 10 ? 32 : 30;
      for (let i = 0; i < spN; i++) {
        const a = -PI * 0.92 + (i / (spN - 1)) * PI * 0.84;
        const bx = Math.cos(a) * 12, by = hy - 10 + Math.sin(a) * 11;
        const tx = Math.cos(a) * spH * 0.72 + sw * 1.4, ty = hy - 12 + Math.sin(a) * spH;
        lock(bx - 3, by, bx + 3, by, tx, ty, i < spN / 2 ? -2 : 2, gMain);
      }
      lock(-4, hy - 18, 4, hy - 18, 0, hy - 5, 0.4, gMain);
      lock(3, hy - 17, 10, hy - 14, 9, hy - 5, 1.2, gMain);
    } else if (hs === 4) {
      // Middle-parted curtain wolf cut
      lock(-1, hy - 20, -11, hy - 14, -10.5, hy + 1 + hb * 0.3, -2.5, gMain);
      lock(1,  hy - 20,  11, hy - 14,  10.5, hy + 1 + hb * 0.3,  2.5, gMain);
      lock(-4, hy - 19, -1, hy - 20, -5, hy - 4, -1.2, gMain);
      lock(4,  hy - 19,  1, hy - 20,  5, hy - 4,  1.2, gMain);
    } else if (hs === 5) {
      // Noble Knight long parted bangs
      lock(-2, hy - 20, -11, hy - 14, -12, hy + 8, -2, gMain);
      lock(2,  hy - 20,  11, hy - 14,  12, hy + 8,  2, gMain);
      lock(-4, hy - 19, 4, hy - 19, 0, hy - 8, 0, gMain);
    } else if (hs === 7) {
      // Crisp diagonal asymmetric bangs
      lock(-11, hy - 16, 4, hy - 19, -9, hy - 1, -1.5, gMain);
      lock(-3, hy - 19, 10, hy - 15, 2, hy - 3, 1.2, gMain);
      lock(4, hy - 17, 12, hy - 12, 11, hy - 5, 1, gMain);
    } else if (hs === 11) {
      // Dramatic Emo side sweep covering the left eye!
      lock(-12, hy - 16, 6, hy - 20, -9, hy + 5, -2.2, gMain);
      lock(-7, hy - 18, 8, hy - 18, -2, hy + 2, -1.6, gMain);
      lock(3, hy - 18, 12, hy - 12, 11, hy - 2, 1.3, gMain);
    }
  }

  /* ---------- Full Upgraded Front Renderer (supports multi-color hair, dual eyes, 13 accs, 8 wings) ---------- */
  function FRONT_PLUS(c, t, m, A, cf) {
    const P = cf.pal, acc = cf.acc || {}, ev = cf.evo != null ? cf.evo : 0; m.tip = null;
    const br = Math.sin(t * 2) * 1.3, q = Math.max(A.jaw || 0, A.cast || 0);
    const Y = v => v + br * (v < -90 ? 0.5 : 0.15) + (A.dy || 0) * 0.3;
    const hip = Y(-96), sh = Y(-150), nk = Y(-158), hy = Y(-177) + q * -2;
    const skin = P.skin || "#e6cbb8", skin2 = P.skin2 || "#a88a78", coatC = P.b2, shirt = "#07080d", pant = "#0a0c14", boot = cf.boot || "#06070b", glove = cf.glove || null, rim = P.rim;
    // 1. Custom redesigned wings behind MC (skipped here when rendered cleanly via RIG D.drawBack pass!)
    if (cf.wingId && !cf._wingsInBack) {
      drawCustomWingHalf(c, cf.wingId, -1, -12, sh + 12, t, 1, rim, false);
      drawCustomWingHalf(c, cf.wingId,  1,  12, sh + 12, t, 1, rim, false);
    }
    // 2. Cape
    if (cf.cape) {
      const cw = cf.capeLen || 120, bot = Y(-150 + cw * 1.05), pts = [];
      for (let i = 0; i <= 10; i++) { const u = i / 10, x = L(-42, 42, u), y = bot + Math.sin(t * 2.2 + u * 7) * 4 + Math.abs(u - 0.5) * -14; pts.push([x + Math.sin(t * 1.5 + u * 4) * 2, y]); }
      c.beginPath(); c.moveTo(-22, sh + 2); c.quadraticCurveTo(-36, sh + 40, pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (cf.tatter && i % 2) c.lineTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 9); c.lineTo(b[0], b[1]); }
      c.quadraticCurveTo(36, sh + 40, 22, sh + 2); c.closePath();
      const g = c.createLinearGradient(0, sh, 0, bot); g.addColorStop(0, cf.cape); g.addColorStop(1, cf.cape2 || "#000"); fr(c, g, cf.capeRim || rim, 1.6, 1);
    }
    // 3. Legs & boots
    for (const s of [-1, 1]) {
      const h = [s * 8, hip + 4], kn = [s * 10.5, Y(-50)], an = [s * 13, -9];
      limb(c, h, kn, 8, 6.2); fr(c, pant, rim, 1, 0.5); limb(c, kn, an, 6.2, 4.6); fr(c, pant, rim, 1, 0.5);
      c.beginPath(); c.moveTo(an[0] - s * 5.5, -20); c.lineTo(an[0] + s * 6, -20); c.quadraticCurveTo(an[0] + s * 10, -4, an[0] + s * 9, 0); c.lineTo(an[0] - s * 6.5, 0); c.closePath(); fr(c, boot, rim, 1, 0.7);
    }
    // 4. Torso, armor & coat
    c.beginPath(); c.moveTo(-23, sh); c.quadraticCurveTo(-25, sh + 26, -14, hip); c.lineTo(14, hip); c.quadraticCurveTo(25, sh + 26, 23, sh); c.quadraticCurveTo(0, sh - 5, -23, sh); c.closePath();
    { const g = c.createLinearGradient(0, sh, 0, hip); g.addColorStop(0, "#141826"); g.addColorStop(1, shirt); fr(c, g, rim, 1, 0.4); }
    if (cf.armor) {
      c.beginPath(); c.moveTo(-15, sh + 6); c.lineTo(15, sh + 6); c.lineTo(12, sh + 32); c.lineTo(0, sh + 40); c.lineTo(-12, sh + 32); c.closePath();
      const g = c.createLinearGradient(0, sh, 0, sh + 40); g.addColorStop(0, P.metal2 || "#2a3048"); g.addColorStop(1, P.metal || "#151827"); fr(c, g, rim, 1.1, 0.9);
      c.strokeStyle = rgba(rim, 0.5); c.lineWidth = 0.8; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-9 + i, sh + 44 + i * 8); c.lineTo(9 - i, sh + 44 + i * 8); c.stroke(); }
    }
    const hem = Y(cf.coat ? -52 : -90);
    for (const s of [-1, 1]) {
      const sx = s * Math.sin(t * 1.1 + s) * 1.6;
      c.beginPath(); c.moveTo(s * 7, nk + 4); c.lineTo(s * 25, sh - 1); c.quadraticCurveTo(s * 28, sh + 30, s * (cf.coat ? 27 : 22) + sx, hem); c.lineTo(s * (cf.coat ? 12 : 14) + sx * 0.5, hem + (cf.coat ? 4 : 0));
      c.quadraticCurveTo(s * 13, hip - 6, s * (cf.armor ? 15 : 10), sh + 14); c.quadraticCurveTo(s * 9, sh + 4, s * 7, nk + 4); c.closePath();
      const g = c.createLinearGradient(s * 25, sh, s * 8, sh); g.addColorStop(0, "#05060a"); g.addColorStop(1, coatC); fr(c, g, rim, 1.2, 0.8);
      c.beginPath(); c.moveTo(s * 7, nk + 2); c.lineTo(s * 15, nk - 5); c.lineTo(s * 19, sh + 6); c.lineTo(s * 11, sh + 12); c.closePath(); fr(c, coatC, rim, 1, 0.9);
    }
    c.fillStyle = cf.belt || "#0d0f16"; c.fillRect(-14, hip - 5, 28, 5.5); c.fillStyle = rgba(rim, 0.8); c.fillRect(-3, hip - 5, 6, 5.5);
    if (cf.core) { glow(c, 0, sh + 20, 22 + Math.sin(t * 4) * 3, cf.core, 0.9); c.fillStyle = "#fff"; c.beginPath(); c.arc(0, sh + 20, 2.6, 0, TAU); c.fill(); }
    // 5. Arms & signature weapons
    const lens = { dagger: 34, sword: 58, great: 80, axe: 56, club: 46, staff: 84, spear: 90, scepter: 58, claws: 0, icecl: 56 }, we = cf.wEvo || 0;
    for (const s of [-1, 1]) {
      const S0 = [s * 23, sh + 3], idle = [s * 33, Y(-88)], pose = [-s * 12, sh + 8], Wp = [L(idle[0], pose[0], q), L(idle[1], pose[1], q)];
      const E = [L(s * 31, s * 30, q), L(Y(-118), sh + 30, q)];
      limb(c, S0, E, 6.4, 5.4); fr(c, coatC, rim, 1.1, 0.8); limb(c, E, Wp, 5.4, 4.4); fr(c, coatC, rim, 1.1, 0.8);
      const has = s === 1 ? true : !!cf.weaponB, type = s === 1 ? (cf.weapon || "dagger") : (cf.weaponB || "dagger");
      if (has && lens[type]) {
        const ang = L(PI / 2 - s * 0.42, -PI / 2 - s * 0.8, q), len = lens[type] * (1 + we * 0.08), col = cf.blade || rim;
        c.save(); c.translate(Wp[0], Wp[1]); c.rotate(ang);
        c.fillStyle = "#111"; c.fillRect(-9, -1.8, 9, 3.6); c.fillStyle = rgba(col, 0.9); c.fillRect(-1, -4, 2.4, 8);
        const g = c.createLinearGradient(0, -3, 0, 3); g.addColorStop(0, "#fff"); g.addColorStop(0.5, col); g.addColorStop(1, rgba(col, 0.5));
        c.beginPath(); c.moveTo(1, -2.8); c.lineTo(len - 7, -2); c.lineTo(len, 0); c.lineTo(len - 7, 2); c.lineTo(1, 2.8); c.closePath();
        c.strokeStyle = rgba(col, 0.45); c.lineWidth = 4.2; c.stroke(); fr(c, g, "#fff", 0.5, 0.65); c.restore();
      }
      c.beginPath(); c.arc(Wp[0], Wp[1], 4.6, 0, TAU); fr(c, glove || skin, rim, 1, 0.6);
    }
    if (cf.paul) for (const s of [-1, 1]) {
      const r = cf.paul * 1.25; c.beginPath(); c.ellipse(s * 24, sh + 2, r, r * 0.72, s * 0.25, 0, TAU);
      const g = c.createLinearGradient(0, sh - r, 0, sh + r); g.addColorStop(0, P.metal2 || "#2a3048"); g.addColorStop(1, P.metal || "#151827"); fr(c, g, rim, 1.1, 0.9);
      if (cf.paulSpike) for (let i = 0; i < 3; i++) { const bx = s * (18 + i * 5.5); poly(c, [[bx - 2.2, sh - r * 0.5], [bx + s * 3, sh - r * 0.5 - 9 - i * 2], [bx + 2.2, sh - r * 0.4]]); fr(c, P.metal2 || "#2a3048", rim, 0.8, 0.9); }
    }
    // 6. Neck, scarf, hood, face
    c.fillStyle = skin2; c.fillRect(-4.5, nk - 8, 9, 11);
    if (acc.scarf) { c.save(); c.lineCap = "round"; for (const s of [-1, 1]) { c.strokeStyle = acc.scarf; c.lineWidth = 5; c.beginPath(); c.moveTo(s * 3, nk + 2); c.quadraticCurveTo(s * 14, nk + 18, s * (20 + Math.sin(t * 2 + s) * 4), nk + 38); c.stroke(); } c.restore(); c.beginPath(); c.ellipse(0, nk, 13, 5.5, 0, 0, TAU); fr(c, acc.scarf, rim, 1, 0.8); }
    if (acc.hood) { c.beginPath(); c.ellipse(0, hy + 1, 17, 19, 0, 0, TAU); const g = c.createRadialGradient(0, hy, 4, 0, hy, 19); g.addColorStop(0, "#000"); g.addColorStop(1, acc.hood); fr(c, g, rim, 1.1, 0.9); }
    c.beginPath(); c.moveTo(-10.5, hy - 4); c.quadraticCurveTo(-11, hy + 8, -6, hy + 12); c.quadraticCurveTo(0, hy + 16.5, 6, hy + 12); c.quadraticCurveTo(11, hy + 8, 10.5, hy - 4); c.quadraticCurveTo(10, hy - 15, 0, hy - 15); c.quadraticCurveTo(-10, hy - 15, -10.5, hy - 4); c.closePath();
    { const g = c.createLinearGradient(-10, 0, 10, 0); g.addColorStop(0, skin2); g.addColorStop(0.35, skin); g.addColorStop(0.7, skin); g.addColorStop(1, skin2); fr(c, g, rim, 0.9, 0.5); }
    c.fillStyle = skin2; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 11, hy + 1, 2, 3.4, 0, 0, TAU); c.fill(); }
    // 7. Dual-tone / Heterochromia glowing eyes
    const eg = 1 + q * 0.6 + (ev >= 2 ? 0.3 : 0);
    const eCols = cf.eyeCols || { l: P.eye, r: P.eye };
    for (const s of [-1, 1]) {
      c.strokeStyle = "#0a0a10"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(s * 2, hy - 4.2 + q * 0.4); c.lineTo(s * 8, hy - 5.6); c.stroke();
      feye(c, s * 4.6, hy - 1.6, s < 0 ? eCols.l : eCols.r, s, t, eg, ev);
    }
    c.strokeStyle = rgba(skin2, 0.9); c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, hy + 1); c.lineTo(-0.8, hy + 5); c.lineTo(0.6, hy + 5.4); c.stroke(); c.beginPath(); c.moveTo(-2.6, hy + 9); c.quadraticCurveTo(0, hy + 9.6 - q, 2.6, hy + 9); c.stroke();
    if (acc.mask) { c.beginPath(); c.moveTo(-10, hy + 2); c.lineTo(10, hy + 2); c.lineTo(8, hy + 11); c.quadraticCurveTo(0, hy + 17, -8, hy + 11); c.closePath(); const g = c.createLinearGradient(0, hy, 0, hy + 16); g.addColorStop(0, "#1a0408"); g.addColorStop(1, acc.mask); fr(c, g, "#ff6a7a", 1, 0.9); c.fillStyle = "#f4e8d8"; for (let i = -2; i <= 2; i++) { poly(c, [[i * 3 - 1.2, hy + 7], [i * 3, hy + 10.5], [i * 3 + 1.2, hy + 7]]); c.fill(); } }
    // 8. 12-Style Multi-Gradient Hair
    const hb = Math.sin(t * 1.7) * 0.8;
    drawFrontHair(c, hy, cf.hairStyle || 0, cf.hairStops || getHairStops(P.hair), rim, t, hb);
    // 9. Gear & custom accessories
    if (acc.horns) for (const s of [-1, 1]) { hornP(c, s * 6, hy - 12, s * 14, hy - 26, s * 20, hy - 34, 2.4, acc.horns, rim); glow(c, s * 20, hy - 33, 6, rim, 0.5); }
    if (acc.crown) { const cc = acc.crown; c.beginPath(); c.moveTo(-11, hy - 15); for (let i = 0; i <= 6; i++) { const x = -11 + i * 22 / 6; c.lineTo(x, hy - (i % 2 ? 21 : 29) - (i === 3 ? 4 : 0)); } c.lineTo(11, hy - 15); c.closePath(); const g = c.createLinearGradient(0, hy - 32, 0, hy - 15); g.addColorStop(0, "#fff2c0"); g.addColorStop(0.45, cc); g.addColorStop(1, "#1a0d2e"); fr(c, g, cc, 1, 0.9); glow(c, 0, hy - 27, 12, cc, 0.55 + Math.sin(t * 3) * 0.2); }
    if (acc.visor) { const g = c.createLinearGradient(-12, 0, 12, 0); g.addColorStop(0, rgba(acc.visor, 0.4)); g.addColorStop(0.5, acc.visor); g.addColorStop(1, rgba(acc.visor, 0.4)); c.fillStyle = g; c.beginPath(); c.moveTo(-12, hy - 5); c.lineTo(12, hy - 5); c.lineTo(11, hy + 1); c.lineTo(-11, hy + 1); c.closePath(); c.fill(); glow(c, 0, hy - 2, 16, acc.visor, 0.6); }
    if (acc.patch) { c.save(); c.translate(4.6, hy - 1.6); c.strokeStyle = acc.patch; c.lineWidth = 1.1; c.beginPath(); c.arc(0, 0, 3.6, 0, TAU); c.stroke(); c.rotate(t); for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); c.beginPath(); c.moveTo(0, -5.6); c.lineTo(0, -3.8); c.stroke(); } c.restore(); glow(c, 4.6, hy - 1.6, 10, acc.patch, 0.6); }
    if (acc.ear) for (const s of [-1, 1]) { const p = [s * 11.5, hy + 6 + Math.sin(t * 3 + s) * 0.5]; c.fillStyle = acc.ear; poly(c, [[p[0], p[1] - 1], [p[0] + 1.5, p[1] + 2], [p[0], p[1] + 5], [p[0] - 1.5, p[1] + 2]]); c.fill(); glow(c, p[0], p[1] + 2, 7, acc.ear, 0.8); }
    if (acc.neck) { glow(c, 0, sh + 8, 10, acc.neck, 0.8); c.fillStyle = acc.neck; c.beginPath(); c.arc(0, sh + 8, 2.2, 0, TAU); c.fill(); }
    drawExtraAccFront(c, t, hy, sh, cf.avAcc, rim);
  }

  /* ---------- Upgrade Side-View Hunter Head (Multi-Stop Hair + 12 Styles + Extra Accs) ---------- */
  if (HEADS_REF && typeof HEADS_REF.hunter === "function") {
    HEADS_REF.hunter = function(c, t, m, J, cf, A) {
      const [x, y] = J.hd, k = J.k, P = cf.pal, hs = cf.hairStyle || 0;
      const stops = cf.hairStops || getHairStops(P.hair);
      const hg = makeHairGrad(c, x - 16 * k, y - 22 * k, x + 12 * k, y + 18 * k, stops);
      limb(c, J.neck, [x - 1 * k, y + 7 * k], 4 * k, 4 * k); fr(c, P.skin2);
      // Long back hair silhouettes for side view
      if (hs === 3 || hs === 5 || hs === 6 || hs === 10) {
        const lenY = hs === 5 ? 36 : hs === 6 ? 28 : 22;
        c.beginPath(); c.moveTo(x - 4 * k, y - 10 * k);
        c.quadraticCurveTo(x - 20 * k, y + 4 * k, x - (16 + Math.sin(t * 2) * 2) * k, y + lenY * k);
        c.lineTo(x - 6 * k, y + (lenY - 6) * k); c.lineTo(x - 4 * k, y + 4 * k); c.closePath();
        fr(c, hg, r2a(stops[stops.length - 1], 0.55), 0.7 * k, 0.95);
      }
      c.fillStyle = hg; c.beginPath(); c.ellipse(x - 2 * k, y - 3 * k, 12.5 * k, 12.5 * k, 0, 0, TAU); c.fill();
      const g = c.createLinearGradient(x - 8 * k, 0, x + 12 * k, 0); g.addColorStop(0, P.skin2); g.addColorStop(1, P.skin);
      c.beginPath(); c.moveTo(x - 6 * k, y - 7 * k); c.quadraticCurveTo(x + 7 * k, y - 13 * k, x + 10 * k, y - 4 * k); c.lineTo(x + 12 * k, y + 1.5 * k); c.lineTo(x + 10 * k, y + 3 * k); c.quadraticCurveTo(x + 9.5 * k, y + 8 * k, x + 4 * k, y + 11.5 * k); c.quadraticCurveTo(x - 3 * k, y + 12.5 * k, x - 6 * k, y + 5 * k); c.closePath(); fr(c, g, P.rim, 0.7, 0.35);
      c.beginPath(); c.ellipse(x - 3 * k, y + 1 * k, 2.2 * k, 3.2 * k, 0, 0, TAU); fr(c, P.skin2);
      const sw = Math.sin(t * 2.5) * 1.2 * k - Math.max(0, J.lean) * 6 * k;
      c.fillStyle = hg;
      const spLen = (hs === 8 || hs === 10) ? 1.45 : hs === 2 ? 0.62 : 1.05;
      for (let i = 0; i < 9; i++) {
        const a = -PI * 0.98 + i * 0.2;
        const b0 = [x - 2 * k + Math.cos(a - 0.24) * 11 * k, y - 3 * k + Math.sin(a - 0.24) * 11 * k];
        const b1 = [x - 2 * k + Math.cos(a + 0.24) * 11 * k, y - 3 * k + Math.sin(a + 0.24) * 11 * k];
        const L1 = (15 + ((i * 7) % 5) * 1.6) * k * spLen;
        poly(c, [b0, [x - 2 * k + Math.cos(a - 0.38) * L1 + sw - (i < 4 ? 3 * k : 0), y - 3 * k + Math.sin(a - 0.38) * L1], b1]);
        c.fill();
      }
      if (hs === 1 || hs === 9) {
        const ch = chain(m, "pt", 6, 7 * k, [x - 12 * k, y - 5 * k], 0.25 * k, -0.45 - Math.sin(t * 2) * 0.2 - Math.max(0, J.lean) * 0.8);
        c.lineCap = "round";
        for (let i = 1; i < 6; i++) { c.strokeStyle = stops[Math.min(stops.length - 1, Math.floor((i / 6) * stops.length))]; c.lineWidth = (6.5 - i) * k; c.beginPath(); c.moveTo(ch[i - 1].x, ch[i - 1].y); c.lineTo(ch[i].x, ch[i].y); c.stroke(); }
        c.fillStyle = hs === 9 ? "#ff4da6" : "#ffd24a"; c.beginPath(); c.arc(x - 12 * k, y - 5 * k, 2.2 * k, 0, TAU); c.fill();
      }
      c.fillStyle = hg;
      const bgCnt = hs === 2 ? 2 : (hs === 11 ? 5 : 4);
      for (let i = 0; i < bgCnt; i++) {
        const bx = x + (1 + i * 2.4) * k, by = y - 11 * k + i * 0.5 * k;
        const drop = hs === 11 ? 14 : hs === 7 ? 11 : 8;
        poly(c, [[bx - 3 * k, by - 1 * k], [bx + 3 * k + i * 0.8 * k + sw * 0.4, by + (drop + i * 1.4) * k], [bx + 3 * k, by - 2 * k]]); c.fill();
      }
      c.strokeStyle = r2a(stops[stops.length - 1] || P.rim, 0.72); c.lineWidth = 1.0; c.beginPath(); c.arc(x - 2 * k, y - 3 * k, 12.8 * k, -PI * 0.95, -PI * 0.25); c.stroke();
      c.strokeStyle = "#0a0a10"; c.lineWidth = 1.3 * k; c.beginPath(); c.moveTo(x + 3.5 * k, y - 4.2 * k); c.lineTo(x + 9.8 * k, y - 3.4 * k); c.stroke();
      c.save(); c.globalAlpha *= 0.55; c.fillStyle = P.skin2; c.beginPath(); c.moveTo(x - 5 * k, y - 4 * k); c.quadraticCurveTo(x + 2 * k, y + 2 * k, x + 3 * k, y + 11.5 * k); c.quadraticCurveTo(x - 3 * k, y + 12 * k, x - 6 * k, y + 5 * k); c.closePath(); c.fill(); c.restore();
      const ec = (cf.eyeCols && cf.eyeCols.r) || P.eye;
      c.fillStyle = "#0a0a12"; c.beginPath(); c.ellipse(x + 7 * k, y - 1.3 * k, 2.8 * k, 1.4 * k, -0.08, 0, TAU); c.fill();
      eye(c, x + 7.3 * k, y - 1.3 * k, 1.6 * k, 0.8 * k, ec, -0.08, t, 0.42);
      if (m.act === "atk" || m.act === "cast") glow(c, x + 7 * k, y - 1.3 * k, 16 * k, ec, 0.55);
      c.strokeStyle = rgba("#6a4a40", 0.8); c.lineWidth = 0.7; c.beginPath(); c.moveTo(x + 6 * k, y + 6.5 * k); c.lineTo(x + 9.5 * k, y + 6 * k); c.stroke();
      drawExtraAccSide(c, t, J, cf.avAcc, P.rim);
    };
  }

  /* ---------- Fluid Keyframes (deeper anticipation, whip follow-through, weightier timing!) ---------- */
  if (RP && RP.KF) {
    Object.assign(RP.KF, {
      a1: { d: 0.44, k: [
        [0, {}],
        [0.24, { dx: -9, dy: 4, lean: -0.22, hF: [-26, 2], hB: [-20, 38] }],
        [0.44, { dx: 29, dy: -2, lean: 0.46, hF: [64, -2], hB: [-34, 24], tr: 1 }],
        [0.64, { dx: 25, dy: 3, lean: 0.34, hF: [50, 32], hB: [-26, 30], tr: 1 }],
        [0.84, { dx: 8, dy: 1, lean: 0.10, hF: [26, 40], hB: [-14, 42] }],
        [1, {}]
      ]},
      a2: { d: 0.44, k: [
        [0, {}],
        [0.22, { dx: -7, dy: 8, lean: -0.06, hB: [-30, 50], hF: [22, 24] }],
        [0.46, { dx: 31, dy: -7, lean: 0.38, hB: [58, -34], hF: [10, 44], tr: 1 }],
        [0.68, { dx: 24, dy: -2, lean: 0.24, hB: [42, -16], hF: [16, 42], tr: 1 }],
        [0.86, { dx: 7, dy: 1, lean: 0.06, hB: [10, 26], hF: [18, 40] }],
        [1, {}]
      ]},
      a3: { d: 0.54, k: [
        [0, {}],
        [0.26, { dx: -12, dy: 6, lean: -0.28, hF: [-18, -42], hB: [-28, -32] }],
        [0.48, { dx: 36, dy: 10, lean: 0.54, hF: [64, 34], hB: [54, 42], tr: 1, flash: 0.22 }],
        [0.70, { dx: 29, dy: 9, lean: 0.38, hF: [50, 48], hB: [38, 52], tr: 1 }],
        [0.88, { dx: 9, dy: 3, lean: 0.12, hF: [26, 42], hB: [-8, 46] }],
        [1, {}]
      ]},
      a4: { d: 0.78, k: [
        [0, {}],
        [0.18, { dx: -6, dy: 14, lean: -0.14, hF: [14, 46], hB: [-14, 50] }],
        [0.40, { dx: 12, dy: -62, lean: -0.34, hF: [-12, -62], hB: [-20, -56] }],
        [0.54, { dx: 44, dy: 14, lean: 0.66, hF: [60, 46], hB: [52, 52], tr: 1, flash: 0.45 }],
        [0.74, { dx: 36, dy: 12, lean: 0.50, hF: [50, 50], hB: [42, 54], tr: 1 }],
        [0.90, { dx: 12, dy: 3, lean: 0.14, hF: [28, 42], hB: [-8, 44] }],
        [1, {}]
      ]},
      dash: { d: 0.34, k: [
        [0, {}],
        [0.24, { lean: 0.68, dy: 10, dx: 8, hF: [-34, 32], hB: [-44, 24] }],
        [0.72, { lean: 0.58, dy: 7, dx: 4, hF: [-28, 34], hB: [-36, 26] }],
        [0.90, { lean: -0.08, dy: 2, dx: -2, hF: [16, 40], hB: [-10, 44] }],
        [1, {}]
      ]},
      dodge: { d: 0.48, k: [
        [0, {}],
        [0.28, { dx: -38, dy: -26, lean: -0.52, hF: [12, 8], hB: [-38, 12] }],
        [0.64, { dx: -24, dy: 8, lean: -0.14, hF: [18, 32], hB: [-22, 34] }],
        [0.86, { dx: -6, dy: 2, lean: 0.04 }],
        [1, {}]
      ]},
      skill: { d: 0.76, k: [
        [0, {}],
        [0.26, { dx: -12, dy: 7, lean: -0.26, hF: [-18, 14], hB: [-26, 22], cast: 0.7 }],
        [0.46, { dx: 26, dy: -4, lean: 0.38, hF: [68, -10], hB: [-16, 32], cast: 1, tr: 1, flash: 0.25 }],
        [0.74, { dx: 18, dy: 2, lean: 0.22, hF: [56, 2], hB: [-12, 36], cast: 0.75, tr: 1 }],
        [1, {}]
      ]},
      throw: { d: 0.44, k: [
        [0, {}],
        [0.30, { dx: -10, dy: 3, lean: -0.30, hF: [-30, -16], hB: [10, 36] }],
        [0.54, { dx: 18, dy: -2, lean: 0.42, hF: [68, -16], hB: [-26, 32], tr: 1 }],
        [0.82, { dx: 8, lean: 0.14, hF: [42, 4] }],
        [1, {}]
      ]},
      ult: { d: 1.75, k: [
        [0, {}],
        [0.22, { dy: 16, lean: 0.18, hF: [26, 46], hB: [-26, 46], cast: 0.6 }],
        [0.52, { dy: -24, lean: -0.26, hF: [38, -58], hB: [-38, -58], cast: 1, flash: 0.42 }],
        [0.78, { dy: -18, lean: -0.18, hF: [42, -52], hB: [-40, -52], cast: 1, tr: 1 }],
        [0.92, { dy: 4, lean: 0.08, cast: 0.4 }],
        [1, {}]
      ]}
    });
  }

  /* ---------- Evolution-Scaled Ground / Foot Aura Domain ---------- */
  function drawFootAura(c, t, m, A, D, W, pv) {
    const k = (D && D.k) || 1;
    const isFront = !!(m && m.o && m.o.front);
    const col = W ? W.aura : "#8aa8c8";
    const col2 = pv >= 4 ? "#ffd24a" : pv >= 2 ? "#9d5bff" : col;
    const rx = (34 + pv * 13) * k * (isFront ? 1.05 : 0.92);
    const ry = rx * 0.25;
    c.save();
    c.translate((A.dx || 0) * k * 0.45, 2 * k);
    // Soft shadow ground base
    c.globalCompositeOperation = "source-over";
    const bg = c.createRadialGradient(0, 0, 2, 0, 0, rx * 1.15);
    bg.addColorStop(0, r2a("#05030d", 0.52 + pv * 0.06));
    bg.addColorStop(0.55, r2a(col, 0.10 + pv * 0.05));
    bg.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = bg; c.beginPath(); c.ellipse(0, 0, rx * 1.15, ry * 1.25, 0, 0, TAU); c.fill();

    c.globalCompositeOperation = "lighter";
    if (pv <= 0) {
      // E0: subtle faint drifting dust ring
      c.strokeStyle = r2a(col, 0.16 + Math.sin(t * 2.6) * 0.06);
      c.lineWidth = Math.max(0.8, 1.1 * k);
      c.beginPath(); c.ellipse(0, 0, rx * 0.85, ry * 0.85, 0, 0, TAU); c.stroke();
      for (let i = 0; i < 4; i++) {
        const ph = (t * 0.45 + i * 0.27) % 1;
        const px = Math.sin(i * 2.3 + t * 0.8) * rx * 0.55;
        c.fillStyle = r2a(col, Math.sin(ph * PI) * 0.24);
        c.beginPath(); c.arc(px, -ph * 18 * k, Math.max(1.2, 2.2 * k * (1 - ph * 0.4)), 0, TAU); c.fill();
      }
      c.restore();
      return;
    }

    // E1..E4: scaling runic rings
    c.save();
    c.scale(1, 0.26);
    const ringAlpha = 0.24 + pv * 0.17;
    c.strokeStyle = r2a(col, ringAlpha);
    c.lineWidth = Math.max(1, (1.4 + pv * 0.45) * k);
    c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.stroke();

    if (pv >= 2) {
      c.strokeStyle = r2a(col2, ringAlpha * 0.88);
      c.lineWidth = Math.max(0.8, (1.0 + pv * 0.35) * k);
      c.setLineDash([10 * k, 6 * k, 2 * k, 6 * k]);
      c.lineDashOffset = -t * (28 + pv * 12) * k;
      c.beginPath(); c.arc(0, 0, rx * 0.78, 0, TAU); c.stroke();
      c.setLineDash([]);
    }
    if (pv >= 3) {
      const tickN = pv >= 4 ? 12 : 8;
      c.strokeStyle = r2a(col2, ringAlpha * 0.75);
      c.lineWidth = Math.max(0.8, 1.3 * k);
      for (let i = 0; i < tickN; i++) {
        const a = (i / tickN) * TAU + t * 0.7;
        c.beginPath();
        c.moveTo(Math.cos(a) * rx * 0.68, Math.sin(a) * rx * 0.68);
        c.lineTo(Math.cos(a) * rx * 0.94, Math.sin(a) * rx * 0.94);
        c.stroke();
      }
    }
    if (pv >= 4) {
      // E4: blazing Monarch inner star + counter-rotating domain seal
      c.strokeStyle = r2a("#ffd24a", 0.52 + Math.sin(t * 5) * 0.14);
      c.lineWidth = Math.max(0.9, 1.5 * k);
      c.beginPath();
      for (let i = 0; i <= 7; i++) {
        const a = (i * 3 / 7) * TAU - t * 0.55;
        const x = Math.cos(a) * rx * 0.72, y = Math.sin(a) * rx * 0.72;
        if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
      c.strokeStyle = r2a("#ffffff", 0.42);
      c.lineWidth = Math.max(0.7, 1.0 * k);
      c.beginPath(); c.arc(0, 0, rx * 1.12, 0, TAU); c.stroke();
    }
    c.restore();

    // Rising wisps & sparks scaled by evolution
    const wispN = 4 + pv * 3;
    for (let i = 0; i < wispN; i++) {
      const ph = (t * (0.62 + (i % 3) * 0.16) + i * 0.21) % 1;
      const a = i * (TAU / wispN) + t * (0.9 + pv * 0.25);
      const wx = Math.cos(a) * rx * (0.45 + 0.45 * (i % 2));
      const wy = Math.sin(a) * ry * 0.7 - ph * (24 + pv * 14) * k;
      const wc = (pv >= 4 && i % 3 === 0) ? orbCol(i) : (i % 2 ? col2 : col);
      const al = Math.sin(ph * PI) * (0.34 + pv * 0.12);
      c.fillStyle = r2a(wc, al);
      c.beginPath(); c.arc(wx, wy, Math.max(1.0, (1.4 + pv * 0.45) * k * (1 - ph * 0.5)), 0, TAU); c.fill();
    }
    if (pv >= 4 && Math.sin(t * 14) > 0.25) {
      drawBolt(c, -rx * 0.75, 0, rx * 0.75, -8 * k, "#ffd24a", 0.8 * k, 6 * k, 5, 0.52, Math.floor(t * 18));
    }
    c.restore();
  }

  /* ---------- Wing-Matched Particles (Rate Triples During Active Actions!) ---------- */
  function drawWingParticles(c, t, m, A, D, pv) {
    const wId = (D && D.wingId) || "";
    if (!wId) return;
    const k = (D && D.k) || 1;
    const acting = !!(m && m.act);
    const rateMul = acting ? 3 : 1;
    const isFront = !!(m && m.o && m.o.front);
    const baseCnt = (wId === "seraph" || wId === "monarch_bf" || wId === "phoenix") ? 6 : 5;
    const n = baseCnt * rateMul;
    const cx = (A.dx || 0) * k * 0.45 + (isFront ? 0 : -24 * k);
    const cy = -98 * k;
    const spreadX = (isFront ? 92 : 58) * k;
    const spreadY = 66 * k;

    c.save();
    for (let i = 0; i < n; i++) {
      const spd = (acting ? 1.35 : 0.65) + (i % 4) * 0.18;
      const ph = (t * spd + i * (1 / n) * 1.37) % 1;
      const side = (i % 2 === 0 ? -1 : 1);
      const lifeA = Math.sin(ph * PI);
      const drift = (acting ? 26 : 12) * k * ph;
      const px = cx + side * (16 * k + ((i * 37) % 100) / 100 * spreadX * 0.82) + Math.sin(ph * 5.2 + i * 1.9) * 14 * k;
      const py = cy + ((i * 53) % 100) / 100 * spreadY - spreadY * 0.45;

      if (wId === "gagak" || wId === "shadow" || wId === "fallen") {
        // Holographic Susanoo chakra feathers & drifting energy wisps
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = lifeA * (acting ? 0.88 : 0.56);
        c.translate(px, py + ph * 46 * k + drift * 0.3);
        c.rotate(Math.sin(t * 3.2 + i) * 0.9 + side * 0.5);
        const col = wId === "fallen" ? (i % 2 === 0 ? "#fde047" : "#c084fc") : (i % 3 === 0 ? "#e9d5ff" : "#a855f7");
        c.fillStyle = r2a(col, 0.52);
        c.strokeStyle = r2a("#ffffff", 0.65);
        c.lineWidth = Math.max(0.5, 0.7 * k);
        c.beginPath();
        c.moveTo(-5.2 * k, 0);
        c.quadraticCurveTo(0, -2.1 * k, 5.2 * k, 0);
        c.quadraticCurveTo(0, 1.6 * k, -5.2 * k, 0);
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
      } else if (wId === "phoenix") {
        // Rising blazing embers
        c.globalCompositeOperation = "lighter";
        const r = Math.max(1.2, (2.8 - ph * 1.6) * k);
        const col = i % 3 === 0 ? "#fff1a8" : (i % 2 ? "#ff9e32" : "#ff4520");
        c.fillStyle = r2a(col, lifeA * (acting ? 0.96 : 0.72));
        c.beginPath(); c.arc(px, py - ph * 64 * k - drift * 0.5, r, 0, TAU); c.fill();
      } else if (wId === "blade") {
        // Floating razor crystal shards
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = lifeA * (acting ? 0.92 : 0.65);
        c.translate(px + side * drift * 0.4, py - ph * 22 * k);
        c.rotate(t * 2.4 + i);
        c.fillStyle = i % 2 ? "#c2f0ff" : "#4cc3ff";
        c.beginPath();
        c.moveTo(0, -5 * k); c.lineTo(2.4 * k, 0); c.lineTo(0, 5 * k); c.lineTo(-2.4 * k, 0);
        c.closePath(); c.fill();
        c.restore();
      } else if (wId === "monarch_bf") {
        // Iridescent Monarch butterfly stardust
        c.globalCompositeOperation = "lighter";
        const col = SEVEN_FLAMES[(i + Math.floor(t * 2)) % 7];
        const r = Math.max(1.0, (2.4 + Math.sin(t * 9 + i) * 0.8) * k);
        c.fillStyle = r2a(col, lifeA * (acting ? 0.94 : 0.68));
        c.beginPath(); c.arc(px, py + Math.sin(ph * PI * 2 + i) * 18 * k - ph * 28 * k, r, 0, TAU); c.fill();
      } else if (wId === "dragon") {
        // Astral dragon sparks & violet embers
        c.globalCompositeOperation = "lighter";
        const col = i % 2 ? "#c494ff" : "#62d4ff";
        c.strokeStyle = r2a(col, lifeA * (acting ? 0.9 : 0.62));
        c.lineWidth = Math.max(0.9, 1.5 * k);
        const sx = px + side * drift * 0.35, sy = py - ph * 42 * k;
        c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - side * 5 * k, sy + 6 * k); c.stroke();
      } else if (wId === "seraph") {
        // Radiant gold motes & micro cross-stars
        c.globalCompositeOperation = "lighter";
        const sx = px, sy = py - ph * 38 * k - drift * 0.25;
        const r = Math.max(1.0, 2.6 * k * lifeA);
        c.fillStyle = r2a(i % 2 ? "#fff4bd" : "#ffd24a", lifeA * (acting ? 0.96 : 0.72));
        c.beginPath(); c.arc(sx, sy, r, 0, TAU); c.fill();
        if (i % 3 === 0) {
          c.strokeStyle = r2a("#ffffff", lifeA * 0.75);
          c.lineWidth = Math.max(0.6, 0.9 * k);
          c.beginPath();
          c.moveTo(sx - r * 2.2, sy); c.lineTo(sx + r * 2.2, sy);
          c.moveTo(sx, sy - r * 2.2); c.lineTo(sx, sy + r * 2.2);
          c.stroke();
        }
      }
    }
    c.restore();
  }

  /* ---------- Fluid Body Kinematics (breathing, weight shift, hover at E3-E4, squash & stretch!) ---------- */
  function applyFluidBody(c, t, m, A, D, pv, drawFn) {
    const k = (D && D.k) || 1;
    const act = m && m.act;
    const nowVT = (typeof RIG !== "undefined" && typeof RIG.vt === "function") ? RIG.vt() : ((m && m.t0 ? m.t0 : 0) + t * 1000);
    const actAge = act ? clamp((nowVT - (m.actT || nowVT)) / 1000, 0, 2.5) : 0;
    const actSpd = (m && m.spd) || 1;
    const isBattleMC = !!(typeof B !== "undefined" && B.on && B.P && m && m.cv === B.P.cv);
    const tryGhost = (tag) => {
      if (!isBattleMC || (m && m._inDrawBack) || typeof ghostSnap !== "function") return;
      const key = (m.actT || 0) + ":" + tag;
      if (m._lastGhostKey === key) return;
      m._lastGhostKey = key;
      ghostSnap(B.P);
    };

    // Subtle organic breathing & hip weight sway
    const breath = Math.sin(t * 2.65);
    const sway = Math.sin(t * 1.32);
    // High-evo hover drift (E3 gentle float, E4 sovereign hover!)
    const hoverAmp = pv >= 4 ? 7.5 : pv >= 3 ? 3.8 : 0;
    const hoverY = hoverAmp ? (-hoverAmp * 0.85 + Math.sin(t * 2.15) * hoverAmp * 0.55) * k : 0;

    let sx = 1.0 + breath * 0.014;
    let sy = 1.0 - breath * 0.018;
    let rot = sway * 0.022;
    let ox = sway * 2.2 * k;
    let oy = hoverY;

    // Action-driven squash & stretch + velocity lean
    if (act === "dash") {
      sx = 1.12; sy = 0.90; rot += 0.08;
      if (actAge * actSpd > 0.04) tryGhost("dash");
    } else if (act === "dodge") {
      sx = 0.92; sy = 1.09; rot -= 0.09;
      if (actAge * actSpd > 0.05) tryGhost("dodge");
    } else if (act === "a1" || act === "a2") {
      const pulse = Math.sin(clamp((actAge * actSpd) / 0.44, 0, 1) * PI);
      sx = 1.0 + pulse * 0.085; sy = 1.0 - pulse * 0.065; rot += pulse * 0.055;
    } else if (act === "a3" || act === "a4") {
      const pNorm = clamp((actAge * actSpd) / (act === "a4" ? 0.78 : 0.54), 0, 1);
      if (pNorm < 0.36) {
        // Anticipation crouch squash
        sx = 1.09; sy = 0.89; oy += 3 * k;
      } else if (pNorm < 0.62) {
        // Explosive extension stretch
        sx = 0.93; sy = 1.11; rot += 0.075;
        if (pNorm > 0.42) tryGhost(act);
      } else {
        // Follow-through settle
        const r = (1 - pNorm) / 0.38;
        sx = 1.0 + r * 0.06; sy = 1.0 - r * 0.05;
      }
    } else if (act === "skill" || act === "ult") {
      const pNorm = clamp((actAge * actSpd) / (act === "ult" ? 1.75 : 0.76), 0, 1);
      const pulse = Math.sin(pNorm * PI);
      sx = 0.95 + (1 - pulse) * 0.05; sy = 1.0 + pulse * 0.09; oy -= pulse * 5 * k;
      if (act === "skill" && pNorm > 0.32) tryGhost("skill");
    } else if (act === "hit" || act === "kd") {
      sx = 1.10; sy = 0.90; rot -= 0.09;
    }

    c.save();
    c.translate(ox, oy);
    c.rotate(rot);
    c.scale(sx, sy);
    drawFn();
    c.restore();
  }

  /* ---------- Exact Showcase Smoke Burst Helper ---------- */
  function burstSmoke(x, y, baseCol, count, litCol) {
    if (typeof fx !== "function") return;
    const n = count || 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + (Math.random() - 0.5) * 0.5;
      const sp = 0.8 + Math.random() * 1.9;
      fx({
        k: "smoke",
        x: x + Math.cos(a) * (8 + Math.random() * 14),
        y: y + Math.sin(a) * (6 + Math.random() * 12),
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp * 0.7 - 0.8,
        r0: 14 + Math.random() * 12,
        grow: 38 + Math.random() * 24,
        col: baseCol || "#140628",
        a: 0.55,
        lit: false,
        life: 520 + Math.random() * 220
      });
      if (litCol && i % 2 === 0) {
        fx({
          k: "smoke",
          x: x + Math.cos(a) * 10,
          y: y + Math.sin(a) * 10,
          vx: Math.cos(a) * sp * 0.75,
          vy: Math.sin(a) * sp * 0.5 - 0.6,
          r0: 10 + Math.random() * 8,
          grow: 28 + Math.random() * 18,
          col: litCol,
          a: 0.36,
          lit: true,
          life: 400 + Math.random() * 180
        });
      }
    }
  }

  /* ---------- Wrap RIG.DEFS.player (preserving all Noctis stats, gear, sets & avatars!) ---------- */
  if (typeof RIG !== "undefined" && RIG.DEFS && typeof RIG.DEFS.player === "function") {
    const _origPlayerDef = RIG.DEFS.player;
    RIG.DEFS.player = function(o) {
      const D = _origPlayerDef(o);
      if (!D) return D;
      const av = (typeof ST !== "undefined" && ST.av) || {};
      const we = (o && o.wevo != null) ? clamp(o.wevo, 0, 4) : getWevo();
      const pv = (o && o.evo != null) ? clamp(o.evo, 0, 4) : getPevo();
      const W = WEP_FX[we];
      D.blade = W.hit;
      D.orbs = 0; // Suppress old floating chest dots
      D.evo = pv;
      D.hairStyle = clamp(av.hair || 0, 0, HAIRS_PLUS.length - 1);
      D.hairStops = getHairStops(av.hairCol);
      D.eyeCols = getEyeCols(av.eye, D.pal && D.pal.eye);
      D.avAcc = av.avAcc || "none";
      const wingId = resolveWingId(av.wing, pv);
      D.wingId = wingId;
      D.wings = wingId;
      if (wingId && D.w < 330) D.w = 330;
      if (we >= 1) D.bloom = Math.max(D.bloom || 16, 16 + we * 4 + pv * 3);
      if (D.w < 240) D.w = 240;
      D.skipWingsInBody = true;
      D._wingsInBack = true;
      if (o && o.front) {
        D.drawBack = function(c, t, m, A, cf) {
          const dCfg = cf || D;
          const rim = (dCfg.pal && dCfg.pal.rim) || "#b56bff";
          drawFootAura(c, t, m, A, dCfg, W, pv);
          drawMcAuraBack(c, t, m, A, dCfg, W, pv);
          drawWingParticles(c, t, m, A, dCfg, pv);
          drawSevenFlameWheel(c, t, (dCfg && dCfg.k) || 1, A, m, dCfg);
          if (dCfg.wingId) {
            const br = Math.sin(t * 2) * 1.3;
            const shY = -150 + br * 0.5 + (A.dy || 0) * 0.3;
            m._inDrawBack = true;
            applyFluidBody(c, t, m, A, dCfg, pv, () => {
              drawCustomWingHalf(c, dCfg.wingId, -1, -12, shY + 12, t, 1, rim, false);
              drawCustomWingHalf(c, dCfg.wingId,  1,  12, shY + 12, t, 1, rim, false);
            });
            m._inDrawBack = false;
          }
        };
        D.draw = function(c, t, m, A, cf) {
          const dCfg = cf || D;
          applyFluidBody(c, t, m, A, dCfg, pv, () => FRONT_PLUS(c, t, m, A, dCfg));
        };
      } else {
        const _origDraw = D.draw;
        D.drawBack = function(c, t, m, A, cf) {
          const dCfg = cf || D;
          const k = (dCfg && dCfg.k) || 1;
          const rim = (dCfg.pal && dCfg.pal.rim) || "#b56bff";
          drawFootAura(c, t, m, A, dCfg, W, pv);
          drawMcAuraBack(c, t, m, A, dCfg, W, pv);
          drawWingParticles(c, t, m, A, dCfg, pv);
          drawSevenFlameWheel(c, t, k, A, m, dCfg);
          if (dCfg.wingId) {
            const rx = (m && m.J) ? (m.J.sB[0] - 4 * m.J.k) : (-6 * k);
            const ry = (m && m.J) ? (m.J.sB[1] - 4 * m.J.k) : (-142 * k + (A.dy || 0) * 0.35);
            m._inDrawBack = true;
            applyFluidBody(c, t, m, A, dCfg, pv, () => {
              drawCustomWingHalf(c, dCfg.wingId, -1, rx, ry, t, k, rim, true);
              drawCustomWingHalf(c, dCfg.wingId,  1, rx + 2 * k, ry + 2 * k, t, k, rim, true);
            });
            m._inDrawBack = false;
          }
        };
        D.draw = function(c, t, m, A, cf) {
          const dCfg = cf || D;
          applyFluidBody(c, t, m, A, dCfg, pv, () => _origDraw(c, t, m, A, cf));
        };
      }
      return D;
    };
  }

  /* ---------- Audio Engine Upgrades (orbFire, orbHit, orbSpawn, portalOpen, slowmoPulse + slow-mo pitch feel) ---------- */
  if (typeof SND !== "undefined") {
    const _osc = typeof osc === "function" ? osc : null;
    const _nz = typeof nz === "function" ? nz : null;
    const slPitch = () => {
      const s = (document.body.classList.contains("inbt") && window.__NOCTIS_SPD__) ? Math.min(window.__NOCTIS_SPD__, RIG.ts ? RIG.ts() : 1) : 1;
      return clamp(0.50 + 0.50 * clamp(s, 0.2, 1), 0.52, 1.0);
    };
    SND.orbFire = function(idx) {
      if (!_osc || !_nz) return;
      const pm = slPitch(), sc = [392,440,493.9,587.3,659.3,784,880][((idx||0)%7+7)%7] * pm;
      _osc({ f: sc, f2: sc * 1.42, d: 0.16 / pm, v: 0.11, type: "sine", rev: 0.35 });
      _osc({ f: sc * 1.5, f2: sc * 2.0, t: 0.015, d: 0.12 / pm, v: 0.05, type: "triangle" });
      _nz({ f: 2800 * pm, f2: 1400 * pm, d: 0.08 / pm, v: 0.06, q: 1.6 });
    };
    SND.orbHit = function(idx) {
      if (!_osc || !_nz) return;
      const pm = slPitch(), sc = [523.3,587.3,659.3,784,880,987.8,1174.7][((idx||0)%7+7)%7] * pm;
      _osc({ f: sc * 1.15, f2: sc * 0.62, d: 0.16 / pm, v: 0.13, type: "triangle", rev: 0.28 });
      _osc({ f: 175 * pm, f2: 58 * pm, d: 0.12 / pm, v: 0.12, type: "sine" });
      _nz({ ft: "highpass", f: 3200 * pm, f2: 900 * pm, d: 0.07 / pm, v: 0.09 });
    };
    SND.orbSpawn = function(idx) {
      if (!_osc) return;
      const pm = slPitch(), sc = [392,440,493.9,587.3,659.3,784,880][((idx||0)%7+7)%7] * pm;
      _osc({ f: sc * 0.75, f2: sc * 1.25, d: 0.24 / pm, v: 0.11, type: "sine", rev: 0.45 });
      _osc({ f: sc * 1.5, f2: sc * 2.0, t: 0.02, d: 0.2 / pm, v: 0.06, type: "triangle", rev: 0.4 });
    };
    SND.portalOpen = function() {
      if (!_osc || !_nz) return;
      const pm = slPitch();
      _osc({ f: 96 * pm, f2: 240 * pm, d: 0.42 / pm, v: 0.20, type: "sawtooth", lp: 680 * pm, rev: 0.55 });
      _osc({ f: 220 * pm, f2: 440 * pm, t: 0.05, d: 0.38 / pm, v: 0.10, type: "triangle", rev: 0.5 });
      _nz({ f: 320 * pm, f2: 2400 * pm, d: 0.45 / pm, v: 0.14, q: 2.2, rev: 0.45 });
    };
    SND.slowmoPulse = function() {
      if (!_osc || !_nz) return;
      _osc({ f: 165, f2: 36, d: 0.48, v: 0.30, type: "sine", rev: 0.4 });
      _osc({ f: 320, f2: 88, d: 0.38, v: 0.12, type: "triangle" });
      _nz({ ft: "lowpass", f: 1800, f2: 180, d: 0.42, v: 0.16 });
    };
    // Subtle weapon-specific slash timbre overlay
    const _sfxOrig = window.sfx;
    if (typeof _sfxOrig === "function") {
      window.sfx = function(name, ...args) {
        _sfxOrig(name, ...args);
        if (_osc && (name === "sl1" || name === "sl2" || name === "sl3" || name === "slF")) {
          const W = getWfx(), pm = slPitch() * W.pm;
          _osc({ f: (name === "slF" ? 720 : 1240) * pm, f2: 380 * pm, d: (name === "slF" ? 0.22 : 0.11) / slPitch(), v: 0.045, type: "triangle", rev: 0.22 });
        }
      };
    }
  }

  /* ---------- Target-aware orb routing ---------- */
  function orbTargetAlive(t) {
    if (!t || !B || !B.F) return false;
    if (t === B.F) return B.F.hp > 0;
    return t.hp > 0 && (B.objs || []).some(o => o === t);
  }
  function orbCombatTarget() {
    /* A damage callback can name its target explicitly; never keep a dead ref. */
    if (orbTargetAlive(B._hitTarget)) return B._hitTarget;
    /* If a selected object disappeared, recover to a living object, not boss. */
    if (B.targetObj) {
      const selected = (B.objs || []).find(o => o && o.id === B.targetObj && o.hp > 0);
      if (selected) return selected;
      const alive = (B.objs || []).filter(o => o && o.hp > 0);
      if (alive.length) return alive[0];
    }
    if (window.NOCTIS && NOCTIS.combat && typeof NOCTIS.combat.currentTarget === 'function') {
      const t = NOCTIS.combat.currentTarget();
      if (orbTargetAlive(t)) return t;
    }
    return B.F && B.F.hp > 0 ? B.F : null;
  }
  function orbTargetByRef(ref) {
    if (ref === 'boss') return B.F && B.F.hp > 0 ? B.F : null;
    if (!ref) return null;
    return (B.objs || []).find(o => o && o.id === ref && o.hp > 0) || null;
  }
  function orbTargetAnchor(sh) {
    const t = orbTargetByRef(sh.target);
    if (t && window.NOCTIS && NOCTIS.combat && typeof NOCTIS.combat.anchor === 'function') {
      const a = NOCTIS.combat.anchor(t);
      return { x: a.x, y: a.y, t };
    }
    return { x: sh.tx, y: sh.ty, t: null };
  }

  /* ---------- Fire 1 Orb Per Hit in Live Battle (ALL Evolutions!) ---------- */
  function fireNextOrb() {
    if (typeof B === "undefined" || !B.on || B.over || !B.F || B.F.hp <= 0) return;
    const orbTarget = orbCombatTarget();
    if (!orbTarget) return;
    const count = orbMax(getPevo());
    let idx = -1;
    for (let k = 0; k < count; k++) {
      const i = (ORB.cursor + k) % count;
      if (ORB.slots[i].state === "orbit") { idx = i; break; }
    }
    if (idx < 0) return;
    ORB.slots[idx].state = "empty";
    ORB.slots[idx].popT = 0;
    ORB.cursor = (idx + 1) % count;
    const wp = ORB.world[idx];
    const sx = (wp && wp.ok) ? wp.x : (B.P.x - 28);
    const sy = (wp && wp.ok) ? wp.y : (pcy() - 28);
    const orbRef = orbTarget === B.F ? 'boss' : orbTarget.id;
    const orbAnchor = window.NOCTIS && NOCTIS.combat && typeof NOCTIS.combat.anchor === 'function' ? NOCTIS.combat.anchor(orbTarget) : { x: B.F.x, y: fcy() };
    const tx = orbAnchor.x + (Math.random() - 0.5) * 20;
    const ty = orbAnchor.y + (Math.random() - 0.5) * 24;
    const side = idx % 2 === 0 ? -1 : 1;
    const cx = (sx + tx) * 0.5 + (Math.random() - 0.5) * 44;
    const cy = (sy + ty) * 0.5 + (55 + Math.random() * 55) * side - 24;
    const col = orbCol(idx);
    ORB.shots.push({ idx, col, sx, sy, cx, cy, tx, ty, target: orbRef, wave: B.wi, t: 0, dur: 0.30 + Math.random() * 0.05, trail: [{ x: sx, y: sy }] });
    if (typeof ring === "function") ring(sx, sy, 4, 24, col, 220, 1);
    if (typeof spark === "function") spark(sx, sy, col, 6, 4.5);
    // Color-matched lightning burst on hit (from orb socket + enemy spark!)
    if (typeof fx === "function") {
      fx({ k: "arcbolt", x0: sx, y0: sy, x1: B.P.x, y1: pcy() - 10, col, w: 1.9, jit: 11, segs: 6, life: 220 });
      fx({ k: "arcbolt", x0: tx - 38, y0: ty - 28, x1: tx + 38, y1: ty + 28, col, w: 2.0, jit: 13, segs: 7, life: 240 });
    }
    if (typeof sfx === "function") sfx("orbFire", idx);
    let remaining = 0;
    for (let i = 0; i < count; i++) {
      if (ORB.slots[i].state === "orbit" || ORB.slots[i].state === "spawn") remaining++;
    }
    if (remaining === 0 && !ORB.summon.active) {
      ORB.summon = { active: true, phase: "wait", t: 0, spawned: 0, open: 0, flash: 0 };
    }
  }
  ORB.fireNextOrb = fireNextOrb;

  /* ---------- Upgrade fxOne: Showcase Portal Rift, Tapered Crescent Arc, Smoke & Radial Lightning Bolts ---------- */
  if (typeof fxOne === "function") {
    const _fxOne = fxOne;
    fxOne = function(c, o, p) {
      const q = 1 - p;
      if (o && o.k === "smoke") {
        const dtScale = (typeof B !== "undefined" && B.ts != null ? B.ts : 1);
        o.x += (o.vx || 0) * dtScale;
        o.y += (o.vy || -0.7) * dtScale;
        const r = Math.max(2, (o.r0 || 20) + p * (o.grow || 42));
        c.save();
        c.globalCompositeOperation = o.lit ? "lighter" : "source-over";
        c.globalAlpha = clamp(Math.sin(p * PI) * (o.a || 0.52), 0, 1);
        const g = c.createRadialGradient(o.x, o.y, 1, o.x, o.y, r);
        g.addColorStop(0, r2a(o.col || "#140628", 1));
        g.addColorStop(0.55, r2a(o.col || "#140628", 0.42));
        g.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = g;
        c.beginPath(); c.arc(o.x, o.y, r, 0, TAU); c.fill();
        c.restore();
        return;
      }
      if (o && o.k === "portal") {
        // Exact showcase vertical dimensional rift (dark void core, double ellipses, flickering center bolt!)
        const open = Math.sin(clamp(p, 0, 1) * PI);
        const rx = Math.max(2, (o.rx || 26) * clamp(open * 1.4, 0, 1));
        const ry = Math.max(6, (o.ry || 92) * clamp(open * 1.35, 0, 1));
        const col = o.col || "#9d5bff";
        c.save();
        c.translate(o.x, o.y);
        c.globalCompositeOperation = "source-over";
        const pg = c.createRadialGradient(0, 0, 1, 0, 0, Math.max(6, ry));
        pg.addColorStop(0, "#020006");
        pg.addColorStop(0.55, r2a(col, 0.34 * open));
        pg.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = pg;
        c.beginPath(); c.ellipse(0, 0, rx * 2.2, ry * 1.18, 0, 0, TAU); c.fill();
        c.globalCompositeOperation = "lighter";
        c.strokeStyle = r2a(col, 0.92 * open);
        c.lineWidth = 2.6;
        c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.stroke();
        c.strokeStyle = "rgba(255,255,255," + clamp(0.86 * open, 0, 1) + ")";
        c.lineWidth = 1.0;
        c.beginPath(); c.ellipse(0, 0, rx * 0.84, ry * 0.9, 0, 0, TAU); c.stroke();
        if (Math.sin(p * 32) > -0.2) {
          drawBolt(c, 0, -ry, 0, ry, col, 1.8, 14, 7, 0.82 * open, Math.floor(p * 24) + 7);
        }
        c.restore();
        return;
      }
      if (o && o.k === "arc") {
        // Exact showcase razor-sharp tapered crescent arc slash (needle tips, thin glowing blade core + tip bolt!)
        const e = 1 - Math.pow(1 - Math.min(1, p * 2.8), 3);
        const a1 = o.a0 + (o.a1 - o.a0) * e;
        const a0 = o.a0 + (o.a1 - o.a0) * Math.max(0, e - 0.62 - p * 0.25);
        const rad = Math.max(2, o.r);
        const maxT = Math.max(2, Math.min(7.5, (o.w || 6) * 0.5)) * (0.35 + q * 0.65);
        const steps = 16;
        const col = o.col || getWfx().slash;
        const drawTaper = (thick, fillCol, al) => {
          const out = [], inn = [];
          for (let i = 0; i <= steps; i++) {
            const u = i / steps, ang = a0 + (a1 - a0) * u;
            const belly = Math.pow(Math.sin(u * PI), 0.72) * thick;
            out.push([Math.cos(ang) * (rad + belly * 0.58), Math.sin(ang) * (rad + belly * 0.58)]);
            inn.push([Math.cos(ang) * (rad - belly * 0.42), Math.sin(ang) * (rad - belly * 0.42)]);
          }
          c.beginPath(); c.moveTo(out[0][0], out[0][1]);
          for (let i = 1; i <= steps; i++) c.lineTo(out[i][0], out[i][1]);
          for (let i = steps; i >= 0; i--) c.lineTo(inn[i][0], inn[i][1]);
          c.closePath();
          c.fillStyle = (typeof fillCol === "string" && fillCol[0] === "#") ? r2a(fillCol, al) : fillCol;
          c.fill();
        };
        c.save();
        c.globalCompositeOperation = "lighter";
        c.translate(o.x, o.y);
        drawTaper(maxT * 2.4, col, q * 0.34);
        drawTaper(maxT * 1.15, col, q * 0.92);
        drawTaper(Math.max(1.0, maxT * 0.38), "rgba(255,255,255," + clamp(q, 0, 1) + ")", q);
        if (q > 0.25) {
          drawBolt(c, Math.cos(a0) * rad, Math.sin(a0) * rad, Math.cos(a1) * rad, Math.sin(a1) * rad, col, 1.05, 8, 5, q * 0.68, Math.floor((o.t0 || 1) + p * 8));
        }
        c.restore();
        return;
      }
      if (o && o.k === "arcbolt") {
        const seed = o.seed || ((o.t0 || 1) * 13 + (o.x0 || 0));
        const jit = (o.jit || 12) * (0.65 + p * 0.65);
        drawBolt(c, o.x0, o.y0, o.x1, o.y1, o.col || getWfx().bolt, (o.w || 2.0) * (0.45 + q * 0.8), jit, o.segs || 7, q * 0.96, seed);
        return;
      }
      if (o && o.k === "cut") {
        c.save();
        c.globalCompositeOperation = "lighter";
        const e = Math.min(1, p * 4.5);
        const l = o.len * (0.28 + 0.72 * e);
        const w = Math.max(1.2, (o.w || 3) * 1.15 * q);
        const col = o.col || getWfx().slash;
        c.translate(o.x, o.y); c.rotate(o.ang || 0);
        const g = c.createLinearGradient(-l * 0.5, 0, l * 0.5, 0);
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(0.5, r2a(col, q * 0.88));
        g.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(-l * 0.5, 0);
        c.quadraticCurveTo(0, -w * 2.1, l * 0.5, 0);
        c.quadraticCurveTo(0, w * 2.1, -l * 0.5, 0);
        c.closePath(); c.fill();
        const wg = c.createLinearGradient(-l * 0.48, 0, l * 0.48, 0);
        wg.addColorStop(0, "rgba(255,255,255,0)");
        wg.addColorStop(0.5, "rgba(255,255,255," + clamp(q * 0.98, 0, 1) + ")");
        wg.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = wg;
        c.beginPath();
        c.moveTo(-l * 0.48, 0);
        c.quadraticCurveTo(0, -w * 0.62, l * 0.48, 0);
        c.quadraticCurveTo(0, w * 0.62, -l * 0.48, 0);
        c.closePath(); c.fill();
        c.restore();
        return;
      }
      _fxOne(c, o, p);
    };
  }

  /* ---------- Hook doShadow & sqUse to Spawn Showcase Dimensional Summon Portals ---------- */
  if (typeof doShadow === "function") {
    const _doShadowPatch = doShadow;
    doShadow = function() {
      const wasOn = (typeof B !== "undefined" && B.S && B.S.on);
      const res = _doShadowPatch.apply(this, arguments);
      if (typeof B !== "undefined" && B.on && B.S && B.S.on && !wasOn) {
        const sx = B.S.x, sy = B.GY - 84;
        if (typeof sfx === "function") sfx("portalOpen");
        if (typeof fx === "function") {
          fx({ k: "portal", x: sx, y: sy, rx: 34, ry: 108, col: "#9d5bff", life: 1150 });
          fx({ k: "portal", x: sx, y: sy, rx: 18, ry: 82, col: "#ffd24a", life: 980 });
          fx({ k: "bolt", x: sx, y: B.GY, col: "#b26bff", life: 360 });
          fx({ k: "flash", col: "#9d5bff", a: 0.16, life: 180 });
        }
        if (typeof ring === "function") {
          ring(sx, B.GY, 10, 140, "#ffd24a", 540);
          ring(sx, sy, 8, 92, "#9d5bff", 460, 1);
        }
        burstSmoke(sx, sy, "#120526", 10, "#9d5bff");
      }
      return res;
    };
  }

  if (typeof sqUse === "function") {
    const _sqUsePatch = sqUse;
    sqUse = function(i, free) {
      const res = _sqUsePatch.apply(this, arguments);
      if (res && typeof B !== "undefined" && B.Q && B.Q[i]) {
        const Q = B.Q[i];
        const col = (typeof sqInfo === "function" ? sqInfo(Q.k).col : "#a98bff") || "#a98bff";
        const sx = Q.x, sy = B.GY - 78;
        if (typeof sfx === "function") sfx("portalOpen");
        if (typeof fx === "function") {
          fx({ k: "portal", x: sx, y: sy, rx: 28, ry: 96, col, life: 1000 });
          fx({ k: "portal", x: sx, y: sy, rx: 14, ry: 70, col: "#ffffff", life: 840 });
          fx({ k: "arcbolt", x0: sx, y0: sy - 90, x1: sx, y1: B.GY, col, w: 2.2, jit: 14, segs: 8, life: 300 });
        }
        if (typeof ring === "function") ring(sx, sy, 6, 84, col, 420, 1);
        burstSmoke(sx, sy, "#120526", 8, col);
      }
      return res;
    };
  }

  /* ---------- Hook enterGate, hit, btLoop & fxDraw for Live Orb Combat & Summon ---------- */
  if (typeof enterGate === "function") {
    const _enterGate = enterGate;
    enterGate = function(g) {
      ORB.reset();
      const out = _enterGate(g);
      if (typeof B !== "undefined" && B.on) B.bc = getWfx().hit;
      return out;
    };
  }

  if (typeof hit === "function") {
    const _hitPatch = hit;
    hit = function(base, o) {
      o = o || {};
      const fromOrb = !!o.fromOrb;
      if (!fromOrb && typeof B !== "undefined") {
        const W = getWfx();
        if (!o.col) o.col = W.hit;
        // Add crisp weapon-colored lightning flare on crits/finishers
        if ((o.kind === "fin" || o.kind === "u" || o.crit) && B.F) {
          fx({ k: "bolt", x: B.F.x + (Math.random() - 0.5) * 44, y: B.GY, col: W.bolt, life: 280 });
        }
      }
      const res = _hitPatch(base, o);
      if (!fromOrb) fireNextOrb();
      return res;
    };
  }

  let lastRealMs = performance.now();
  if (typeof btLoop === "function") {
    const _btLoopPatch = btLoop;
    btLoop = function(ts) {
      if (typeof B !== "undefined" && B.on && !B.paused && !B.over) {
        const rawDt = Math.min(0.05, Math.max(0, (ts - lastRealMs) / 1000));
        lastRealMs = ts;
        const simDt = rawDt * (B.ts || 1);
        B.bc = getWfx().hit;
        // Update summon portal state machine
        if (ORB.summon.flash > 0) ORB.summon.flash = Math.max(0, ORB.summon.flash - simDt * 2.2);
        for (let i = 0; i < 7; i++) {
          if (ORB.slots[i].state === "spawn") {
            ORB.slots[i].popT += simDt / 0.24;
            if (ORB.slots[i].popT >= 1) { ORB.slots[i].state = "orbit"; ORB.slots[i].popT = 1; }
          }
        }
        const count = orbMax(getPevo());
        if (ORB.summon.active) {
          const S = ORB.summon;
          S.t += simDt;
          const pcx = ORB.center.ok ? ORB.center.x : (B.P.x - 28);
          const pcyV = ORB.center.ok ? ORB.center.y : (pcy() - 28);
          if (S.phase === "wait") {
            if (S.t >= 0.42) {
              S.phase = "open"; S.t = 0;
              if (typeof sfx === "function") sfx("portalOpen");
              if (typeof ring === "function") {
                ring(pcx, pcyV, 12, 118, "#ffd24a", 460, 1);
                ring(pcx, pcyV, 6, 86, "#9d5bff", 380, 1);
              }
              if (typeof fx === "function") {
                fx({ k: "portal", x: pcx, y: pcyV, rx: 32, ry: 96, col: "#9d5bff", life: 1300 });
                fx({ k: "portal", x: pcx, y: pcyV, rx: 18, ry: 74, col: "#ffd24a", life: 1120 });
                fx({ k: "flash", col: "#9d5bff", a: 0.14, life: 180 });
              }
              burstSmoke(pcx, pcyV, "#140628", 10, "#ffd24a");
            }
          } else if (S.phase === "open") {
            S.open = clamp(S.t / 0.34, 0, 1);
            if (Math.random() < 0.55 && typeof fx === "function") {
              const a = Math.random() * TAU, d = 40 + Math.random() * 44;
              fx({ k: "p", x: pcx + Math.cos(a) * d, y: pcyV + Math.sin(a) * d, vx: -Math.cos(a) * 4.4, vy: -Math.sin(a) * 4.4, g: 0, r: 1.9, col: orbCol(Math.floor(Math.random() * count)), life: 280 });
            }
            if (Math.random() < 0.12 && typeof fx === "function") {
              fx({ k: "arcbolt", x0: pcx, y0: pcyV - 74, x1: pcx, y1: pcyV + 74, col: "#ffd24a", w: 1.7, jit: 12, segs: 6, life: 180 });
            }
            if (S.t >= 0.36) { S.phase = "spawn"; S.t = 0; S.spawned = 0; }
          } else if (S.phase === "spawn") {
            S.open = 1;
            while (S.spawned < count && S.t >= S.spawned * 0.11) {
              const bi = S.spawned++;
              const col = orbCol(bi);
              ORB.slots[bi].state = "spawn";
              ORB.slots[bi].popT = 0;
              if (typeof sfx === "function") sfx("orbSpawn", bi);
              if (typeof ring === "function") ring(pcx, pcyV, 6, 48, col, 260, 1);
              if (typeof spark === "function") spark(pcx, pcyV, col, 8, 5.5);
              if (typeof fx === "function") {
                const a = Math.random() * TAU;
                fx({ k: "arcbolt", x0: pcx, y0: pcyV, x1: pcx + Math.cos(a) * 46, y1: pcyV + Math.sin(a) * 46, col, w: 1.8, jit: 10, segs: 5, life: 200 });
              }
              burstSmoke(pcx, pcyV, "#140628", 2, col);
            }
            if (S.spawned >= count && S.t >= count * 0.11 + 0.22) { S.phase = "close"; S.t = 0; S.flash = 1; }
          } else if (S.phase === "close") {
            S.open = clamp(1 - S.t / 0.28, 0, 1);
            if (S.t >= 0.28) {
              S.active = false; S.phase = "idle"; S.open = 0; S.t = 0; S.spawned = 0;
              ORB.cursor = 0;
            }
          }
        }
        // Advance flying orb projectiles on simDt
        for (let i = ORB.shots.length - 1; i >= 0; i--) {
          const sh = ORB.shots[i];
          sh.t += simDt;
          const u = clamp(sh.t / sh.dur, 0, 1);
          const live = orbTargetAnchor(sh);
          const liveTx = live.x, liveTy = live.y, liveTarget = live.t;
          const inv = 1 - u, ease = u * u * (3 - 2 * u);
          const x = inv * inv * sh.sx + 2 * inv * ease * sh.cx + ease * ease * liveTx;
          const y = inv * inv * sh.sy + 2 * inv * ease * sh.cy + ease * ease * liveTy;
          sh.trail.push({ x, y });
          if (sh.trail.length > 14) sh.trail.shift();
          if (u >= 1) {
            ORB.shots.splice(i, 1);
            if (liveTarget && liveTarget.hp > 0 && !B.over && (sh.wave == null || sh.wave === B.wi)) {
              if (typeof sfx === "function") sfx("orbHit", sh.idx);
              if (typeof ring === "function") ring(liveTx, liveTy, 8, 68, sh.col, 300, 1);
              if (typeof spark === "function") spark(liveTx, liveTy, sh.col, 14, 7);
              // Explosive color-matched lightning strike & radial arcs when the orb detonates!
              if (typeof fx === "function") {
                fx({ k: "bolt", x: liveTx, y: B.GY, col: sh.col, life: 280 });
                for (let b = 0; b < 3; b++) {
                  const ba = (b / 3) * TAU + Math.random() * 0.8;
                  const bl = 44 + Math.random() * 34;
                  fx({ k: "arcbolt", x0: liveTx, y0: liveTy, x1: liveTx + Math.cos(ba) * bl, y1: liveTy + Math.sin(ba) * bl, col: sh.col, w: 2.2, jit: 12, segs: 6, life: 260, seed: Math.random() * 999 });
                }
                fx({ k: "arcbolt", x0: liveTx, y0: liveTy, x1: liveTx + (Math.random() - 0.5) * 36, y1: B.GY, col: sh.col, w: 2.0, jit: 11, segs: 6, life: 240, seed: Math.random() * 999 });
                fx({ k: "flash", col: sh.col, a: 0.14, life: 130 });
              }
              if (typeof hit === "function") {
                const orbHitOpt = liveTarget === B.F ? { toBoss: true, target: 'boss' } : { target: liveTarget.id };
                hit(pBase() * 0.42, Object.assign({ kind: "s", col: sh.col, noCombo: true, fromOrb: true }, orbHitOpt));
              }
            }
          }
        }
      } else {
        lastRealMs = ts;
      }
      _btLoopPatch(ts);
    };
  }

  /* ---------- Render Flying 3D Orb Projectiles & Comet Ribbons on Battle FX Layer ---------- */
  if (typeof fxDraw === "function") {
    const _fxDrawPatch = fxDraw;
    fxDraw = function() {
      _fxDrawPatch();
      if (!B || !B.fxc || !ORB.shots.length) return;
      const c = B.fxc;
      for (let i = 0; i < ORB.shots.length; i++) {
        const sh = ORB.shots[i], tr = sh.trail;
        if (tr.length > 1) {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.lineCap = "round";
          for (let j = 1; j < tr.length; j++) {
            const p0 = tr[j - 1], p1 = tr[j], f = j / tr.length;
            c.strokeStyle = r2a(sh.col, f * 0.88);
            c.lineWidth = Math.max(1.2, 10 * f);
            c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();
            c.strokeStyle = "rgba(255,255,255," + clamp(f * 0.72, 0, 1) + ")";
            c.lineWidth = Math.max(0.6, 3.4 * f);
            c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();
          }
          c.restore();
        }
        const cur = tr[tr.length - 1];
        if (!cur) continue;
        const r = 8.8;
        c.save();
        c.translate(cur.x, cur.y);
        c.globalCompositeOperation = "lighter";
        const ag = c.createRadialGradient(0, 0, 1.5, 0, 0, r * 2.5);
        ag.addColorStop(0, r2a(sh.col, 0.94)); ag.addColorStop(0.5, r2a(sh.col, 0.36)); ag.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = ag; c.beginPath(); c.arc(0, 0, r * 2.5, 0, TAU); c.fill();
        c.globalCompositeOperation = "source-over";
        const sg = c.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
        sg.addColorStop(0, "#fff"); sg.addColorStop(0.32, sh.col); sg.addColorStop(1, "#080212");
        c.fillStyle = sg; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
        c.fillStyle = "rgba(255,255,255,0.95)";
        c.beginPath(); c.arc(-r * 0.32, -r * 0.32, r * 0.26, 0, TAU); c.fill();
        c.restore();
      }
    };
  }

  /* Debug/cheat & tempo panels removed for production build */

  /* ---------- Side-by-Side Foldable Avatar Customizer View ---------- */
  if (typeof VIEWS !== "undefined" && typeof VIEWS.avatar === "function") {
    let AV_OPEN_SEC = ""; // Keeps sections folded by default, remembers user's active drawer
    const EVO_LABELS = ["Samar (6%)", "Redup (20%)", "Muncul (44%)", "Terang (72%)", "Penuh (100%)"];
    const _skinSw = ["#f2d8c6","#e6cbb8","#d2a98c","#a97a5a","#7a5238","#c9c9d6"];
    const _outSw  = ["#1e2336","#0d0f16","#2a1240","#3a0a14","#123030","#3a3a46","#1c2a44","#3b2a10"];
    const _auraSw = ["auto","#3fb6ff","#b26bff","#ff3355","#ffcc33","#46f0a0","#ff4da6","#ffffff"];

    VIEWS.avatar = function() {
      const av = (ST.av = ST.av || {});
      const pv = getPevo();
      const cnt = (typeof SLOTS !== "undefined" ? SLOTS.filter(([s]) => ST.eq[s]).length : 0);
      const curHairIdx = clamp(av.hair || 0, 0, HAIRS_PLUS.length - 1);
      const curHairP = HAIR_PRESETS.find(x => x.id === av.hairCol) || { n: "Kustom" };
      const curEyeP = EYE_PRESETS.find(x => x.id === av.eye) || { n: "Auto (Evo)" };
      const curAccP = ACC_PRESETS.find(x => x.id === (av.avAcc || "none")) || ACC_PRESETS[0];
      const curWingP = WING_PRESETS.find(x => x.id === (av.wing || "auto")) || WING_PRESETS[0];

      const mkSw = (k, list) => "<div class='sw'>" + list.map(c =>
        "<button data-av='" + k + "' data-v='" + c + "' class='" + (av[k] === c ? "on" : "") + "' style='background:" + (c === "auto" ? "conic-gradient(#3fb6ff,#b26bff,#ffcc33,#3fb6ff)" : c) + "'>" + (c === "auto" ? "A" : "") + "</button>"
      ).join("") + "</div>";

      const accBox = (id, title, badge, body, extraOpen) =>
        "<details class='av2-acc' data-avsec='" + id + "'" + ((extraOpen || AV_OPEN_SEC === id) ? " open" : "") + ">" +
          "<summary><span>" + title + "</span><span><em>" + badge + "</em><span class='av2-car'>&#9654;</span></span></summary>" +
          "<div class='av2-body'>" + body + "</div>" +
        "</details>";

      const hairHtml = "<div class='av2-chips'>" + HAIRS_PLUS.map((n, i) =>
        "<button data-av='hair' data-v='" + i + "' class='" + (curHairIdx === i ? "on" : "") + "'>" + (i + 1) + ". " + n + "</button>"
      ).join("") + "</div>";

      const hairColHtml = "<div class='av2-grad'>" + HAIR_PRESETS.map(p =>
        "<button data-av='hairCol' data-v='" + p.id + "' class='" + (av.hairCol === p.id ? "on" : "") + "'>" +
          "<i style='background:linear-gradient(90deg," + p.stops.join(",") + ")'></i>" +
          "<span>" + p.n + " (" + p.stops.length + "w)</span>" +
        "</button>"
      ).join("") + "</div>";

      const eyeHtml = "<div class='av2-chips'>" + EYE_PRESETS.map(p =>
        "<button data-av='eye' data-v='" + p.id + "' class='" + ((av.eye || "auto") === p.id ? "on" : "") + "'>" +
          "<span class='av2-eye'><i style='background:" + p.l + "'></i><i style='background:" + p.r + "'></i></span>" +
          "<span>" + p.n + "</span>" +
        "</button>"
      ).join("") + "</div>";

      const accHtml = "<div class='av2-chips'>" + ACC_PRESETS.map(p =>
        "<button data-av='avAcc' data-v='" + p.id + "' class='" + ((av.avAcc || "none") === p.id ? "on" : "") + "'>" + p.n + "</button>"
      ).join("") + "</div>";

      const wingHtml = "<div class='av2-chips'>" + WING_PRESETS.map(p =>
        "<button data-av='wing' data-v='" + p.id + "' class='" + ((av.wing || "auto") === p.id ? "on" : "") + "'>" + p.n + "</button>"
      ).join("") + "</div>";

      const baseHtml = "<div class='av2-subopt'>" +
        "<div class='avopt'><span>Kulit</span>" + mkSw("skin", _skinSw) + "</div>" +
        "<div class='avopt'><span>Pakaian</span>" + mkSw("outfit", _outSw) + "</div>" +
        "<div class='avopt'><span>Aura</span>" + mkSw("aura", _auraSw) + "</div>" +
      "</div>";

      const slotsHtml = typeof SLOTS !== "undefined"
        ? "<div class='slots'>" + SLOTS.map(([s, l, ic]) => {
            const id = ST.eq[s], it = id && ITEMS[id];
            return "<button class='slt " + (id ? "f" : "") + "' data-slot='" + s + "' style='--rc:" + (it ? RC[it.r] : "#2a3550") + "'>" +
              ico(it ? it.icon : ic, it ? RC[it.r] : "#33405e") + "<small>" + l + "</small>" + (it ? "<b>" + it.n + "</b>" : "<b class='muted'>Kosong</b>") + "</button>";
          }).join("") + "</div>"
        : "";

      const setsHtml = typeof SETS !== "undefined"
        ? "<div class='sets'>" + SETS.map(s => {
            const n = setCnt(s);
            return "<div class='setc " + (n >= 2 ? "on" : "") + "' style='--sc:" + s.col + "'><b>" + s.n + " <em>" + n + "/" + s.items.length + "</em></b>" +
              "<div class='setit'>" + s.items.map(id => "<span class='" + (isEq(id) ? "on" : "") + "' title='" + ITEMS[id].n + "'>" + ico(ITEMS[id].icon, isEq(id) ? RC[ITEMS[id].r] : "#33405e") + "</span>").join("") + "</div>" +
              "<small>" + Object.entries(s.b).map(([t, b]) => "<i class='" + (n >= +t ? "on" : "") + "'>" + t + ": " + Object.entries(b).map(([k, v]) => k + "+" + v).join(" ") + "</i>").join("") + "</small><small style='color:" + (n >= 4 ? s.col : "#55627a") + "'>" + s.e4 + "</small></div>";
          }).join("") + "</div>"
        : "";

      const hasPet = !!(ST.pet && ST.pets && ST.pets[ST.pet]);
      const presets = Array.isArray(ST.avPresets) ? ST.avPresets : (ST.avPresets = [null, null, null]);
      const presetHtml = "<div class='av2-presets'>" + [0, 1, 2].map(idx => {
        const pr = presets[idx];
        const label = pr ? ("Preset " + (idx + 1)) : ("Kosong " + (idx + 1));
        return "<div class='av2-pslot " + (pr ? "filled" : "") + "'>" +
          "<button type='button' class='av2-pload' data-avload='" + idx + "' title='" + (pr ? "Muat tampilan " + (idx + 1) : "Slot kosong") + "'>" + label + "</button>" +
          "<button type='button' class='av2-psave' data-avsave='" + idx + "' title='Simpan tampilan saat ini'>&#128190;</button>" +
        "</div>";
      }).join("") + "</div>";

      const inner =
        "<div class='av2-wrap'>" +
          "<div class='av2-top'>" +
            "<div class='avst'><div class='avbg'></div>" +
              "<canvas class='avp" + (hasPet ? " has-pet" : "") + "' data-rig='player' data-front='1' data-rigtap='1'></canvas>" +
              (hasPet ? "<canvas class='avpet " + (PETS[ST.pet].fly ? "fly" : "") + "' data-rig='" + ST.pet + "'></canvas>" : "") +
              "<div class='avinf'><b>" + (window.NOCTIS ? NOCTIS.escHtml(ST.name) : ST.name) + "</b><small>" + jobName() + " &bull; KT " + fmt(power()) + "</small><small>" + cnt + "/12 SLOT &bull; E" + pv + "</small></div>" +
            "</div>" +
            "<div class='av2-side'>" +
              "<div class='av2-bar'><b>KUSTOMISASI MC</b><div class='av2-acts'><button class='btn sm' id='avRand'>ACAK</button><button class='btn sm gold' id='avDef'>DEFAULT</button></div></div>" +
              presetHtml +
              accBox("hair", "Model Rambut", HAIRS_PLUS[curHairIdx], hairHtml) +
              accBox("hairCol", "Warna Rambut", curHairP.n, hairColHtml) +
              accBox("eye", "Warna Mata", curEyeP.n, eyeHtml) +
              accBox("acc", "Aksesoris", curAccP.n, accHtml) +
              accBox("wing", "Sayap", curWingP.n, wingHtml) +
              accBox("base", "Kulit / Baju / Aura", "Atur", baseHtml) +
              "<div class='av2-evo-note'>Lingkaran sihir punggung: <b>E" + pv + " &mdash; " + EVO_LABELS[pv] + "</b>. Makin tinggi evolusi, makin terang &amp; tajam!</div>" +
            "</div>" +
          "</div>" +
          "<div class='av2-below'>" +
            accBox("slots", "Perlengkapan (" + cnt + "/12)", "Buka", slotsHtml) +
            accBox("sets", "Set Bonus", "Info", setsHtml) +
          "</div>" +
        "</div>";

      return W("AVATAR", inner);
    };

    BIND.avatar = function() {
      document.querySelectorAll("details[data-avsec]").forEach(d => {
        d.addEventListener("toggle", () => {
          if (d.open) {
            AV_OPEN_SEC = d.dataset.avsec;
            document.querySelectorAll("details[data-avsec]").forEach(o => { if (o !== d) o.open = false; });
          } else if (AV_OPEN_SEC === d.dataset.avsec) {
            AV_OPEN_SEC = "";
          }
        });
      });
      document.querySelectorAll("[data-av]").forEach(b => b.onclick = () => {
        const k = b.dataset.av;
        ST.av[k] = k === "hair" ? +b.dataset.v : b.dataset.v;
        if (typeof sfx === "function") sfx("click");
        if (typeof save === "function") save();
        render();
      });
      document.querySelectorAll("[data-avsave]").forEach(b => b.onclick = () => {
        const idx = +b.dataset.avsave;
        const av = ST.av || {};
        ST.avPresets = Array.isArray(ST.avPresets) ? ST.avPresets : [null, null, null];
        ST.avPresets[idx] = {
          hair: av.hair || 0,
          hairCol: av.hairCol || "noctis",
          eye: av.eye || "auto",
          avAcc: av.avAcc || "none",
          wing: av.wing || "auto",
          skin: av.skin || "#e6cbb8",
          outfit: av.outfit || "#1e2336",
          aura: av.aura || "auto"
        };
        if (typeof sfx === "function") sfx("n_success");
        if (typeof notify === "function") notify("success", "PRESET " + (idx + 1), "Tampilan karakter tersimpan.");
        if (typeof save === "function") save();
        render();
      });
      document.querySelectorAll("[data-avload]").forEach(b => b.onclick = () => {
        const idx = +b.dataset.avload;
        const pr = Array.isArray(ST.avPresets) ? ST.avPresets[idx] : null;
        if (!pr) {
          if (typeof sfx === "function") sfx("denied");
          if (typeof notify === "function") notify("warn", "PRESET " + (idx + 1), "Slot masih kosong. Klik tombol simpan dulu.");
          return;
        }
        Object.assign(ST.av, pr);
        if (typeof sfx === "function") sfx("click");
        if (typeof notify === "function") notify("success", "PRESET " + (idx + 1), "Tampilan dimuat.");
        if (typeof save === "function") save();
        render();
      });
      document.querySelectorAll("[data-slot]").forEach(b => b.onclick = () => {
        if (typeof sfx === "function") sfx("open");
        if (typeof slotPick === "function") slotPick(b.dataset.slot);
      });
      const defB = document.getElementById("avDef");
      if (defB) defB.onclick = () => {
        Object.assign(ST.av, { hair: 0, hairCol: "noctis", eye: "auto", avAcc: "none", wing: "auto", skin: "#e6cbb8", outfit: "#1e2336", aura: "auto" });
        if (typeof sfx === "function") sfx("n_success");
        if (typeof notify === "function") notify("success", "AVATAR", "Tampilan kembali ke default Kang Do-yun.");
        if (typeof save === "function") save();
        render();
      };
      const rndB = document.getElementById("avRand");
      if (rndB) rndB.onclick = () => {
        const pick = a => a[Math.floor(Math.random() * a.length)];
        Object.assign(ST.av, {
          hair: Math.floor(Math.random() * HAIRS_PLUS.length),
          hairCol: pick(HAIR_PRESETS).id,
          eye: pick(EYE_PRESETS).id,
          avAcc: pick(ACC_PRESETS).id,
          wing: pick(WING_PRESETS.filter(w => w.id !== "none")).id
        });
        if (typeof sfx === "function") sfx("click");
        if (typeof save === "function") save();
        render();
      };
    };
  }

  window.__NOCTIS_SPD__ = 1;
})();
;
