/* Explainer Studio — Decoupled Mobile Gestures, Bottom Nav & Developer Info Module */
(function () {
  window.ExplainerModules = window.ExplainerModules || {};

  function initMobileAndDev(bridge) {
    const state = bridge.state;
    const devModal = document.getElementById('devInfoModal');
    const openDevBtn = document.getElementById('openDevInfoBtn');
    const closeDevBtn = document.getElementById('closeDevInfoBtn');
    const copyMcpBtn = document.getElementById('copyDevMcpBtn');
    const mcpInput = document.getElementById('devMcpUrlInput');

    if (openDevBtn && devModal) openDevBtn.addEventListener('click', () => devModal.classList.add('open'));
    if (closeDevBtn && devModal) closeDevBtn.addEventListener('click', () => devModal.classList.remove('open'));
    if (devModal) devModal.addEventListener('click', (e) => { if (e.target === devModal) devModal.classList.remove('open'); });
    if (copyMcpBtn && mcpInput) {
      copyMcpBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(mcpInput.value);
          bridge.toast('✅ Copied MCP URL!');
        } catch (_) {
          mcpInput.select();
          document.execCommand('copy');
          bridge.toast('✅ Copied MCP URL!');
        }
      });
    }

    const mNav = document.getElementById('mobileBottomNav');
    if (mNav) {
      const mBtns = Array.from(mNav.querySelectorAll('button[data-mnav]'));
      const setActiveM = (k) => mBtns.forEach(b => b.classList.toggle('active', b.dataset.mnav === k));
      mBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.mnav;
          if (target === 'pro') {
            const spm = document.getElementById('studioProModal');
            if (spm) {
              if (window.ExplainerLazy) window.ExplainerLazy.ensureVoiceover().then(bridge.syncStudioProUI);
              bridge.syncStudioProUI();
              spm.classList.add('open');
            }
            return;
          }
          if (target === 'dev') {
            if (devModal) devModal.classList.add('open');
            return;
          }
          setActiveM(target);
          if (target === 'stage') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
          }
          const tabBtn = document.querySelector(`.nav-tab[data-pane="${target}"]`);
          if (tabBtn) tabBtn.click();
          const sb = document.querySelector('.sidebar');
          if (sb) sb.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    }

    const wrap = document.getElementById('canvasWrap');
    if (!wrap) return;
    const hud = document.createElement('div');
    hud.className = 'gesture-hud';
    wrap.style.position = wrap.style.position || 'relative';
    wrap.appendChild(hud);
    let hudTimer = null;
    function showGestureHud(msg) {
      hud.textContent = msg;
      hud.classList.add('show');
      clearTimeout(hudTimer);
      hudTimer = setTimeout(() => hud.classList.remove('show'), 750);
    }

    let touchStartX = 0, touchStartY = 0, touchStartTime = 0;
    let lastTapTime = 0, lastTapX = 0, singleTapTimer = null;
    let pinchStartDist = 0, previewZoom = 1;

    wrap.addEventListener('touchstart', (e) => {
      if (state.diagram && state.diagram.enabled && state.diagram.selectedItemId) {
        wrap.classList.add('diagram-touch-lock');
        return;
      }
      wrap.classList.remove('diagram-touch-lock');
      if (e.touches.length === 2) {
        pinchStartDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        return;
      }
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchStartTime = Date.now();
      }
    }, { passive: true });

    wrap.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && pinchStartDist > 0) {
        const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        previewZoom = Math.max(1, Math.min(2.2, previewZoom * (dist / pinchStartDist)));
        pinchStartDist = dist;
        const cvs = wrap.querySelector('canvas');
        if (cvs) cvs.style.transform = previewZoom > 1.03 ? `scale(${previewZoom.toFixed(2)})` : '';
        showGestureHud(`🔍 ${Math.round(previewZoom * 100)}%`);
      }
    }, { passive: true });

    wrap.addEventListener('touchend', (e) => {
      if (e.touches.length < 2) pinchStartDist = 0;
      if (e.changedTouches.length !== 1) return;
      if (state.diagram && state.diagram.enabled && state.diagram.selectedItemId) return;

      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      const dx = endX - touchStartX;
      const dy = endY - touchStartY;
      const dt = Date.now() - touchStartTime;

      if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4 && dt < 450) {
        clearTimeout(singleTapTimer);
        const scList = bridge.getScenes();
        if (Array.isArray(scList) && scList.length > 1) {
          const curIdx = bridge.getActiveSceneIdx();
          const nextIdx = dx < 0 ? (curIdx + 1) % scList.length : (curIdx - 1 + scList.length) % scList.length;
          bridge.setPlaying(false);
          bridge.switchScene(nextIdx, false);
          showGestureHud(dx < 0 ? `⏭ ${scList[nextIdx].name}` : `⏮ ${scList[nextIdx].name}`);
        } else {
          showGestureHud(dx < 0 ? '⏩ +2s' : '⏪ -2s');
          bridge.seekTo(Math.max(0, Math.min(state.playback.duration || 5, (state.playback.time || 0) + (dx < 0 ? 2 : -2))));
        }
        return;
      }

      if (Math.abs(dx) < 18 && Math.abs(dy) < 18 && dt < 320) {
        const now = Date.now();
        const rect = wrap.getBoundingClientRect();
        const relX = (endX - rect.left) / Math.max(1, rect.width);
        if (now - lastTapTime < 280 && Math.abs(endX - lastTapX) < 80) {
          clearTimeout(singleTapTimer);
          lastTapTime = 0;
          if (previewZoom > 1.05) {
            previewZoom = 1;
            const cvs = wrap.querySelector('canvas');
            if (cvs) cvs.style.transform = '';
            showGestureHud('🔍 Reset 100%');
          } else {
            const delta = relX < 0.5 ? -2 : 2;
            bridge.seekTo(Math.max(0, Math.min(state.playback.duration || 5, (state.playback.time || 0) + delta)));
            showGestureHud(delta < 0 ? '⏪ -2s' : '⏩ +2s');
          }
        } else {
          lastTapTime = now;
          lastTapX = endX;
          singleTapTimer = setTimeout(() => {
            bridge.setPlaying(!state.playback.playing);
            showGestureHud(state.playback.playing ? '▶ Playing' : '❚❚ Paused');
          }, 240);
        }
      }
    }, { passive: true });
  }

  window.ExplainerModules.initMobileAndDev = initMobileAndDev;
})();
