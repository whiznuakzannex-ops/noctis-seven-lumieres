/* =====================================================================
   NOCTIS v5.24 — MULTI SAVE SLOTS (6 MANUAL + 1 AUTO SAVE), DOWNLOADS & EXIT GUARD
   ===================================================================== */
(function initNoctisSaveSlots() {
  'use strict';

  var SLOT_COUNT = 6;
  var SLOTS_KEY = 'noctis_save_slots_v1';
  var AUTO_KEY = 'noctis_autosave_v1';
  var AUTO_CFG_KEY = 'noctis_autosave_enabled';
  var AUTO_INTERVAL_MS = 45000;

  function isAutoEnabled() {
    try {
      var v = localStorage.getItem(AUTO_CFG_KEY);
      return v === null ? true : v === '1';
    } catch (_) {
      return true;
    }
  }

  function setAutoEnabled(on) {
    try {
      localStorage.setItem(AUTO_CFG_KEY, on ? '1' : '0');
    } catch (_) {}
  }

  function readSlots() {
    try {
      var raw = localStorage.getItem(SLOTS_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) arr = [];
      var out = [];
      for (var i = 0; i < SLOT_COUNT; i++) {
        var entry = arr[i];
        out.push(entry && typeof entry === 'object' && typeof entry.data === 'string' ? entry : null);
      }
      return out;
    } catch (_) {
      return new Array(SLOT_COUNT).fill(null);
    }
  }

  function writeSlots(arr) {
    try {
      localStorage.setItem(SLOTS_KEY, JSON.stringify(arr));
      return true;
    } catch (e) {
      if (window.NOCTIS) NOCTIS.logError('saveSlots:write', e);
      return false;
    }
  }

  function readAuto() {
    try {
      var raw = localStorage.getItem(AUTO_KEY);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      return obj && typeof obj === 'object' && typeof obj.data === 'string' ? obj : null;
    } catch (_) {
      return null;
    }
  }

  function rankLabel(st) {
    try {
      if (typeof RK !== 'undefined' && Array.isArray(RK) && RK[st.hr || 0]) {
        return RK[st.hr || 0].k || 'E';
      }
    } catch (_) {}
    return 'E';
  }

  function snapshotMeta(st) {
    return {
      at: Date.now(),
      name: String(st.name || 'KANG DO-YUN').slice(0, 28),
      lv: Number(st.lv) || 1,
      rank: rankLabel(st),
      gold: Math.max(0, Math.round(Number(st.gold) || 0)),
      gem: Math.max(0, Math.round(Number(st.gem) || 0))
    };
  }

  function encodeCurrentState() {
    if (typeof ST === 'undefined' || !ST || !window.NOCTIS || typeof NOCTIS.encodeSave !== 'function') {
      return null;
    }
    var encoded = NOCTIS.encodeSave(ST);
    if (!encoded) return null;
    return {
      meta: snapshotMeta(ST),
      data: encoded
    };
  }

  function saveAuto(silent) {
    if (!isAutoEnabled()) return false;
    if (typeof ST === 'undefined' || !ST || !ST.lv) return false;
    var snap = encodeCurrentState();
    if (!snap) return false;
    try {
      localStorage.setItem(AUTO_KEY, JSON.stringify(snap));
      if (typeof save === 'function') save();
      if (!silent && typeof notify === 'function') {
        notify('info', 'AUTO SAVE', 'Progres otomatis disimpan.');
      }
      refreshSlotUI();
      return true;
    } catch (e) {
      if (window.NOCTIS) NOCTIS.logError('autoSave', e);
      return false;
    }
  }

  function saveToSlot(idx) {
    if (idx < 0 || idx >= SLOT_COUNT) return false;
    var snap = encodeCurrentState();
    if (!snap) {
      if (typeof notify === 'function') notify('error', 'GAGAL SIMPAN', 'Data progres belum siap.');
      return false;
    }
    var slots = readSlots();
    var hadPrev = !!slots[idx];
    var doWrite = function() {
      slots[idx] = snap;
      if (writeSlots(slots)) {
        try { if (typeof sfx === 'function') sfx('equip'); } catch (_) {}
        if (typeof notify === 'function') {
          notify('success', 'SLOT ' + (idx + 1) + ' TERSIMPAN', snap.meta.name + ' • Lv.' + snap.meta.lv);
        }
        refreshSlotUI();
      } else if (typeof notify === 'function') {
        notify('error', 'PENYIMPANAN PENUH', 'Tidak dapat menulis ke Slot ' + (idx + 1) + '.');
      }
    };
    if (hadPrev && typeof confirmBox === 'function') {
      confirmBox('TIMPA SLOT ' + (idx + 1), 'Progres lama di Slot ' + (idx + 1) + ' akan diganti dengan progres sekarang. Lanjutkan?', doWrite, 'TIMPA');
    } else {
      doWrite();
    }
    return true;
  }

  function applyLoadedData(encoded, label) {
    if (typeof B !== 'undefined' && B.on) {
      if (typeof notify === 'function') notify('warn', 'SEDANG BATTLE', 'Selesaikan atau kabur dari battle dulu.');
      return;
    }
    try {
      var decoded = NOCTIS.decodeSave(encoded);
      if (!decoded || !decoded.base || !decoded.lv) throw new Error('Data save tidak valid');
      var migrated = typeof DEF === 'function' ? NOCTIS.migrateSave(decoded, DEF()) : decoded;
      Object.keys(ST).forEach(function(k) { delete ST[k]; });
      Object.assign(ST, migrated);
      if (typeof save === 'function') save();
      try { if (typeof applyOrient === 'function') applyOrient(false); } catch (_) {}
      try { if (typeof sfx === 'function') sfx('arise'); } catch (_) {}
      if (typeof notify === 'function') {
        notify('success', label + ' DIMUAT', (ST.name || 'Hunter') + ' • Lv.' + (ST.lv || 1));
      }
      if (typeof render === 'function') render(true);
    } catch (e) {
      if (window.NOCTIS) NOCTIS.logError('loadSlot', e);
      if (typeof notify === 'function') notify('error', 'GAGAL MEMUAT', 'File save rusak atau tidak kompatibel.');
    }
  }

  function loadSlot(idx) {
    var entry = readSlots()[idx];
    if (!entry) return;
    var doLoad = function() { applyLoadedData(entry.data, 'SLOT ' + (idx + 1)); };
    if (typeof confirmBox === 'function') {
      confirmBox('MUAT SLOT ' + (idx + 1), 'Progres aktif akan diganti dengan data Slot ' + (idx + 1) + ' (' + esc(entry.meta.name) + ' • Lv.' + entry.meta.lv + '). Lanjutkan?', doLoad, 'MUAT');
    } else {
      doLoad();
    }
  }

  function loadAuto() {
    var entry = readAuto();
    if (!entry) return;
    var doLoad = function() { applyLoadedData(entry.data, 'AUTO SAVE'); };
    if (typeof confirmBox === 'function') {
      confirmBox('MUAT AUTO SAVE', 'Progres aktif akan diganti dengan data Auto Save (' + esc(entry.meta.name) + ' • Lv.' + entry.meta.lv + '). Lanjutkan?', doLoad, 'MUAT');
    } else {
      doLoad();
    }
  }

  function deleteSlot(idx) {
    var slots = readSlots();
    if (!slots[idx]) return;
    var doDel = function() {
      slots[idx] = null;
      writeSlots(slots);
      try { if (typeof sfx === 'function') sfx('close'); } catch (_) {}
      if (typeof notify === 'function') notify('info', 'SLOT DIHAPUS', 'Slot ' + (idx + 1) + ' telah dikosongkan.');
      refreshSlotUI();
    };
    if (typeof confirmBox === 'function') {
      confirmBox('HAPUS SLOT ' + (idx + 1), 'Data di Slot ' + (idx + 1) + ' akan dihapus. Lanjutkan?', function() {
        setTimeout(function() {
          confirmBox('KONFIRMASI AKHIR', 'Penghapusan Slot ' + (idx + 1) + ' permanen dan tidak bisa dibatalkan. Yakin?', doDel, 'YA, HAPUS');
        }, 120);
      }, 'LANJUT');
    } else {
      doDel();
    }
  }

  function esc(v) {
    if (window.NOCTIS && typeof NOCTIS.escHtml === 'function') return NOCTIS.escHtml(String(v || ''));
    return String(v || '').replace(/[&<>"']/g, function(c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function fmtNum(n) {
    try { if (typeof fmt === 'function') return fmt(n); } catch (_) {}
    return String(Math.round(Number(n) || 0));
  }

  function fmtTime(ts) {
    if (!ts) return '-';
    var d = new Date(ts);
    var p = function(n) { return n < 10 ? '0' + n : '' + n; };
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function buildSlotsHTML() {
    var auto = readAuto();
    var slots = readSlots();
    var autoOn = isAutoEnabled();

    var html = '<div id="noctisSaveSlotsBox" class="svPanel">';
    html += '<div class="svTopBar">';
    html += '<span class="svTopMeta">AUTO SAVE tiap 45 dtk, selesai battle &amp; saat tutup tab.</span>';
    html += '<button class="btn sm ' + (autoOn ? '' : 'red') + '" data-sv-autotg="1">AUTO SAVE: ' + (autoOn ? 'AKTIF' : 'MATI') + '</button>';
    html += '</div>';
    html += '<div class="svGrid">';

    // Dedicated Auto Save Card
    html += '<div class="svCard auto' + (auto ? ' filled' : '') + '">';
    html += '<div class="svHead"><span class="svTitle">AUTO SAVE</span><span class="svTime">' + (auto && auto.meta ? fmtTime(auto.meta.at) : 'Belum ada') + '</span></div>';
    if (auto && auto.meta) {
      html += '<div class="svInfo"><b>' + esc(auto.meta.name) + '</b> • Lv.' + auto.meta.lv + ' [' + esc(auto.meta.rank) + '] • Gold ' + fmtNum(auto.meta.gold) + ' • Gem ' + fmtNum(auto.meta.gem) + '</div>';
    } else {
      html += '<div class="svEmpty">Menunggu penyimpanan otomatis pertama...</div>';
    }
    html += '<div class="svBtns">';
    html += '<button class="btn sm" data-sv-autonow="1">SIMPAN SEKARANG</button>';
    html += '<button class="btn sm gold" data-sv-autoload="1"' + (auto ? '' : ' disabled') + '>MUAT AUTO</button>';
    html += '</div></div>';

    // 6 Manual Save Slots
    for (var i = 0; i < SLOT_COUNT; i++) {
      var s = slots[i];
      html += '<div class="svCard' + (s ? ' filled' : '') + '">';
      html += '<div class="svHead"><span class="svTitle">SLOT ' + (i + 1) + '</span><span class="svTime">' + (s && s.meta ? fmtTime(s.meta.at) : 'Kosong') + '</span></div>';
      if (s && s.meta) {
        html += '<div class="svInfo"><b>' + esc(s.meta.name) + '</b> • Lv.' + s.meta.lv + ' [' + esc(s.meta.rank) + ']<br>Gold ' + fmtNum(s.meta.gold) + ' • Gem ' + fmtNum(s.meta.gem) + '</div>';
      } else {
        html += '<div class="svEmpty">Slot kosong — tekan Simpan untuk mencadangkan progres.</div>';
      }
      html += '<div class="svBtns">';
      html += '<button class="btn sm" data-sv-save="' + i + '">SIMPAN</button>';
      html += '<button class="btn sm gold" data-sv-load="' + i + '"' + (s ? '' : ' disabled') + '>MUAT</button>';
      html += '<button class="btn sm red" data-sv-del="' + i + '"' + (s ? '' : ' disabled') + '>HAPUS</button>';
      html += '</div></div>';
    }

    html += '</div></div>';
    return html;
  }

  function refreshSlotUI() {
    var box = document.getElementById('noctisSaveSlotsBox');
    if (!box || !box.parentNode) return;
    var wrap = document.createElement('div');
    wrap.innerHTML = buildSlotsHTML();
    var next = wrap.firstElementChild;
    if (next) box.parentNode.replaceChild(next, box);
  }

  function buildDownloadsHTML() {
    var html = '<div class="svDlPanel">';
    html += '<div class="svDlDesc">Unduh versi utuh 1 file HTML (bisa dibuka offline langsung) atau paket ZIP siap upload ke GitHub Pages (root maupun subfolder).</div>';
    html += '<div class="svDlBtns">';
    html += '<button type="button" class="btn sm" data-sv-dl="../downloads/Noctis-v5.24-Standalone.html" data-sv-name="Noctis-v5.24-Standalone.html">UNDUH HTML UTUH (v5.24)</button>';
    html += '<button type="button" class="btn sm gold" data-sv-dl="../downloads/Noctis-v5.24-PWA.zip" data-sv-name="Noctis-v5.24-PWA.zip">UNDUH PWA ZIP (v5.24)</button>';
    html += '</div></div>';
    return html;
  }

  // Inject into Settings (VIEWS.set) right before ORIENTASI or AKUN
  if (window.VIEWS && typeof VIEWS.set === 'function') {
    var _origSetView = VIEWS.set;
    VIEWS.set = function() {
      var h = _origSetView();
      var section = '<div class="sub" style="margin-top:14px">SLOT SAVE &amp; AUTO SAVE (6 + 1)</div>' + buildSlotsHTML()
        + '<div class="sub" style="margin-top:14px">UNDUH FILE GAME (v5.24)</div>' + buildDownloadsHTML();
      var idx = h.lastIndexOf('<div class="sub" style="margin-top:14px">ORIENTASI</div>');
      if (idx < 0) idx = h.lastIndexOf('<div class="sub" style="margin-top:14px">AKUN</div>');
      return idx > 0 ? h.slice(0, idx) + section + h.slice(idx) : h + section;
    };
  }

  // Delegated click handler (works cleanly even after re-renders)
  document.addEventListener('click', function(e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-sv-save],[data-sv-load],[data-sv-del],[data-sv-autotg],[data-sv-autoload],[data-sv-autonow],[data-sv-dl]') : null;
    if (!btn) return;
    if (btn.hasAttribute('data-sv-dl')) {
      var url = btn.getAttribute('data-sv-dl');
      var fname = btn.getAttribute('data-sv-name') || 'download';
      btn.disabled = true;
      fetch(url, { credentials: 'same-origin' })
        .then(function(res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.blob();
        })
        .then(function(blob) {
          var bu = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = bu;
          a.download = fname;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function() { URL.revokeObjectURL(bu); }, 2500);
          if (typeof notify === 'function') notify('success', 'UNDUHAN DIMULAI', fname);
        })
        .catch(function(err) {
          if (window.NOCTIS) NOCTIS.logError('download', err);
          if (typeof notify === 'function') notify('error', 'GAGAL UNDUH', fname + ' tidak dapat diambil.');
        })
        .finally(function() { btn.disabled = false; });
    } else if (btn.hasAttribute('data-sv-autotg')) {
      var next = !isAutoEnabled();
      setAutoEnabled(next);
      try { if (typeof sfx === 'function') sfx('click'); } catch (_) {}
      if (typeof notify === 'function') notify('info', 'AUTO SAVE', next ? 'Auto Save diaktifkan.' : 'Auto Save dimatikan.');
      refreshSlotUI();
    } else if (btn.hasAttribute('data-sv-autonow')) {
      saveAuto(false);
    } else if (btn.hasAttribute('data-sv-autoload')) {
      loadAuto();
    } else if (btn.hasAttribute('data-sv-save')) {
      saveToSlot(parseInt(btn.getAttribute('data-sv-save'), 10));
    } else if (btn.hasAttribute('data-sv-load')) {
      loadSlot(parseInt(btn.getAttribute('data-sv-load'), 10));
    } else if (btn.hasAttribute('data-sv-del')) {
      deleteSlot(parseInt(btn.getAttribute('data-sv-del'), 10));
    }
  });

  // Periodic Auto Save (respects hidden tabs & battle pause cleanly)
  if (window.NOCTIS && NOCTIS.scheduler) {
    NOCTIS.scheduler.every('v520AutoSave', AUTO_INTERVAL_MS, function() {
      if (typeof B !== 'undefined' && B.on && B.paused) return;
      saveAuto(true);
    }, { runWhileHidden: false });
  }

  // Auto Save on battle exit & tab hide/close
  if (typeof closeBattle === 'function') {
    var _origClose = closeBattle;
    closeBattle = function() {
      var r = _origClose.apply(this, arguments);
      setTimeout(function() { saveAuto(true); }, 120);
      return r;
    };
  }
  document.addEventListener('visibilitychange', function() {
    if (document.hidden) saveAuto(true);
  });
  window.addEventListener('pagehide', function() {
    saveAuto(true);
  });

  // Ensure smooth orientation default on first load (Auto rotate: portrait & landscape)
  try {
    if (typeof ST !== 'undefined' && ST && ST.set && !localStorage.getItem('noctis_ori')) {
      ST.set.orient = 'auto';
      if (typeof applyOrient === 'function') applyOrient(false);
    }
  } catch (_) {}

  window.NOCTIS_SLOTS = {
    slotCount: SLOT_COUNT,
    saveToSlot: saveToSlot,
    loadSlot: loadSlot,
    deleteSlot: deleteSlot,
    saveAuto: saveAuto,
    loadAuto: loadAuto,
    isAutoEnabled: isAutoEnabled,
    setAutoEnabled: setAutoEnabled
  };
})();
