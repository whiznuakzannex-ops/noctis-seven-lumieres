
/* === id="noctis-perf-runtime" === */
(function(){
  'use strict';
  var _occCache = false, _occAt = 0, _topOv = null, _lastAt = 0;
  var _glowCache = Object.create(null);
  var _hexCache = Object.create(null);
  var FULL_IDS = ['tapScr','cmx','syn','gc','ult','myth','lgd','hatch','evoCine','tScr','tSet','pro','bt'];

  function computeTopOverlay() {
    var now = performance.now ? performance.now() : Date.now();
    if (now - _occAt < 50 && _lastAt !== 0) return _topOv;
    _occAt = now;
    _lastAt = now;
    var best = null, bestZ = -1;
    var hasGate = document.documentElement && document.documentElement.classList.contains('gate');
    for (var i = 0; i < FULL_IDS.length; i++) {
      var id = FULL_IDS[i];
      var el = document.getElementById(id);
      if (!el || !el.isConnected) continue;
      if (id === 'bt' && !el.classList.contains('on')) continue;
      if (id === 'evoCine' && !el.classList.contains('on')) continue;
      if (id === 'tScr' && !el.classList.contains('on')) continue;
      if (id === 'pro' && hasGate) continue;
      if (id === 'tapScr' && el.classList.contains('out')) continue;
      if (window.getComputedStyle) {
        var cs = window.getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) <= 0.01) continue;
      }
      var z = 0;
      if (id === 'tapScr') z = 9999;
      else if (id === 'syn') z = 9700;
      else if (id === 'ult') z = 9650;
      else if (id === 'cmx' || id === 'gc') z = 9600;
      else if (id === 'myth' || id === 'lgd' || id === 'hatch' || id === 'evoCine') z = 9500;
      else if (id === 'pro') z = 9400;
      else if (id === 'tSet') z = 140;
      else if (id === 'tScr') z = 130;
      else if (id === 'bt') z = 75;
      if (z > bestZ) { bestZ = z; best = el; }
    }
    _topOv = best;
    _occCache = !!best;
    return best;
  }

  window.__noctisInvalidateOcc = function() { _occAt = 0; };
  window.__noctisTopOverlay = computeTopOverlay;
  window.__noctisOccluded = function() {
    if (document.hidden) return true;
    computeTopOverlay();
    return _occCache;
  };
  window.__noctisFrameAt = performance.now ? performance.now() : Date.now();
  window.__themeCol = '#3fb6ff';

  // Cached radial glow sprite (replaces expensive per-particle shadowBlur)
  window.__glowSprite = function(col) {
    var k = String(col || '#3fb6ff');
    var s = _glowCache[k];
    if (s) return s;
    var sz = 64, cv = document.createElement('canvas');
    cv.width = cv.height = sz;
    var c = cv.getContext('2d');
    var g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    var rgb = null;
    if (k[0] === '#' && (k.length === 7 || k.length === 4)) {
      var h = k.length === 4 ? k[1]+k[1]+k[2]+k[2]+k[3]+k[3] : k.slice(1);
      var n = parseInt(h, 16);
      if (!isNaN(n)) rgb = ((n>>16)&255)+','+((n>>8)&255)+','+(n&255);
    } else if (/^\d+,\s*\d+,\s*\d+$/.test(k)) {
      rgb = k;
    }
    if (rgb) {
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.18, 'rgba(' + rgb + ',0.95)');
      g.addColorStop(0.45, 'rgba(' + rgb + ',0.35)');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
    } else {
      g.addColorStop(0, '#fff');
      g.addColorStop(0.25, k);
      g.addColorStop(1, 'rgba(0,0,0,0)');
    }
    c.fillStyle = g;
    c.fillRect(0, 0, sz, sz);
    if (Object.keys(_glowCache).length > 80) _glowCache = Object.create(null);
    _glowCache[k] = cv;
    return cv;
  };

  window.__hexACache = function(h, a) {
    var aq = Math.round(a * 100) / 100;
    var k = h + '|' + aq;
    var v = _hexCache[k];
    if (v) return v;
    var n = parseInt(h.slice(1), 16);
    v = 'rgba(' + ((n>>16)&255) + ',' + ((n>>8)&255) + ',' + (n&255) + ',' + aq + ')';
    if (Object.keys(_hexCache).length > 256) _hexCache = Object.create(null);
    _hexCache[k] = v;
    return v;
  };

  function armOccObserver() {
    if (!document.body || !window.MutationObserver) return;
    var mo = new MutationObserver(function() { _occAt = 0; });
    mo.observe(document.body, { childList: true });
    if (document.documentElement) mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class','style'] });
    document.addEventListener('visibilitychange', function() { _occAt = 0; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', armOccObserver);
  else armOccObserver();
})();
;

/* === id="noctis-core" === */
/* =====================================================================
   NOCTIS v5.9 — FILE PONDASI BERSIH (FOUNDATION CORE)
   Satu sumber kebenaran untuk: versi, key save, sanitasi/migrasi save,
   escape HTML anti-XSS, error logger, scheduler timer, hook bus, & registry.
   ===================================================================== */
(function(){
  'use strict';

  var META = Object.freeze({
    name: 'NOCTIS',
    ver: '5.24',
    saveVer: 5,
    build: 'MODULAR PWA v5.24'
  });

  var KEYS = Object.freeze({
    main: 'sl_sys_v2',
    backup: 'sl_sys_v2_bak',
    corrupt: 'sl_sys_v2_rusak',
    ori: 'noctis_ori',
    oriAsk: 'noctis_ori_ask',
    oriVer: 'noctis_ori_v',
    oriReset: 'noctis_ori_reset'
  });

  var FLAGS = {
    verboseLog: false
  };

  var _errLog = [];
  function logError(scope, err) {
    var msg = err && err.message ? err.message : String(err || 'unknown error');
    var entry = {
      t: Date.now(),
      scope: String(scope || 'app').slice(0, 40),
      m: String(msg).slice(0, 220)
    };
    _errLog.push(entry);
    if (_errLog.length > 30) _errLog.shift();
    try {
      if (window.ST && typeof window.ST === 'object') {
        ST.errs = Array.isArray(ST.errs) ? ST.errs : [];
        ST.errs.push({ t: entry.t, m: '[' + entry.scope + '] ' + entry.m, s: entry.scope });
        if (ST.errs.length > 30) ST.errs.shift();
      }
    } catch (_) {}
    if (FLAGS.verboseLog && window.console) console.error('[NOCTIS:' + entry.scope + ']', err);
    return entry;
  }

  function escHtml(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cleanName(val, fallback) {
    var fb = fallback || 'PLAYER';
    var s = String(val == null ? '' : val).replace(/["'<>&]/g, '').trim().slice(0, 16);
    return (s.length < 2 ? fb : s).toUpperCase();
  }

  // UTF-8 safe base64 encode/decode (tanpa unescape/escape usang)
  function encodeSave(obj) {
    var json = typeof obj === 'string' ? obj : JSON.stringify(obj);
    if (typeof TextEncoder === 'function') {
      var bytes = new TextEncoder().encode(json);
      var bin = '';
      for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return 'SLSYS1:' + btoa(bin);
    }
    return 'SLSYS1:' + btoa(unescape(encodeURIComponent(json)));
  }

  function decodeSave(raw) {
    var txt = String(raw || '').trim();
    if (!txt) throw new Error('Kode save kosong');
    if (txt.length > 5000000) throw new Error('Save terlalu besar');
    var payload = txt;
    var looksJson = txt.charAt(0) === '{' || txt.charAt(0) === '[';
    if (!looksJson) {
      var b64 = txt.startsWith('SLSYS1:') ? txt.slice(7).trim() : txt;
      if (!b64) throw new Error('Kode save kosong');
      var bin = atob(b64);
      if (typeof TextDecoder === 'function') {
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        payload = new TextDecoder('utf-8').decode(bytes);
      } else {
        payload = decodeURIComponent(escape(bin));
      }
    }
    // Remove prototype-polluting keys before any Object.assign/merge.
    var obj = JSON.parse(payload, function(k, v) {
      if (k === '__proto__' || k === 'prototype' || k === 'constructor') return undefined;
      return v;
    });
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      throw new Error('Format objek save tidak valid');
    }
    return obj;
  }

  function safeProfileImage(value) {
    if (typeof value !== 'string' || value.length > 2000000) return null;
    return /^data:image\/(?:jpe?g|png|webp|gif);base64,[a-z0-9+/]+={0,2}$/i.test(value) ? value : null;
  }

  function safeButtonScale(value) {
    var n = Number(value);
    if (!Number.isFinite(n) || n <= 0) n = 100;
    return Math.max(80, Math.min(130, Math.round(n / 5) * 5));
  }

  function sanitizeSave(raw, defaults) {
    var def = defaults && typeof defaults === 'object' ? defaults : {};
    var src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    src = Object.assign(Object.create(null), src);
    ['__proto__', 'prototype', 'constructor'].forEach(function(k){ delete src[k]; });
    var out = Object.assign({}, def, src);

    // Sanitasi angka utama (cegah NaN, Infinity, negatif)
    var nums = ['gold', 'gem', 'hp', 'mp', 'sta', 'lv', 'exp', 'pts', 'hr', 'corpses', 'clears', 'streak'];
    for (var i = 0; i < nums.length; i++) {
      var k = nums[i];
      if (k in out || k in def) {
        var v = out[k];
        var dv = (typeof def[k] === 'number' && Number.isFinite(def[k])) ? def[k] : (k === 'sta' ? 100 : (k === 'lv' ? 1 : 0));
        if (typeof v !== 'number' || !Number.isFinite(v)) out[k] = dv;
        else if (v < 0) out[k] = 0;
      }
    }
    if (!out.lv || out.lv < 1) out.lv = 1;
    if (out.lv > 999) out.lv = 999;
    if (!out.hp || out.hp < 1) out.hp = 1;
    ['inv','shadows','base','wlv','slv','sklv','wevo','sevo','pas'].forEach(function(mk){ if (out[mk] && typeof out[mk] === 'object' && !Array.isArray(out[mk])) { Object.keys(out[mk]).forEach(function(ek){ var ev = Number(out[mk][ek]); if (!Number.isFinite(ev) || ev < 0 || (mk === 'inv' && ev <= 0)) delete out[mk][ek]; else out[mk][ek] = Math.floor(ev); }); } });

    // Sanitasi nama & container wajib
    if (typeof out.name !== 'string') out.name = typeof def.name === 'string' ? def.name : 'KANG DO-YUN';
    else out.name = out.name.replace(/["'<>&]/g, '').trim().slice(0, 18) || 'PLAYER';

    if (out.pfp !== undefined) out.pfp = safeProfileImage(out.pfp);
    var maps = ['inv', 'shadows', 'av', 'pets', 'wlv', 'slv', 'plv', 'sklv', 'pas', 'wevo', 'sevo', 'fclear', 'best', 'gt', 'sw', 'buff', 'buffB'];
    for (var j = 0; j < maps.length; j++) {
      var mk = maps[j];
      if (!out[mk] || typeof out[mk] !== 'object' || Array.isArray(out[mk])) {
        out[mk] = (def[mk] && typeof def[mk] === 'object' && !Array.isArray(def[mk])) ? Object.assign({}, def[mk]) : {};
      } else if (def[mk] && typeof def[mk] === 'object' && !Array.isArray(def[mk]) && ['av','pets','wlv','slv','plv','sklv','pas'].indexOf(mk) !== -1) {
        out[mk] = Object.assign({}, def[mk], out[mk]);
      }
    }

    if (!out.base || typeof out.base !== 'object' || Array.isArray(out.base)) {
      out.base = def.base ? Object.assign({}, def.base) : { STR: 10, AGI: 10, VIT: 10, INT: 10, PER: 10 };
    }
    if (!Array.isArray(out.loadout)) out.loadout = Array.isArray(def.loadout) ? def.loadout.slice() : [];
    out.errs = Array.isArray(out.errs) ? out.errs.slice(-30) : [];

    var defSet = def.set && typeof def.set === 'object' ? def.set : {};
    out.set = Object.assign({}, defSet, (out.set && typeof out.set === 'object') ? out.set : {});
    delete out.set.dbg; delete out.set.debug; delete out.set.devUnlock;
    out.set.btnScale = safeButtonScale(out.set.btnScale);
    if (typeof out.set.theme !== 'string' || !/^#[0-9a-f]{6}$/i.test(out.set.theme)) out.set.theme = defSet.theme || '#3fb6ff';
    var fontIds = ['oracle', 'cyber', 'monarch', 'tactical', 'arcade', 'clean'];
    if (fontIds.indexOf(out.set.font) === -1) out.set.font = defSet.font || 'oracle';
    ['bgm', 'sfx'].forEach(function(k) {
      var n = Number(out.set[k]);
      var fallback = typeof defSet[k] === 'number' ? defSet[k] : (k === 'bgm' ? 0.45 : 0.8);
      out.set[k] = Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : fallback;
    });
    if (['low', 'med', 'high', 'ultra'].indexOf(out.set.gfx) === -1) out.set.gfx = defSet.gfx || 'med';
    if (['auto', 'port', 'land'].indexOf(out.set.orient) === -1) out.set.orient = defSet.orient || 'auto';
    return out;
  }

  function migrateSave(st, defaults) {
    var out = sanitizeSave(st, defaults);
    var def = defaults && typeof defaults === 'object' ? defaults : {};

    // Migrasi v0 -> v3: slot aksesoris lama (eq.acc -> eq.neck / eq.ring1)
    var eq = Object.assign({}, def.eq || {}, out.eq || {});
    if (eq.acc) {
      var a = eq.acc;
      eq.acc = undefined;
      if (a === 'r_demon') eq.neck = a;
      else eq.ring1 = a;
    }
    delete eq.acc;
    out.eq = eq;

    // Backfill pevo & pet default
    if (out.pevo == null) out.pevo = out.lv >= 15 ? 3 : out.lv >= 8 ? 2 : out.lv >= 3 ? 1 : 0;
    if (out.pet === undefined) out.pet = 'pet_orb';

    // Naikkan penanda versi save ke SAVE_VER terbaru
    out.sv = Math.max(Number(out.sv) || 0, META.saveVer);
    return out;
  }

  function safeResetSave(opts) {
    var keepOrient = opts && opts.keepOrient;
    window.__noSave = 1;
    window.__leaving = 1;
    try {
      localStorage.removeItem(KEYS.main);
      localStorage.removeItem(KEYS.backup);
      localStorage.removeItem(KEYS.corrupt);
      if (!keepOrient) localStorage.setItem(KEYS.oriReset, '1');
    } catch (e) {
      logError('safeResetSave', e);
    }
  }

  // Scheduler terpusat: jeda otomatis saat layar HP / tab tidak aktif
  var _tasks = {};
  var scheduler = {
    every: function(id, ms, fn, opts) {
      scheduler.stop(id);
      var runWhileHidden = !(opts && opts.runWhileHidden === false);
      var handle = setInterval(function() {
        if (!runWhileHidden && document.hidden) return;
        try { fn(); } catch (e) { logError('tick:' + id, e); }
      }, Math.max(50, ms || 1000));
      _tasks[id] = handle;
      return handle;
    },
    stop: function(id) {
      if (_tasks[id] != null) {
        clearInterval(_tasks[id]);
        delete _tasks[id];
      }
    },
    stopAll: function() {
      for (var id in _tasks) scheduler.stop(id);
    },
    list: function() { return Object.keys(_tasks); }
  };

  // Event Bus / Hook System untuk patch v5.x+ tanpa monkey-patch global
  var _hooks = {};
  var hooks = {
    on: function(name, fn) {
      if (typeof fn !== 'function') return function(){};
      if (!_hooks[name]) _hooks[name] = [];
      _hooks[name].push(fn);
      return function() { hooks.off(name, fn); };
    },
    off: function(name, fn) {
      var list = _hooks[name];
      if (!list) return;
      var idx = list.indexOf(fn);
      if (idx !== -1) list.splice(idx, 1);
    },
    emit: function(name, payload) {
      var list = _hooks[name];
      if (!list) return;
      for (var i = 0; i < list.length; i++) {
        try { list[i](payload); } catch (e) { logError('hook:' + name, e); }
      }
    }
  };

  // Registry helper untuk menambah data baru di patch besar secara bersih
  var registry = {
    addItem: function(id, def) {
      if (window.ITEMS && id && def) { window.ITEMS[id] = def; return true; }
      return false;
    },
    addShadow: function(id, def) {
      if (window.SHADOWS && id && def) { window.SHADOWS[id] = def; return true; }
      return false;
    },
    addPet: function(id, def) {
      if (window.PETS && id && def) { window.PETS[id] = def; return true; }
      return false;
    },
    registerView: function(tab, renderFn, bindFn) {
      if (window.VIEWS && typeof renderFn === 'function') window.VIEWS[tab] = renderFn;
      if (window.BIND && typeof bindFn === 'function') window.BIND[tab] = bindFn;
    }
  };


  /* -------------------------------------------------------------------
   * PIPELINE GUARD (Solusi F-03): Lapisan Middleware & Isolasi Error
   * Menangkap seluruh penimpaan VIEWS.*, BIND.*, dan fungsi global
   * ke dalam registri terurut yang bisa diinspeksi & dinonaktifkan
   * tanpa mengubah urutan eksekusi asli.
   * ------------------------------------------------------------------- */
  var _pipe = Object.create(null);
  function _ensurePipe(key) {
    if (!_pipe[key]) _pipe[key] = { key: key, layers: [], calls: 0, errors: 0 };
    return _pipe[key];
  }
  function _wrapLayer(key, fn, prev, allowFallback) {
    var rec = _ensurePipe(key);
    var idx = rec.layers.length;
    var layer = { idx: idx, enabled: true, calls: 0, errors: 0, orig: fn, prev: prev };
    rec.layers.push(layer);
    var wrapped = function() {
      rec.calls++;
      layer.calls++;
      if (!layer.enabled && typeof prev === 'function') {
        return prev.apply(this, arguments);
      }
      try {
        return fn.apply(this, arguments);
      } catch (err) {
        rec.errors++;
        layer.errors++;
        logError('pipeline:' + key + '#' + idx, err);
        if (allowFallback && typeof prev === 'function') {
          return prev.apply(this, arguments);
        }
        return undefined;
      }
    };
    wrapped.__noctisPipe = { key: key, idx: idx };
    try { hooks.emit('patch:added', { key: key, idx: idx }); } catch (_) {}
    return wrapped;
  }
  var pipeline = {
    guardObject: function(objName, target) {
      var store = target || {};
      if (typeof Proxy !== 'function') return store;
      var allowFallback = objName === 'VIEWS';
      return new Proxy(store, {
        set: function(obj, prop, val) {
          if (typeof val === 'function' && !val.__noctisPipe) {
            var key = objName + '.' + String(prop);
            var prev = typeof obj[prop] === 'function' ? obj[prop] : null;
            obj[prop] = _wrapLayer(key, val, prev, allowFallback);
          } else {
            obj[prop] = val;
          }
          return true;
        }
      });
    },
    guardGlobal: function(name) {
      if (typeof window === 'undefined') return false;
      var desc = Object.getOwnPropertyDescriptor(window, name);
      if (desc && !desc.configurable) return false;
      var curVal = window[name];
      if (typeof curVal === 'function' && !curVal.__noctisPipe) {
        curVal = _wrapLayer(name, curVal, null, false);
      }
      try {
        Object.defineProperty(window, name, {
          configurable: true,
          enumerable: true,
          get: function() { return curVal; },
          set: function(nextVal) {
            if (typeof nextVal === 'function' && !nextVal.__noctisPipe) {
              var prev = typeof curVal === 'function' ? curVal : null;
              curVal = _wrapLayer(name, nextVal, prev, false);
            } else {
              curVal = nextVal;
            }
          }
        });
        return true;
      } catch (err) {
        logError('pipeline:guardGlobal:' + name, err);
        return false;
      }
    },
    list: function() {
      return Object.keys(_pipe).map(function(k) {
        var r = _pipe[k];
        return { key: k, layers: r.layers.length, calls: r.calls, errors: r.errors };
      }).sort(function(a, b) { return b.layers - a.layers; });
    },
    stats: function() {
      var keys = Object.keys(_pipe);
      var totalLayers = 0, totalCalls = 0, totalErrors = 0;
      for (var i = 0; i < keys.length; i++) {
        var r = _pipe[keys[i]];
        totalLayers += r.layers.length;
        totalCalls += r.calls;
        totalErrors += r.errors;
      }
      return { targets: keys.length, layers: totalLayers, calls: totalCalls, errors: totalErrors };
    },
    disable: function(key, idx) {
      var r = _pipe[key];
      if (!r || !r.layers[idx]) return false;
      r.layers[idx].enabled = false;
      return true;
    },
    enable: function(key, idx) {
      var r = _pipe[key];
      if (!r || !r.layers[idx]) return false;
      r.layers[idx].enabled = true;
      return true;
    }
  };

  window.NOCTIS = {
    meta: META,
    ver: META.ver,
    saveVer: META.saveVer,
    keys: KEYS,
    flags: FLAGS,
    escHtml: escHtml,
    cleanName: cleanName,
    safeProfileImage: safeProfileImage,
    safeButtonScale: safeButtonScale,
    encodeSave: encodeSave,
    decodeSave: decodeSave,
    sanitizeSave: sanitizeSave,
    migrateSave: migrateSave,
    safeResetSave: safeResetSave,
    logError: logError,
    getErrors: function() { return _errLog.slice(); },
    scheduler: scheduler,
    hooks: hooks,
    registry: registry,
    pipeline: pipeline
  };

  // Penangkap error global yang ramah HP (tombol Salin & Tutup)
  window.addEventListener('error', function(e) {
    if (!e || !e.message) return;
    logError('runtime', e.message + ' @' + e.lineno + ':' + e.colno);
    if (document.getElementById('errBox')) return;
    var tabInfo = '-';
    try { tabInfo = (typeof cur !== 'undefined' ? cur : '-') + (window.B && B.on ? ' (battle ' + B.fk + ')' : ''); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
    var t = META.name + ' v' + META.ver + '\n' + e.message + '\nbaris ' + e.lineno + ':' + e.colno + '\n' +
      ((e.error && e.error.stack) || '').split('\n').slice(0, 7).join('\n') + '\ntab: ' + tabInfo;
    var d = document.createElement('div');
    d.id = 'errBox';
    d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;background:#1a0608;border:1px solid #ff4d6a;padding:10px;font:11px monospace;color:#ffd5dc;border-radius:8px';
    var a = document.createElement('textarea');
    a.readOnly = true; a.value = t;
    a.style.cssText = 'width:100%;height:110px;background:#000;color:inherit;border:0;font:inherit';
    function mkBtn(n, f) {
      var b = document.createElement('button');
      b.textContent = n;
      b.style.cssText = 'margin:6px 8px 0 0;padding:6px 14px;background:#33111a;border:1px solid #ff4d6a;color:#fff;border-radius:4px';
      b.onclick = f;
      d.appendChild(b);
    }
    d.appendChild(a);
    mkBtn('SALIN', function() {
      a.select();
      try { navigator.clipboard.writeText(t); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
      try { document.execCommand('copy'); } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
    });
    mkBtn('TUTUP', function() { d.remove(); });
    (document.body || document.documentElement).appendChild(d);
  });

  window.addEventListener('unhandledrejection', function(e) {
    logError('promise', e && e.reason ? (e.reason.message || e.reason) : 'unhandledrejection');
  });
})();
;
