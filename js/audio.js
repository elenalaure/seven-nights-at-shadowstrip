// Moteur audio Web Audio API pour Seven Nights at Shadowstrip
window.SoundEngine = (function () {
  let ctx = null;
  let ambientGain = null;
  let ambientRunning = false;
  let heartbeatTimer = 0;
  let breathTimer = 0;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  }

  function startAmbience() {
    const c = ensureContext();
    if (!c || ambientRunning) return;
    ambientRunning = true;

    ambientGain = c.createGain();
    ambientGain.gain.value = 0.08;
    ambientGain.connect(c.destination);

    const osc1 = c.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 44;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 105;
    osc1.connect(filter);
    filter.connect(ambientGain);
    osc1.start();

    const osc2 = c.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = 60;
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    lfo.frequency.value = 0.16;
    lfoGain.gain.value = 4;
    lfo.connect(lfoGain);
    lfoGain.connect(osc2.frequency);
    osc2.connect(ambientGain);
    osc2.start();
    lfo.start();
  }

  function setAmbienceVolume(v) {
    if (ambientGain && ctx) {
      ambientGain.gain.setTargetAtTime(v, ctx.currentTime, 0.2);
    }
  }

  function playClick(high) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(high ? 900 : 520, now);
    osc.frequency.exponentialRampToValueAtTime(high ? 360 : 170, now + 0.045);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  function playMaskToggle(puttingOn) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(puttingOn ? 240 : 140, now);
    osc.frequency.exponentialRampToValueAtTime(puttingOn ? 110 : 280, now + 0.16);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  function playMaskBreath(dt) {
    breathTimer -= dt;
    if (breathTimer > 0) return;
    breathTimer = 1.65;
    const c = ensureContext();
    if (!c) return;
    const dur = 0.45;
    const bufferSize = Math.floor(c.sampleRate * dur);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 520;
    filter.Q.value = 2.2;
    const gain = c.createGain();
    gain.gain.value = 0.09;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  function playFootstep(isSprint) {
    const c = ensureContext();
    if (!c) return;
    const bufferSize = Math.floor(c.sampleRate * 0.07);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = isSprint ? 430 : 280;
    const gain = c.createGain();
    gain.gain.value = isSprint ? 0.15 : 0.08;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  function playMetalStep(volume) {
    const c = ensureContext();
    if (!c || volume <= 0.01) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(115 + Math.random() * 40, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
    gain.gain.setValueAtTime(Math.min(0.3, volume * 0.34), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  // Note de saxophone lugubre de Jazzy le pingouin
  function playJazzySax(volume) {
    const c = ensureContext();
    if (!c || volume <= 0.02) return;
    const now = c.currentTime;
    const notes = [233.08, 277.18, 311.13, 220.0];
    const freq = notes[Math.floor(Math.random() * notes.length)];
    const osc = c.createOscillator();
    const filter = c.createBiquadFilter();
    const gain = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.linearRampToValueAtTime(freq * 0.96, now + 0.55);
    filter.type = 'bandpass';
    filter.frequency.value = 780;
    filter.Q.value = 3.0;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(Math.min(0.18, volume * 0.2), now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.65);
  }

  function playDossierPickup() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [440, 554.37, 659.25].forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.12, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.22);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.25);
    });
  }

  function playSavePoint() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.13, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.26);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.28);
    });
  }

  function playLocker() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(88, now + 0.18);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  function playHeartbeat(intensity, dt) {
    if (intensity <= 0.05) {
      heartbeatTimer = 0;
      return;
    }
    heartbeatTimer -= dt;
    if (heartbeatTimer > 0) return;
    heartbeatTimer = Math.max(0.32, 1.05 - intensity * 0.68);

    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [0, 0.14].forEach((offset, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(i === 0 ? 64 : 52, now + offset);
      osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.12);
      gain.gain.setValueAtTime(intensity * (i === 0 ? 0.25 : 0.17), now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.15);
    });
  }

  function playJumpscare() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;

    const bufferSize = Math.floor(c.sampleRate * 1.1);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.65));
    }
    const noise = c.createBufferSource();
    noise.buffer = buffer;
    const nGain = c.createGain();
    nGain.gain.setValueAtTime(0.36, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
    noise.connect(nGain);
    nGain.connect(c.destination);
    noise.start(now);

    [410, 610, 880, 1260].forEach((freq) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.6, now + 0.95);
      g.gain.setValueAtTime(0.13, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.98);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + 1.0);
    });
  }

  function playSixAM() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const chime = [
      { f: 659.25, t: 0.0 },
      { f: 523.25, t: 0.35 },
      { f: 587.33, t: 0.7 },
      { f: 392.0, t: 1.05 },
      { f: 392.0, t: 1.6 },
      { f: 587.33, t: 1.95 },
      { f: 659.25, t: 2.3 },
      { f: 523.25, t: 2.65 }
    ];
    chime.forEach((n) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(0.17, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + 0.55);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + 0.6);
    });
  }

  return {
    startAmbience,
    setAmbienceVolume,
    playClick,
    playMaskToggle,
    playMaskBreath,
    playFootstep,
    playMetalStep,
    playJazzySax,
    playDossierPickup,
    playSavePoint,
    playLocker,
    playHeartbeat,
    playJumpscare,
    playSixAM
  };
})();
