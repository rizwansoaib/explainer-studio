/* Explainer Studio — Decoupled Studio Pro Backgrounds, Diagram Packets & Broadcast HUD */
(function () {
  window.ExplainerModules = window.ExplainerModules || {};

  const TONE_PRESETS = {
    narrator: { rate: 1.0, pitch: 1.0 },
    energetic: { rate: 1.18, pitch: 1.08 },
    documentary: { rate: 0.90, pitch: 0.84 },
    teacher: { rate: 0.96, pitch: 1.04 },
    news: { rate: 1.08, pitch: 0.96 }
  };

  function drawStudioProBackground(c, W, H, t, scale, energy, state) {
    const style = (state.studioPro && state.studioPro.bgStyle) || 'default';
    if (style === 'default' || (state.vfx && state.vfx.bgMode === 'transparent')) return;
    c.save();
    if (style === 'aurora') {
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#070b18');
      g.addColorStop(0.5, '#0c1228');
      g.addColorStop(1, '#090d1c');
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      const orbs = [
        { x: W * (0.24 + 0.08 * Math.sin(t * 0.45)), y: H * (0.28 + 0.06 * Math.cos(t * 0.35)), r: Math.max(W, H) * 0.44, col: 'rgba(99, 102, 241, 0.26)' },
        { x: W * (0.78 + 0.07 * Math.cos(t * 0.4)), y: H * (0.34 + 0.08 * Math.sin(t * 0.32)), r: Math.max(W, H) * 0.40, col: 'rgba(56, 189, 248, 0.22)' },
        { x: W * (0.52 + 0.09 * Math.sin(t * 0.28 + 1.5)), y: H * (0.76 + 0.05 * Math.cos(t * 0.38)), r: Math.max(W, H) * 0.42, col: 'rgba(236, 72, 153, 0.16)' }
      ];
      orbs.forEach(o => {
        const rg = c.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        rg.addColorStop(0, o.col);
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = rg;
        c.fillRect(0, 0, W, H);
      });
    } else if (style === 'cybergrid') {
      c.fillStyle = '#050814';
      c.fillRect(0, 0, W, H);
      const horizonY = H * 0.56;
      const glow = c.createRadialGradient(W * 0.5, horizonY, 0, W * 0.5, horizonY, W * 0.65);
      glow.addColorStop(0, 'rgba(56, 189, 248, 0.20)');
      glow.addColorStop(1, 'rgba(5, 8, 20, 0)');
      c.fillStyle = glow;
      c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(56, 189, 248, 0.14)';
      c.lineWidth = Math.max(1, 1.1 * scale);
      for (let i = -10; i <= 10; i++) {
        c.beginPath();
        c.moveTo(W * 0.5 + i * W * 0.045, horizonY);
        c.lineTo(W * 0.5 + i * W * 0.22, H);
        c.stroke();
      }
      const shift = (t * 0.35) % 1;
      for (let j = 0; j < 10; j++) {
        const p = Math.pow((j + shift) / 10, 1.85);
        const y = horizonY + p * (H - horizonY);
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(W, y);
        c.stroke();
      }
    } else if (style === 'studioLight') {
      c.fillStyle = '#0b1020';
      c.fillRect(0, 0, W, H);
      const key = c.createRadialGradient(W * 0.5, H * 0.16, 0, W * 0.5, H * 0.35, Math.max(W, H) * 0.72);
      key.addColorStop(0, 'rgba(148, 163, 184, 0.16)');
      key.addColorStop(0.55, 'rgba(30, 41, 59, 0.08)');
      key.addColorStop(1, 'rgba(2, 6, 23, 0.5)');
      c.fillStyle = key;
      c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(255, 255, 255, 0.035)';
      c.lineWidth = 1;
      const step = Math.round(48 * scale);
      for (let x = 0; x < W; x += step) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
      for (let y = 0; y < H; y += step) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    } else if (style === 'constellation') {
      c.fillStyle = '#070b16';
      c.fillRect(0, 0, W, H);
      const pts = [];
      for (let k = 0; k < 24; k++) {
        const px = ((k * 173.3) % 100) / 100 * W + Math.sin(t * 0.4 + k) * 26 * scale;
        const py = ((k * 97.7) % 100) / 100 * H + Math.cos(t * 0.35 + k * 1.3) * 22 * scale;
        pts.push({ x: px, y: py });
      }
      c.strokeStyle = 'rgba(99, 102, 241, 0.15)';
      c.lineWidth = 1 * scale;
      const maxD = 220 * scale;
      for (let a = 0; a < pts.length; a++) {
        for (let b = a + 1; b < pts.length; b++) {
          const dx = pts[a].x - pts[b].x, dy = pts[a].y - pts[b].y;
          if (dx * dx + dy * dy < maxD * maxD) {
            c.beginPath(); c.moveTo(pts[a].x, pts[a].y); c.lineTo(pts[b].x, pts[b].y); c.stroke();
          }
        }
      }
      c.fillStyle = 'rgba(129, 140, 248, 0.55)';
      pts.forEach(p => { c.beginPath(); c.arc(p.x, p.y, 2.4 * scale, 0, Math.PI * 2); c.fill(); });
    } else if (style === 'minimalDark') {
      c.fillStyle = '#06080f';
      c.fillRect(0, 0, W, H);
    } else if (style === 'paperLight') {
      c.fillStyle = '#f8f7f3';
      c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(15, 23, 42, 0.045)';
      c.lineWidth = 1;
      const step = Math.round(40 * scale);
      for (let x = 0; x < W; x += step) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
      for (let y = 0; y < H; y += step) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    }
    c.restore();
  }

  function drawStudioProDiagramPackets(c, W, H, t, scale, state) {
    if (!state.studioPro || !state.studioPro.diagramPackets) return;
    if (!state.diagram || !state.diagram.enabled || !Array.isArray(state.diagram.items) || !state.diagram.items.length) return;
    const byId = new Map();
    state.diagram.items.forEach(it => { if (it && it.id) byId.set(it.id, it); });
    const connectors = state.diagram.items.filter(it => it && (it.type === 'arrow' || it.type === 'line') && it.fromId && it.toId);
    if (!connectors.length) return;
    c.save();
    connectors.forEach((edge, idx) => {
      const a = byId.get(edge.fromId);
      const b = byId.get(edge.toId);
      if (!a || !b) return;
      const ax = (a.x ?? 0.5) * W, ay = (a.y ?? 0.5) * H;
      const bx = (b.x ?? 0.5) * W, by = (b.y ?? 0.5) * H;
      const phase = ((t * 0.72) + idx * 0.23) % 1;
      const px = ax + (bx - ax) * phase;
      const py = ay + (by - ay) * phase;
      const col = edge.color || '#38bdf8';
      const rg = c.createRadialGradient(px, py, 0, px, py, 14 * scale);
      rg.addColorStop(0, '#ffffff');
      rg.addColorStop(0.35, col);
      rg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      c.fillStyle = rg;
      c.beginPath(); c.arc(px, py, 14 * scale, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(px, py, 3.2 * scale, 0, Math.PI * 2); c.fill();
    });
    c.restore();
  }

  function drawStudioProBroadcastHUD(c, W, H, t, scale, activeSentence, activeToken, state, scenes, activeSceneIdx, roundRect) {
    const sp = state.studioPro;
    if (!sp) return;
    c.save();
    if (sp.cinemaPolish && (!state.vfx || state.vfx.bgMode !== 'transparent') && sp.bgStyle !== 'paperLight') {
      const vig = c.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.36, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.28)');
      c.fillStyle = vig;
      c.fillRect(0, 0, W, H);
    }
    if (sp.progressBar) {
      const dur = Math.max(0.1, state.playback.duration || 5);
      const frac = Math.max(0, Math.min(1, t / dur));
      const barH = Math.max(3, Math.round(4 * scale));
      c.fillStyle = 'rgba(255,255,255,0.12)';
      c.fillRect(0, 0, W, barH);
      const pg = c.createLinearGradient(0, 0, W * frac, 0);
      pg.addColorStop(0, '#6366f1');
      pg.addColorStop(0.5, '#38bdf8');
      pg.addColorStop(1, '#34d399');
      c.fillStyle = pg;
      c.fillRect(0, 0, W * frac, barH);
    }
    if (sp.chapterPill && Array.isArray(scenes) && scenes.length > 0) {
      const sc = scenes[activeSceneIdx] || { name: 'Scene 1' };
      const label = `${String(activeSceneIdx + 1).padStart(2, '0')} / ${String(scenes.length).padStart(2, '0')}  ·  ${String(sc.name || 'EXPLAINER').toUpperCase()}`;
      const isVert = state.aspect === '9:16';
      const padX = Math.round((isVert ? 24 : 32) * scale);
      const padY = Math.round((isVert ? 74 : 26) * scale);
      const fs = Math.round(13 * scale);
      c.font = `700 ${fs}px Inter, system-ui, sans-serif`;
      const tw = c.measureText(label).width;
      const pw = tw + 26 * scale;
      const ph = 28 * scale;
      c.fillStyle = sp.bgStyle === 'paperLight' ? 'rgba(15, 23, 42, 0.88)' : 'rgba(15, 23, 42, 0.72)';
      c.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      c.lineWidth = 1.2 * scale;
      roundRect(c, padX, padY, pw, ph, ph / 2);
      c.fill(); c.stroke();
      c.fillStyle = '#38bdf8';
      c.beginPath(); c.arc(padX + 12 * scale, padY + ph / 2, 3.5 * scale, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f8fafc';
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillText(label, padX + 22 * scale, padY + ph / 2 + 0.5 * scale);
    }
    c.restore();
  }

  function initStudioProUI(bridge, studioVoiceover) {
    const state = bridge.state;
    function syncStudioProUI() {
      const sp = state.studioPro;
      const vBtn = document.getElementById('previewVoiceBtn');
      if (vBtn) {
        vBtn.classList.toggle('active', !!sp.voice.enabled);
        vBtn.textContent = sp.voice.enabled ? '🗣️ Voice On' : '🗣️ Voice Off';
      }
      const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
      const setChk = (id, val) => { const el = document.getElementById(id); if (el) el.checked = !!val; };
      setChk('spVoiceEnabled', sp.voice.enabled);
      setVal('spVoiceAccent', sp.voice.accent);
      setVal('spVoiceGender', sp.voice.gender);
      setVal('spVoiceTone', sp.voice.tone);
      setVal('spVoiceMode', sp.voice.mode);
      setVal('spVoiceRate', sp.voice.rate);
      setVal('spVoicePitch', sp.voice.pitch);
      const rv = document.getElementById('spVoiceRateVal');
      if (rv) rv.textContent = Number(sp.voice.rate).toFixed(2) + '×';
      const pv = document.getElementById('spVoicePitchVal');
      if (pv) pv.textContent = Number(sp.voice.pitch).toFixed(2);
      setVal('spBgStyle', sp.bgStyle);
      setChk('spDiagPackets', sp.diagramPackets);
      setChk('spProgressBar', sp.progressBar);
      setChk('spChapterPill', sp.chapterPill);
      setChk('spCinemaPolish', sp.cinemaPolish);
      studioVoiceover.updateVoiceLabel();
    }
    window.ExplainerModules.syncStudioProUI = syncStudioProUI;

    const modal = document.getElementById('studioProModal');
    const openBtn = document.getElementById('openStudioProBtn');
    const closeBtn = document.getElementById('closeStudioProBtn');
    const vBtn = document.getElementById('previewVoiceBtn');
    if (openBtn && modal) {
      openBtn.addEventListener('click', () => {
        if (window.ExplainerLazy) window.ExplainerLazy.ensureVoiceover().then(syncStudioProUI);
        syncStudioProUI();
        modal.classList.add('open');
      });
    }
    if (closeBtn && modal) closeBtn.addEventListener('click', () => modal.classList.remove('open'));
    if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
    if (vBtn) {
      vBtn.addEventListener('click', () => {
        state.studioPro.voice.enabled = !state.studioPro.voice.enabled;
        if (state.studioPro.voice.enabled && window.ExplainerLazy) {
          window.ExplainerLazy.ensureVoiceover().then(syncStudioProUI);
        } else if (!state.studioPro.voice.enabled) {
          studioVoiceover.stop();
        }
        syncStudioProUI();
        bridge.toast(state.studioPro.voice.enabled ? '🗣️ AI Voiceover Enabled' : '🔇 AI Voiceover Disabled');
      });
    }
    const on = (id, ev, fn) => { const el = document.getElementById(id); if (el) el.addEventListener(ev, fn); };
    on('spVoiceEnabled', 'change', (e) => {
      state.studioPro.voice.enabled = e.target.checked;
      if (e.target.checked && window.ExplainerLazy) window.ExplainerLazy.ensureVoiceover().then(syncStudioProUI);
      else studioVoiceover.stop();
      syncStudioProUI();
    });
    on('spVoiceAccent', 'change', (e) => { state.studioPro.voice.accent = e.target.value; studioVoiceover.updateVoiceLabel(); });
    on('spVoiceGender', 'change', (e) => { state.studioPro.voice.gender = e.target.value; studioVoiceover.updateVoiceLabel(); });
    on('spVoiceTone', 'change', (e) => {
      state.studioPro.voice.tone = e.target.value;
      const pr = TONE_PRESETS[e.target.value];
      if (pr) { state.studioPro.voice.rate = pr.rate; state.studioPro.voice.pitch = pr.pitch; }
      syncStudioProUI();
    });
    on('spVoiceMode', 'change', (e) => { state.studioPro.voice.mode = e.target.value; });
    on('spVoiceRate', 'input', (e) => { state.studioPro.voice.rate = parseFloat(e.target.value); syncStudioProUI(); });
    on('spVoicePitch', 'input', (e) => { state.studioPro.voice.pitch = parseFloat(e.target.value); syncStudioProUI(); });
    on('spTestVoiceBtn', 'click', () => studioVoiceover.testSample());
    on('spStopVoiceBtn', 'click', () => studioVoiceover.stop());
    on('spBgStyle', 'change', (e) => { state.studioPro.bgStyle = e.target.value; });
    on('spDiagPackets', 'change', (e) => { state.studioPro.diagramPackets = e.target.checked; });
    on('spProgressBar', 'change', (e) => { state.studioPro.progressBar = e.target.checked; });
    on('spChapterPill', 'change', (e) => { state.studioPro.chapterPill = e.target.checked; });
    on('spCinemaPolish', 'change', (e) => { state.studioPro.cinemaPolish = e.target.checked; });
    syncStudioProUI();
  }

  window.ExplainerModules.drawStudioProBackground = drawStudioProBackground;
  window.ExplainerModules.drawStudioProDiagramPackets = drawStudioProDiagramPackets;
  window.ExplainerModules.drawStudioProBroadcastHUD = drawStudioProBroadcastHUD;
  window.ExplainerModules.initStudioProUI = initStudioProUI;
})();
