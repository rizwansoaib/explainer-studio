/* Explainer Studio — Decoupled AI Voiceover & Word Read-Aloud Module (Lazy-Loaded) */
(function () {
  window.ExplainerModules = window.ExplainerModules || {};

  const TONE_PRESETS = {
    narrator: { rate: 1.0, pitch: 1.0 },
    energetic: { rate: 1.18, pitch: 1.08 },
    documentary: { rate: 0.90, pitch: 0.84 },
    teacher: { rate: 0.96, pitch: 1.04 },
    news: { rate: 1.08, pitch: 0.96 }
  };

  const FEMALE_HINTS = ['neerja', 'veena', 'heera', 'samantha', 'victoria', 'karen', 'moira', 'tessa', 'fiona', 'kate', 'serena', 'susan', 'zira', 'aria', 'jenny', 'sonia', 'libby', 'female', 'woman', 'swara', 'lekha', 'aditi', 'raveena'];
  const MALE_HINTS = ['prabhat', 'rishi', 'daniel', 'alex', 'fred', 'oliver', 'arthur', 'david', 'mark', 'guy', 'ryan', 'george', 'james', 'male', 'man', 'madhur', 'hemant', 'ravish'];

  let voices = [];
  let lastSpokenSentenceIdx = -1;
  let lastSpokenTokenId = null;

  function fetchVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    voices = window.speechSynthesis.getVoices() || [];
    return voices;
  }

  function pickBestVoice(state) {
    if (!voices.length) fetchVoices();
    if (!voices.length) return null;
    const cfg = (state && state.studioPro && state.studioPro.voice) || {};
    const targetLang = (cfg.accent || 'en-IN').toLowerCase();
    const targetGender = (cfg.gender || 'female').toLowerCase();

    let pool = voices;
    if (targetLang !== 'auto') {
      const exact = voices.filter(v => (v.lang || '').toLowerCase() === targetLang);
      const prefix = voices.filter(v => (v.lang || '').toLowerCase().startsWith(targetLang.split('-')[0]));
      pool = exact.length ? exact : (prefix.length ? prefix : voices);
    }
    if (targetGender === 'female' || targetGender === 'male') {
      const hints = targetGender === 'female' ? FEMALE_HINTS : MALE_HINTS;
      const matches = pool.filter(v => hints.some(h => (v.name || '').toLowerCase().includes(h)));
      if (matches.length) return matches[0];
    }
    return pool[0] || voices[0];
  }

  function updateVoiceLabel(state) {
    const el = document.getElementById('spVoiceMatchedLabel');
    if (!el) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      el.textContent = 'Web Speech API not supported in this browser.';
      return;
    }
    const v = pickBestVoice(state);
    el.textContent = v ? `Matched Voice: ${v.name} (${v.lang})` : 'System voices ready on play.';
  }

  function cleanSpokenText(raw) {
    return String(raw || '').replace(/\[[^\]]+\]/g, '').replace(/[#*_`~]/g, '').replace(/\s+/g, ' ').trim();
  }

  function speakText(text, state, interrupt = true) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const clean = cleanSpokenText(text);
    if (!clean) return;
    const cfg = (state && state.studioPro && state.studioPro.voice) || {};
    if (interrupt) window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    const chosen = pickBestVoice(state);
    if (chosen) {
      utter.voice = chosen;
      utter.lang = chosen.lang;
    } else if (cfg.accent && cfg.accent !== 'auto') {
      utter.lang = cfg.accent;
    }
    let basePitch = Number(cfg.pitch) || 1.0;
    if (chosen) {
      const n = (chosen.name || '').toLowerCase();
      const isF = FEMALE_HINTS.some(h => n.includes(h));
      const isM = MALE_HINTS.some(h => n.includes(h));
      if (cfg.gender === 'male' && isF && !isM) basePitch = Math.max(0.72, basePitch - 0.16);
      if (cfg.gender === 'female' && isM && !isF) basePitch = Math.min(1.32, basePitch + 0.14);
    }
    const spd = (state && state.playback && Number(state.playback.speed)) || 1;
    utter.rate = Math.max(0.65, Math.min(1.8, (Number(cfg.rate) || 1.0) * spd));
    utter.pitch = Math.max(0.65, Math.min(1.45, basePitch));
    utter.volume = state && state.sfx && state.sfx.muted ? 0 : 1;
    try { window.speechSynthesis.speak(utter); } catch (_) {}
  }

  const voiceover = {
    TONE_PRESETS,
    onSentence(sent, state) {
      if (!state || !state.studioPro || !state.studioPro.voice.enabled || !sent) return;
      if (state.studioPro.voice.mode !== 'sentence') return;
      if (sent.idx === lastSpokenSentenceIdx) return;
      lastSpokenSentenceIdx = sent.idx;
      const text = sent.rawText || sent.text || state.tokens.filter(t => t.sIdx === sent.idx).map(t => t.text).join(' ');
      speakText(text, state, true);
    },
    onToken(tok, state) {
      if (!state || !state.studioPro || !state.studioPro.voice.enabled || !tok) return;
      if (state.studioPro.voice.mode !== 'word') return;
      if (tok.id === lastSpokenTokenId) return;
      lastSpokenTokenId = tok.id;
      speakText(tok.text, state, true);
    },
    stop() {
      lastSpokenSentenceIdx = -1;
      lastSpokenTokenId = null;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
    },
    testSample(state) {
      const acc = (state && state.studioPro && state.studioPro.voice.accent) || 'en-IN';
      const samples = {
        'en-IN': 'Welcome to Explainer Studio. Let us break down this architecture step by step with crystal-clear clarity.',
        'hi-IN': 'Explainer Studio mein aapka swagat hai. Aaiye is concept ko step by step samajhte hain.',
        'en-GB': 'Welcome to Explainer Studio. Here is how modern systems scale cleanly in under sixty seconds.',
        'en-AU': 'Welcome to Explainer Studio. Watch how every piece of this workflow connects in real time.',
        'en-US': 'Welcome to Explainer Studio. Let us turn complex ideas into studio-grade visual explanations.'
      };
      speakText(samples[acc] || samples['en-US'], state, true);
    },
    updateVoiceLabel
  };

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    fetchVoices();
    window.speechSynthesis.onvoiceschanged = () => {
      fetchVoices();
      if (window.__EXPLAINER_BRIDGE__) updateVoiceLabel(window.__EXPLAINER_BRIDGE__.state);
    };
  }

  window.ExplainerModules.voiceover = voiceover;
  if (window.__EXPLAINER_BRIDGE__) updateVoiceLabel(window.__EXPLAINER_BRIDGE__.state);
})();
