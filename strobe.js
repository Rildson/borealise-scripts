// =============================================
// STROBE - BOREALISE.COM
// Painel dentro da sidebar
// =============================================

(function() {

  var config = {
    ativo: false,
    bpm: 128,
    modo: 'strobe',
    intensidade: 7,
    frameId: null,
  };

  var CORES = ['#ff0044','#ff6600','#ffff00','#00ff88','#00ccff','#aa00ff','#ff00cc','#ffffff'];
  var beat = 0, lastBeatTime = 0, pulseDir = 1, pulseVal = 0, hue = 0;
  var overlay = null;

  function log(msg) { console.log('%c[Strobe] ' + msg, 'color:#aa00ff;font-weight:bold'); }

  // ─── OVERLAY ──────────────────────────────────────────────────────
  function criarOverlay() {
    if (overlay) return overlay;
    var palco = document.querySelector('.app-layout__stage');
    if (!palco) return null;
    if (window.getComputedStyle(palco).position === 'static') palco.style.position = 'relative';
    overlay = document.createElement('div');
    overlay.id = 'strobe-overlay';
    overlay.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9998;opacity:0;mix-blend-mode:screen;';
    palco.appendChild(overlay);
    atualizarMascara();
    window.addEventListener('resize', atualizarMascara);
    return overlay;
  }

  function atualizarMascara() {
    if (!overlay) return;
    var palco = document.querySelector('.app-layout__stage');
    var video = document.querySelector('.app-stage__video-container, .app-stage__video-frame');
    if (!palco || !video) return;
    var pr = palco.getBoundingClientRect(), vr = video.getBoundingClientRect();
    var l = ((vr.left - pr.left) / pr.width * 100).toFixed(2);
    var t = ((vr.top - pr.top) / pr.height * 100).toFixed(2);
    var r = ((vr.right - pr.left) / pr.width * 100).toFixed(2);
    var b = ((vr.bottom - pr.top) / pr.height * 100).toFixed(2);
    overlay.style.clipPath = 'polygon(0% 0%,100% 0%,100% 100%,0% 100%,0% 0%,'+l+'% '+t+'%,'+l+'% '+b+'%,'+r+'% '+b+'%,'+r+'% '+t+'%,'+l+'% '+t+'%)';
  }

  function removerOverlay() {
    window.removeEventListener('resize', atualizarMascara);
    if (overlay) { overlay.remove(); overlay = null; }
  }

  // ─── MODOS ────────────────────────────────────────────────────────
  function modoStrobe(b) {
    var o = criarOverlay(); if (!o) return;
    if (b % 2 === 0) {
      o.style.backgroundColor = '#fff';
      o.style.opacity = (config.intensidade / 10) * 0.85;
      setTimeout(function() { if (o) o.style.opacity = '0'; }, 60);
    }
  }
  function modoCor(b) {
    var o = criarOverlay(); if (!o) return;
    o.style.backgroundColor = CORES[b % CORES.length];
    o.style.opacity = (config.intensidade / 10) * 0.6;
    setTimeout(function() { if (o) o.style.opacity = '0'; }, 120);
  }
  function modoPulse() {
    var o = criarOverlay(); if (!o) return;
    pulseVal += pulseDir * 0.03;
    if (pulseVal >= 1) pulseDir = -1;
    if (pulseVal <= 0) pulseDir = 1;
    o.style.backgroundColor = CORES[Math.floor(Date.now() / 2000) % CORES.length];
    o.style.opacity = pulseVal * (config.intensidade / 10) * 0.5;
  }
  function modoRainbow() {
    var o = criarOverlay(); if (!o) return;
    hue = (hue + 2) % 360;
    o.style.backgroundColor = 'hsl(' + hue + ',100%,50%)';
    o.style.opacity = (config.intensidade / 10) * 0.45;
  }

  function tick() {
    if (!config.ativo) return;
    var agora = Date.now(), msPerBeat = 60000 / config.bpm;
    if (agora - lastBeatTime >= msPerBeat) {
      lastBeatTime = agora; beat++;
      if (config.modo === 'strobe') modoStrobe(beat);
      if (config.modo === 'color')  modoCor(beat);
    }
    if (config.modo === 'pulse')   modoPulse();
    if (config.modo === 'rainbow') modoRainbow();
    config.frameId = requestAnimationFrame(tick);
  }

  function iniciar() {
    if (config.ativo) return;
    config.ativo = true; beat = 0; lastBeatTime = 0;
    criarOverlay();
    config.frameId = requestAnimationFrame(tick);
    atualizarUI();
    log('Ativo! BPM:' + config.bpm + ' Modo:' + config.modo);
  }

  function parar() {
    config.ativo = false;
    if (config.frameId) cancelAnimationFrame(config.frameId);
    removerOverlay();
    atualizarUI();
    log('Parado.');
  }

  // ─── PAINEL NA SIDEBAR ────────────────────────────────────────────
  var painelAberto = false;

  function criarPainel() {
    if (document.getElementById('strobe-painel')) return;

    var style = document.createElement('style');
    style.textContent = `
      #strobe-wrapper {
        padding: 8px;
        margin: 4px 8px;
        border-radius: 12px;
      }
      #strobe-toggle-btn {
        width: 100%;
        padding: 8px 12px;
        border-radius: 10px;
        background: linear-gradient(135deg, #aa00ff22, #ff00cc22);
        border: 1px solid #aa00ff55;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
        color: #cc88ff;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 1px;
        text-transform: uppercase;
        transition: all 0.2s;
        font-family: 'Segoe UI', sans-serif;
      }
      #strobe-toggle-btn:hover {
        background: linear-gradient(135deg, #aa00ff44, #ff00cc44);
        border-color: #aa00ffaa;
        color: #fff;
      }
      #strobe-toggle-btn .strobe-icon {
        font-size: 16px;
        transition: transform 0.3s;
      }
      #strobe-toggle-btn.ativo {
        background: linear-gradient(135deg, #aa00ff55, #ff00cc55);
        border-color: #ff00cc;
        color: #fff;
        box-shadow: 0 0 12px #aa00ff44;
      }
      #strobe-toggle-btn .strobe-dot {
        width: 6px; height: 6px;
        border-radius: 50%;
        background: #444;
        margin-left: auto;
        flex-shrink: 0;
        transition: background 0.3s;
      }
      #strobe-toggle-btn .strobe-dot.on {
        background: #00ff88;
        box-shadow: 0 0 6px #00ff88;
        animation: strobePulsar 1s infinite;
      }
      @keyframes strobePulsar { 0%,100%{opacity:1} 50%{opacity:0.3} }

      #strobe-painel {
        overflow: hidden;
        max-height: 0;
        transition: max-height 0.3s ease;
        margin-top: 4px;
      }
      #strobe-painel.aberto { max-height: 400px; }

      #strobe-corpo {
        background: linear-gradient(160deg, #1a003088, #0d001a88);
        border: 1px solid #aa00ff33;
        border-radius: 10px;
        padding: 12px;
        backdrop-filter: blur(8px);
        font-family: 'Segoe UI', sans-serif;
      }
      .strobe-label {
        color: #aa88cc;
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 1.5px;
        text-transform: uppercase;
        margin-bottom: 5px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .strobe-valor { color: #ff00cc; font-weight: 700; }
      .strobe-modos {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4px;
        margin-bottom: 10px;
      }
      .strobe-modo-btn {
        padding: 5px 2px;
        border-radius: 6px;
        border: 1px solid #aa00ff33;
        background: #ffffff08;
        color: #cc88ff;
        font-size: 10px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s;
        text-align: center;
        font-family: 'Segoe UI', sans-serif;
      }
      .strobe-modo-btn:hover { background: #aa00ff22; border-color: #aa00ff66; }
      .strobe-modo-btn.ativo {
        background: linear-gradient(135deg, #aa00ff44, #ff00cc44);
        border-color: #ff00cc;
        color: #fff;
      }
      .strobe-slider {
        width: 100%;
        -webkit-appearance: none;
        height: 3px;
        border-radius: 2px;
        background: #aa00ff33;
        outline: none;
        cursor: pointer;
        margin-bottom: 10px;
      }
      .strobe-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 12px; height: 12px;
        border-radius: 50%;
        background: linear-gradient(135deg, #aa00ff, #ff00cc);
        cursor: pointer;
        box-shadow: 0 0 4px #aa00ff88;
      }
      .strobe-btn-play {
        width: 100%;
        padding: 7px;
        border-radius: 8px;
        border: none;
        cursor: pointer;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 1px;
        transition: all 0.15s;
        font-family: 'Segoe UI', sans-serif;
        margin-top: 2px;
      }
      .strobe-btn-play.iniciar {
        background: linear-gradient(135deg, #aa00ff, #ff00cc);
        color: #fff;
        box-shadow: 0 0 10px #aa00ff44;
      }
      .strobe-btn-play.parar {
        background: linear-gradient(135deg, #ff0044, #ff6600);
        color: #fff;
      }
      .strobe-btn-play:hover { filter: brightness(1.2); transform: scale(1.02); }
    `;
    document.head.appendChild(style);

    // Inserir wrapper na sidebar, antes de "Loja de Avatares"
    var sidebar = document.querySelector('.app-sidebar__nav') || document.querySelector('.app-sidebar');
    if (!sidebar) { log('Sidebar nao encontrada'); return; }

    var wrapper = document.createElement('div');
    wrapper.id = 'strobe-wrapper';
    wrapper.innerHTML = `
      <button id="strobe-toggle-btn" onclick="window._strobePainelToggle()">
        <span class="strobe-icon">⚡</span>
        <span>Strobe FX</span>
        <span class="strobe-dot" id="strobe-dot"></span>
      </button>

      <div id="strobe-painel">
        <div id="strobe-corpo">
          <div class="strobe-label" style="margin-bottom:6px">Modo</div>
          <div class="strobe-modos">
            <button class="strobe-modo-btn ativo" data-modo="strobe" onclick="window._strobeModo('strobe')">⚡ Strobe</button>
            <button class="strobe-modo-btn" data-modo="color" onclick="window._strobeModo('color')">🎨 Cores</button>
            <button class="strobe-modo-btn" data-modo="pulse" onclick="window._strobeModo('pulse')">💜 Pulse</button>
            <button class="strobe-modo-btn" data-modo="rainbow" onclick="window._strobeModo('rainbow')">🌈 Rainbow</button>
          </div>

          <div class="strobe-label">BPM <span class="strobe-valor" id="strobe-bpm-val">128</span></div>
          <input class="strobe-slider" id="strobe-bpm" type="range" min="60" max="200" value="128"
            oninput="window._strobeBPM(this.value)">

          <div class="strobe-label">Intensidade <span class="strobe-valor" id="strobe-int-val">7</span></div>
          <input class="strobe-slider" id="strobe-int" type="range" min="1" max="10" value="7"
            oninput="window._strobeInt(this.value)">

          <button class="strobe-btn-play iniciar" id="strobe-play-btn" onclick="window._strobeToggle()">▶ INICIAR</button>
        </div>
      </div>
    `;

    sidebar.appendChild(wrapper);
  }

  function atualizarUI() {
    var btn = document.getElementById('strobe-play-btn');
    var dot = document.getElementById('strobe-dot');
    var toggleBtn = document.getElementById('strobe-toggle-btn');
    if (!btn) return;
    if (config.ativo) {
      btn.textContent = '■ PARAR';
      btn.className = 'strobe-btn-play parar';
      dot.className = 'strobe-dot on';
      toggleBtn.className = 'ativo';
    } else {
      btn.textContent = '▶ INICIAR';
      btn.className = 'strobe-btn-play iniciar';
      dot.className = 'strobe-dot';
      toggleBtn.className = '';
    }
  }

  // ─── CALLBACKS ────────────────────────────────────────────────────
  window._strobeToggle = function() { config.ativo ? parar() : iniciar(); };

  window._strobePainelToggle = function() {
    painelAberto = !painelAberto;
    var painel = document.getElementById('strobe-painel');
    if (painel) painel.className = painelAberto ? 'aberto' : '';
  };

  window._strobeModo = function(modo) {
    config.modo = modo;
    document.querySelectorAll('.strobe-modo-btn').forEach(function(b) {
      b.className = 'strobe-modo-btn' + (b.dataset.modo === modo ? ' ativo' : '');
    });
  };

  window._strobeBPM = function(v) {
    config.bpm = parseInt(v);
    var el = document.getElementById('strobe-bpm-val');
    if (el) el.textContent = v;
  };

  window._strobeInt = function(v) {
    config.intensidade = parseInt(v);
    var el = document.getElementById('strobe-int-val');
    if (el) el.textContent = v;
  };

  // ─── API CONSOLE ──────────────────────────────────────────────────
  window.strobe = {
    iniciar: function(bpm) { if (bpm) config.bpm = bpm; iniciar(); return this; },
    parar: function() { parar(); return this; },
    setBPM: function(v) { config.bpm = v; return this; },
    setModo: function(m) { window._strobeModo(m); return this; },
    setIntensidade: function(v) { config.intensidade = v; return this; },
  };

  criarPainel();
  log('STROBE CARREGADO! Painel disponivel na sidebar.');

})();
