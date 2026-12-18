// Upbeat, bright, modern indie synth-funk Web Audio soundtrack & SFX engine
// - Auto-starting one-shot energetic modern intro logo theme (~6.2s in C major, ZERO pirate vibes!)
// - Bouncy, cheerful, rhythmic gameplay music beds (Open Space modern funk vs HR upbeat nu-disco lounge)
// - Crisp slap-free filtered synth bass, Rhodes/clav chords, punchy modern beat, soft delay sheen.

const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

const SEMI = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const N = (name) => {
  const m = /^([A-G][b#]?)(-?\d)$/.exec(name);
  return m ? (parseInt(m[2], 10) + 1) * 12 + SEMI[m[1]] : null;
};

// =========================================================================
// GAMEPLAY GROOVE 1: Open Space — "Sprint del Venerdì" (116 BPM, upbeat bright G major funk)
// Cheerful, rhythmic, playful modern indie game groove — NO sad slow drones, NO pirate horns!
// =========================================================================
const BED_OPEN_SPACE = {
  bpm: 116,
  steps: 32, // 4 bouncy bars (8 eighth-notes per bar)
  bass: [
    'G2', null, 'G2', 'B2', 'D3', null, 'B2', null,
    'E2', null, 'E2', 'G2', 'B2', null, 'G2', null,
    'C3', null, 'C3', 'E3', 'G3', null, 'E3', 'D3',
    'D3', null, 'A2', 'D3', 'F#3', null, 'E3', 'D3',
  ],
  chords: [
    ['G3', 'B3', 'D4', 'F#4'], null, null, ['G3', 'B3', 'D4', 'F#4'], null, null, ['G3', 'B3', 'D4', 'F#4'], null,
    ['E3', 'G3', 'B3', 'D4'],  null, null, ['E3', 'G3', 'B3', 'D4'],  null, null, ['E3', 'G3', 'B3', 'D4'],  null,
    ['C4', 'E4', 'G4', 'B4'],  null, null, ['C4', 'E4', 'G4', 'B4'],  null, null, ['C4', 'E4', 'G4', 'B4'],  null,
    ['D4', 'F#4', 'A4', 'C5'], null, ['D4', 'F#4', 'A4', 'C5'], null, ['D4', 'F#4', 'A4', 'C5'], null, null, null,
  ],
  // Light, sparkling rhythmic pluck counter-pattern (bright & groovy, leaves room for dialogs!)
  pluck: [
    null, 'D5', null, null, 'B4', null, 'G4', null,
    null, 'B4', null, null, 'G4', null, 'E5', null,
    null, 'G5', null, 'E5', null, null, 'C5', null,
    null, 'F#5', null, 'D5', 'A4', null, 'B4', null,
  ],
  kick:  [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,1,0, 1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0],
  snare: [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0, 0,1,0,1],
  hat:   [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
  vol: 0.44,
};

// =========================================================================
// GAMEPLAY GROOVE 2: Ufficio HR — "Happy Place Nu-Disco" (118 BPM, cheerful bright F major)
// Playful, ironic upbeat corporate pop-funk groove!
// =========================================================================
const BED_HR_OFFICE = {
  bpm: 118,
  steps: 32,
  bass: [
    'F2', null, 'F3', null, 'C3', null, 'F2', 'G2',
    'D3', null, 'D3', 'F3', 'A2', null, 'C3', null,
    'G2', null, 'G3', null, 'D3', null, 'Bb2', 'D3',
    'C3', null, 'G2', 'C3', 'E3', null, 'D3', 'C3',
  ],
  chords: [
    null, ['F3', 'A3', 'C4', 'E4'], null, null, ['F3', 'A3', 'C4', 'E4'], null, ['F3', 'A3', 'C4', 'E4'], null,
    null, ['D4', 'F4', 'A4', 'C5'], null, null, ['D4', 'F4', 'A4', 'C5'], null, ['D4', 'F4', 'A4', 'C5'], null,
    null, ['G3', 'Bb3', 'D4', 'F4'], null, null, ['G3', 'Bb3', 'D4', 'F4'], null, ['G3', 'Bb3', 'D4', 'F4'], null,
    ['C4', 'E4', 'G4', 'Bb4'], null, ['C4', 'E4', 'G4', 'Bb4'], null, ['C4', 'E4', 'G4', 'Bb4'], null, null, null,
  ],
  pluck: [
    'C5', null, 'A4', null, null, 'F5', null, 'E5',
    'D5', null, 'A4', null, null, 'D5', null, 'C5',
    'Bb4', null, 'D5', null, null, 'F5', null, 'D5',
    'E5', null, 'G5', null, 'E5', null, 'C5', null,
  ],
  kick:  [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,1,0],
  snare: [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0],
  hat:   [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
  vol: 0.42,
};

const BEDS = {
  open_space: BED_OPEN_SPACE,
  hr_office: BED_HR_OFFICE,
};

export class RetroAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.introGain = null;
    this.bedGain = null;
    this.bedFilter = null;
    this.echoSend = null;
    this.sfxGain = null;
    this.noiseBuffer = null;

    this.enabled = true;
    this.currentBed = 'open_space';
    this.bedTimer = null;
    this.nextStepTime = 0;
    this.stepIndex = 0;
    this.introStarted = false;
    this.inGameplay = false;
  }

  unlock() {
    if (!this.enabled) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.65;
      this.masterGain.connect(this.ctx.destination);

      this.introGain = this.ctx.createGain();
      this.introGain.gain.value = 0.72;
      this.introGain.connect(this.masterGain);

      this.bedFilter = this.ctx.createBiquadFilter();
      this.bedFilter.type = 'lowpass';
      this.bedFilter.frequency.value = 3400;

      this.bedGain = this.ctx.createGain();
      this.bedGain.gain.value = 0.0;
      this.bedGain.connect(this.bedFilter);
      this.bedFilter.connect(this.masterGain);

      // Subtle crisp delay sheen for modern indie plucks
      const delay = this.ctx.createDelay(0.5);
      delay.delayTime.value = 0.258; // dotted-ish 116 BPM bounce
      const fb = this.ctx.createGain();
      fb.gain.value = 0.22;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2100;
      const wet = this.ctx.createGain();
      wet.gain.value = 0.22;

      this.echoSend = this.ctx.createGain();
      this.echoSend.gain.value = 1;
      this.echoSend.connect(delay);
      delay.connect(lp);
      lp.connect(fb);
      fb.connect(delay);
      lp.connect(wet);
      wet.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.62;
      this.sfxGain.connect(this.masterGain);

      const len = Math.floor(this.ctx.sampleRate * 0.4);
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.stopIntroTheme(0.08);
      this.stopBed();
    } else {
      this.unlock();
      if (this.inGameplay) {
        this.startBed(this.currentBed);
      } else {
        this.playTitleIntroTheme(true);
      }
    }
    return this.enabled;
  }

  // Auto-playing one-shot upbeat modern synth-pop/funk intro theme (~6s, bright C major!)
  // Plays ONLY on the logo screen, then ends cleanly — NO loop!
  playTitleIntroTheme(force = false) {
    if (!this.enabled || this.inGameplay) return;
    if (this.introStarted && !force) return;
    this.unlock();
    if (!this.ctx) return;

    // Wait until AudioContext is actually running before marking introStarted
    // (if browser autoplay policy blocks initial load, we'll auto-fire on first gesture!)
    if (this.ctx.state !== 'running' && !force) {
      return;
    }

    this.stopIntroTheme(0.05);
    this.introStarted = true;

    const now = this.ctx.currentTime + 0.04;
    this.introGain.gain.cancelScheduledValues(now);
    this.introGain.gain.setValueAtTime(0.72, now);

    // 126 BPM cheerful bouncy synth-funk motif: Cmaj7 -> Am7 -> Fmaj7 -> G7 -> Cmaj9
    const step = 60 / 126 / 2; // ~0.238s eighth note
    const bass = [
      'C3', null, 'C3', 'E3', 'G3', null, 'E3', null,
      'A2', null, 'A2', 'C3', 'E3', null, 'C3', null,
      'F2', null, 'F2', 'A2', 'C3', null, 'D3', null,
      'G2', null, 'B2', 'D3', 'C3', null, null, null,
    ];
    const lead = [
      'E5', null, 'G5', 'A5', 'G5', null, 'E5', 'D5',
      'C5', null, 'E5', 'G5', 'A5', null, 'G5', null,
      'A5', null, 'G5', 'F5', 'E5', null, 'C5', 'D5',
      'E5', 'F5', 'G5', 'B5', 'C6', null, null, null,
    ];
    const chords = [
      ['C4','E4','G4','B4'], null, null, ['C4','E4','G4','B4'], null, null, ['C4','E4','G4','B4'], null,
      ['A3','C4','E4','G4'], null, null, ['A3','C4','E4','G4'], null, null, ['A3','C4','E4','G4'], null,
      ['F3','A3','C4','E4'], null, null, ['F3','A3','C4','E4'], null, null, ['F3','A3','C4','E4'], null,
      ['G3','B3','D4','F4'], null, ['G3','B3','D4','F4'], null, ['C4','E4','G4','B4','D5'], null, null, null,
    ];

    for (let i = 0; i < 32; i++) {
      const t = now + i * step;
      if (bass[i]) this.playFunkBass(hz(N(bass[i])), t, step * 1.45, 0.24, this.introGain);
      if (lead[i]) this.playModernSynth(hz(N(lead[i])), t, i === 28 ? step * 4.2 : step * 1.5, 0.14, this.introGain, true);
      if (chords[i]) this.playBrightChord(chords[i], t, i === 28 ? step * 4.5 : step * 0.9, 0.06, this.introGain);

      if (i % 4 === 0 && i <= 28) this.playKick(t, 0.24, this.introGain);
      if (i % 4 === 2 && i < 28) this.playSnare(t, 0.09, this.introGain);
      if (i < 28) this.playHat(t, i % 2 === 0 ? 0.036 : 0.022, this.introGain);
    }

    const totalEnd = now + 32 * step;
    this.introGain.gain.setValueAtTime(0.72, totalEnd - 0.35);
    this.introGain.gain.linearRampToValueAtTime(0.0001, totalEnd + 0.65);
  }

  stopIntroTheme(fadeSec = 0.28) {
    if (!this.ctx || !this.introGain) return;
    const now = this.ctx.currentTime;
    this.introGain.gain.cancelScheduledValues(now);
    this.introGain.gain.setValueAtTime(this.introGain.gain.value, now);
    this.introGain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
  }

  // Smoothly stop the logo intro and kick in the upbeat rhythmic gameplay bed!
  enterGameplayBed(roomId = 'open_space') {
    this.inGameplay = true;
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;
    this.stopIntroTheme(0.32);
    this.startBed(roomId);
  }

  setTrack(roomId) {
    if (!BEDS[roomId]) return;
    this.currentBed = roomId;
    if (this.bedGain && this.ctx && this.inGameplay) {
      this.bedGain.gain.setTargetAtTime(BEDS[roomId].vol, this.ctx.currentTime, 0.25);
    }
    if (this.enabled && this.inGameplay && !this.bedTimer) {
      this.startBed(roomId);
    }
  }

  startBed(roomId = null) {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    if (roomId && BEDS[roomId]) {
      this.currentBed = roomId;
    }
    this.bedGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.bedGain.gain.setTargetAtTime(BEDS[this.currentBed].vol, this.ctx.currentTime, 0.25);

    if (this.bedTimer) return;
    this.stepIndex = 0;
    this.nextStepTime = this.ctx.currentTime + 0.08;

    this.bedTimer = setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const bed = BEDS[this.currentBed];
      const stepDur = 60 / bed.bpm / 2;

      while (this.nextStepTime < this.ctx.currentTime + 0.13) {
        const i = this.stepIndex % bed.steps;
        const swing = i % 2 === 1 ? stepDur * 0.07 : 0;
        const t = this.nextStepTime + swing;
        this.scheduleBedStep(bed, i, t, stepDur);
        this.nextStepTime += stepDur;
        this.stepIndex = (this.stepIndex + 1) % bed.steps;
      }
    }, 25);
  }

  stopBed() {
    if (this.bedTimer) {
      clearInterval(this.bedTimer);
      this.bedTimer = null;
    }
    if (this.bedGain && this.ctx) {
      this.bedGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.1);
    }
  }

  scheduleBedStep(bed, i, t, stepDur) {
    if (bed.bass[i]) this.playFunkBass(hz(N(bed.bass[i])), t, stepDur * 1.4, 0.22, this.bedGain);
    if (bed.chords[i]) this.playBrightChord(bed.chords[i], t, stepDur * 0.95, 0.052, this.bedGain);
    if (bed.pluck[i]) this.playPluck(hz(N(bed.pluck[i])), t, stepDur * 1.2, 0.075, this.bedGain, true);
    if (bed.kick[i]) this.playKick(t, 0.2, this.bedGain);
    if (bed.snare[i]) this.playSnare(t, 0.068, this.bedGain);
    if (bed.hat[i]) this.playHat(t, i % 2 === 0 ? 0.032 : 0.018, this.bedGain);
  }

  // ===== Upbeat Modern Synth Patches =====

  playModernSynth(freq, t, dur, vol, dest, sendEcho) {
    // Bright cheerful indie synth-pop lead (detuned triangle + gentle square sparkle)
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    o1.type = 'sawtooth';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 1.005, t);

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(freq * 4.8, t);
    flt.frequency.exponentialRampToValueAtTime(Math.max(700, freq * 2.2), t + dur);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    o1.connect(flt);
    o2.connect(flt);
    flt.connect(g);
    g.connect(dest);
    if (sendEcho) g.connect(this.echoSend);

    o1.start(t); o2.start(t);
    o1.stop(t + dur + 0.03); o2.stop(t + dur + 0.03);
  }

  playPluck(freq, t, dur, vol, dest, sendEcho) {
    const o = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, t);
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(freq * 5, t);
    flt.frequency.exponentialRampToValueAtTime(Math.max(500, freq * 1.8), t + dur);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    o.connect(flt);
    flt.connect(g);
    g.connect(dest);
    if (sendEcho) g.connect(this.echoSend);

    o.start(t);
    o.stop(t + dur + 0.02);
  }

  playFunkBass(freq, t, dur, vol, dest) {
    const o = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    o.type = 'sawtooth';
    sub.type = 'triangle';
    o.frequency.setValueAtTime(freq, t);
    sub.frequency.setValueAtTime(freq, t);

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(freq * 5.5, t);
    flt.frequency.exponentialRampToValueAtTime(Math.max(240, freq * 2.0), t + dur * 0.7);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    o.connect(flt);
    sub.connect(flt);
    flt.connect(g);
    g.connect(dest);

    o.start(t); sub.start(t);
    o.stop(t + dur + 0.02); sub.stop(t + dur + 0.02);
  }

  playBrightChord(notes, t, dur, vol, dest) {
    notes.forEach((n) => {
      const o = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(hz(N(n)), t);
      flt.type = 'lowpass';
      flt.frequency.value = 2100;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(flt);
      flt.connect(g);
      g.connect(dest);
      o.start(t);
      o.stop(t + dur + 0.02);
    });
  }

  playKick(t, vol, dest) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(132, t);
    o.frequency.exponentialRampToValueAtTime(44, t + 0.11);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + 0.16);
  }

  playSnare(t, vol, dest) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = 2100;
    flt.Q.value = 1.1;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
    src.connect(flt);
    flt.connect(g);
    g.connect(dest);
    src.start(t);
    src.stop(t + 0.09);
  }

  playHat(t, vol, dest) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'highpass';
    flt.frequency.value = 6600;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
    src.connect(flt);
    flt.connect(g);
    g.connect(dest);
    src.start(t);
    src.stop(t + 0.04);
  }

  // ===== SFX Helpers =====

  tone(freq, dur = 0.08, type = 'square', vol = 0.08, endFreq = null) {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    }
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  noiseBurst(dur = 0.04, vol = 0.05, cutoff = 1200) {
    if (!this.enabled || !this.ctx || !this.noiseBuffer || this.ctx.state !== 'running') return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'highpass';
    flt.frequency.value = cutoff;
    const g = this.ctx.createGain();
    const now = this.ctx.currentTime;
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + dur + 0.01);
  }

  playClick() {
    this.unlock();
    this.tone(540, 0.035, 'triangle', 0.055, 360);
  }

  playStep() {
    this.tone(115 + Math.random() * 25, 0.045, 'triangle', 0.04, 65);
  }

  playVoice(who = 'marco') {
    if (!this.enabled || !this.ctx) return;
    const base = who === 'silvia' ? 440 : who === 'system' ? 620 : 220;
    const jitter = (Math.random() - 0.5) * 70;
    this.tone(base + jitter, 0.04, who === 'silvia' ? 'triangle' : 'square', 0.032);
  }

  playPickup() {
    this.unlock();
    this.tone(392, 0.07, 'triangle', 0.09);
    setTimeout(() => this.tone(523.3, 0.08, 'triangle', 0.09), 60);
    setTimeout(() => this.tone(659.3, 0.16, 'sine', 0.11), 120);
  }

  playError() {
    this.unlock();
    this.tone(195, 0.13, 'sawtooth', 0.07, 130);
    setTimeout(() => this.tone(145, 0.18, 'sawtooth', 0.07, 98), 115);
  }

  playStamp() {
    this.unlock();
    this.tone(135, 0.15, 'sawtooth', 0.12, 42);
    this.noiseBurst(0.08, 0.08, 800);
  }

  playLocker(opening = true) {
    this.unlock();
    if (opening) {
      this.tone(240, 0.14, 'sawtooth', 0.055, 360);
      setTimeout(() => this.tone(180, 0.09, 'square', 0.06, 110), 180);
    } else {
      this.tone(260, 0.08, 'sawtooth', 0.055, 130);
      setTimeout(() => this.noiseBurst(0.06, 0.06, 700), 60);
    }
  }

  playCoffee() {
    this.unlock();
    for (let i = 0; i < 6; i++) {
      setTimeout(() => this.tone(280 + i * 50 + Math.random() * 25, 0.08, 'sine', 0.07), i * 85);
    }
  }

  playDoor() {
    this.unlock();
    this.tone(220, 0.09, 'triangle', 0.075, 160);
    setTimeout(() => this.tone(310, 0.13, 'triangle', 0.075, 240), 90);
  }

  // Upbeat modern victory chord fanfare
  playWin() {
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime + 0.04;
    this.playBrightChord(['C4', 'E4', 'G4', 'B4', 'D5'], now, 1.4, 0.09, this.sfxGain);
    this.playModernSynth(hz(N('G5')), now + 0.0, 0.25, 0.13, this.sfxGain, true);
    this.playModernSynth(hz(N('A5')), now + 0.14, 0.25, 0.13, this.sfxGain, true);
    this.playModernSynth(hz(N('B5')), now + 0.28, 0.28, 0.14, this.sfxGain, true);
    this.playModernSynth(hz(N('C6')), now + 0.44, 1.0, 0.15, this.sfxGain, true);
  }
}
