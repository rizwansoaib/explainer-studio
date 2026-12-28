/* Explainer Studio — Lightweight On-Demand Runtime Module Loader */
(function () {
  window.ExplainerModules = window.ExplainerModules || {};
  const loaded = new Map();

  function loadScript(src) {
    if (loaded.has(src)) return loaded.get(src);
    const p = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve(true);
      s.onerror = (e) => { loaded.delete(src); reject(e); };
      document.head.appendChild(s);
    });
    loaded.set(src, p);
    return p;
  }

  window.ExplainerLazy = {
    loadScript,
    ensureVoiceover() {
      if (window.ExplainerModules && window.ExplainerModules.voiceover) return Promise.resolve(true);
      return loadScript('src/modules/voiceover.js');
    },
    ensureThree() {
      if (typeof window.THREE !== 'undefined') return Promise.resolve(true);
      return loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js');
    }
  };
})();
