/**
 * ==========================================================================
 * MOTOR DE AUDIO PROCEDURAL (WEB AUDIO API — CERO ARCHIVOS .MP3 EXTERNOS)
 * ==========================================================================
 * Sintetiza:
 * - Melodía cálida tipo cajita musical / piano suave con delay envolvente
 * - Campanadas de medianoche (12:00 a. m.)
 * - Destellos interactivos, candado anti-trampa, flip cards, vales
 * - Latido real cálido (lub-dub) para el abrazo a la distancia
 */

class ProceduralAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.delayNode = null;
    this.feedbackGain = null;
    this.isMusicPlaying = false;
    this.isMuted = false;
    this.melodyTimer = null;
    this.noteStep = 0;

    // Progresión cálida de Año Nuevo (Cajita musical / Piano íntimo en Fa Mayor / Do Mayor)
    // Frecuencias en Hz con silencios (0) para respirar con delicadeza
    this.melodySequence = [
      { f: 523.25, b: 261.63, d: 0.75 }, // C5 + C4
      { f: 659.25, b: 0,      d: 0.65 }, // E5
      { f: 783.99, b: 0,      d: 0.80 }, // G5
      { f: 740.00, b: 0,      d: 0.55 }, // F#5/G grace -> reemplazado abajo por B4/A4 cálido
      { f: 659.25, b: 220.00, d: 0.90 }, // E5 + A3
      { f: 587.33, b: 0,      d: 0.65 }, // D5
      { f: 523.25, b: 0,      d: 0.85 }, // C5
      { f: 440.00, b: 174.61, d: 0.80 }, // A4 + F3
      { f: 523.25, b: 0,      d: 0.65 }, // C5
      { f: 659.25, b: 0,      d: 0.75 }, // E5
      { f: 587.33, b: 196.00, d: 0.95 }, // D5 + G3
      { f: 493.88, b: 0,      d: 0.65 }, // B4
      { f: 523.25, b: 261.63, d: 1.35 }, // C5 + C4 (reposo)
      { f: 0,      b: 0,      d: 0.55 }
    ];
    // Ajustar nota 4 a A5 (880 Hz) para una cadencia tierna tipo cajita musical
    this.melodySequence[3].f = 880.0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.65, this.ctx.currentTime);

      // Red de eco suave tipo sala cálida (reverb ligero procedural)
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.setValueAtTime(0.32, this.ctx.currentTime);

      this.feedbackGain = this.ctx.createGain();
      this.feedbackGain.gain.setValueAtTime(0.26, this.ctx.currentTime);

      const wetFilter = this.ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.setValueAtTime(1800, this.ctx.currentTime);

      this.delayNode.connect(wetFilter);
      wetFilter.connect(this.feedbackGain);
      this.feedbackGain.connect(this.delayNode);
      wetFilter.connect(this.masterGain);

      this.masterGain.connect(this.ctx.destination);
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Nota individual de cajita musical / piano de fieltro
   */
  playMusicBoxTone(freq, duration = 1.4, gainLevel = 0.11, wave = 'sine', withOvertones = true) {
    if (this.isMuted || !this.init() || !freq) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainLevel, now + 0.022);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(this.masterGain);
    env.connect(this.delayNode);

    osc.start(now);
    osc.stop(now + duration + 0.04);

    // Armónico cristalino sutil de cajita musical (octava + quinta suave)
    if (withOvertones) {
      const overtone = this.ctx.createOscillator();
      const overEnv = this.ctx.createGain();
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now);

      overEnv.gain.setValueAtTime(0.0001, now);
      overEnv.gain.linearRampToValueAtTime(gainLevel * 0.22, now + 0.012);
      overEnv.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.45);

      overtone.connect(overEnv);
      overEnv.connect(this.masterGain);
      overtone.start(now);
      overtone.stop(now + duration * 0.5);
    }
  }

  toggleMusic() {
    this.init();
    if (this.isMusicPlaying) {
      this.stopMusic();
      this.isMuted = true;
      return false;
    } else {
      this.isMuted = false;
      this.startMusic();
      return true;
    }
  }

  startMusic() {
    if (this.isMusicPlaying || this.isMuted) return;
    if (!this.init()) return;

    this.isMusicPlaying = true;
    const scheduleNext = () => {
      if (!this.isMusicPlaying || this.isMuted) return;
      const step = this.melodySequence[this.noteStep % this.melodySequence.length];
      this.noteStep++;

      if (step.f > 0) {
        this.playMusicBoxTone(step.f, 1.65, 0.085, 'sine', true);
      }
      if (step.b > 0) {
        this.playMusicBoxTone(step.b, 2.1, 0.055, 'triangle', false);
      }

      this.melodyTimer = window.setTimeout(scheduleNext, step.d * 1000);
    };

    scheduleNext();
  }

  stopMusic() {
    this.isMusicPlaying = false;
    if (this.melodyTimer) {
      clearTimeout(this.melodyTimer);
      this.melodyTimer = null;
    }
  }

  /**
   * Sonido juguetón cuando intenta abrir el candado antes de las 12
   */
  playDenyLock() {
    if (this.isMuted || !this.init()) return;
    const now = this.ctx.currentTime;
    const notes = [587.33, 466.16]; // D5 -> Bb4 juguetón

    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);

      g.gain.setValueAtTime(0.0001, now + idx * 0.085);
      g.gain.linearRampToValueAtTime(0.09, now + idx * 0.085 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.085 + 0.18);

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.2);
    });
  }

  /**
   * Destello cristalino al abrir una mini-cápsula o interactuar
   */
  playSparkleChime() {
    if (this.isMuted || !this.init()) return;
    const freqs = [659.25, 783.99, 1046.5, 1318.5];
    freqs.forEach((f, i) => {
      window.setTimeout(() => {
        this.playMusicBoxTone(f, 0.9, 0.065, 'sine', true);
      }, i * 65);
    });
  }

  /**
   * Tick suave para los últimos 10 segundos antes de medianoche
   */
  playCountdownTick(isFinalThree = false) {
    if (this.isMuted || !this.init()) return;
    const freq = isFinalThree ? 880 : 659.25;
    this.playMusicBoxTone(freq, 0.28, isFinalThree ? 0.08 : 0.045, 'sine', false);
  }

  /**
   * Campanadas cálidas de Medianoche + inicio de la melodía
   */
  playMidnightBells() {
    if (this.isMuted || !this.init()) return;

    // 4 campanadas solemnes y cálidas + acorde luminoso
    const bellFreqs = [523.25, 659.25, 783.99, 1046.5];
    for (let b = 0; b < 4; b++) {
      window.setTimeout(() => {
        if (this.isMuted) return;
        bellFreqs.forEach((f, idx) => {
          this.playMusicBoxTone(f, 2.4, idx === 0 ? 0.12 : 0.045, 'sine', true);
        });
      }, b * 780);
    }

    // Iniciar melodía de cajita musical automáticamente tras las primeras campanadas
    window.setTimeout(() => {
      if (!this.isMuted && !this.isMusicPlaying) {
        this.startMusic();
        window.dispatchEvent(new CustomEvent('sami:audioStateChanged', { detail: { playing: true } }));
      }
    }, 1800);
  }

  /**
   * Explosión lejana y destello suave de fuegos artificiales
   */
  playFireworkBloom() {
    if (this.isMuted || !this.init()) return;
    const now = this.ctx.currentTime;

    // Soplo grave filtrado (sin estridencia)
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.28);
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.32));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(360, now);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.27);

    noise.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    noise.start(now);
  }

  /**
   * Sonido sutil al voltear una tarjeta de recuerdos
   */
  playCardFlip() {
    if (this.isMuted || !this.init()) return;
    this.playMusicBoxTone(783.99, 0.45, 0.05, 'sine', false);
    window.setTimeout(() => {
      this.playMusicBoxTone(987.77, 0.55, 0.045, 'sine', false);
    }, 55);
  }

  /**
   * Arpegio festivo al reclamar un Vale Dorado de 2027
   */
  playVoucherClaim() {
    if (this.isMuted || !this.init()) return;
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((n, idx) => {
      window.setTimeout(() => {
        this.playMusicBoxTone(n, 1.1, 0.075, 'sine', true);
      }, idx * 70);
    });
  }

  /**
   * Latido cálido (lub-dub) mientras mantiene presionado el botón de abrazo
   */
  playHeartbeatLubDub() {
    if (this.isMuted || !this.init()) return;
    const now = this.ctx.currentTime;

    const thump = (offset, startFreq, peakGain) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(36, now + offset + 0.16);

      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(peakGain, now + offset + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.2);

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.22);
    };

    thump(0, 74, 0.22);     // Lub
    thump(0.22, 62, 0.16);  // Dub
  }

  /**
   * Acorde cálido cuando se completa el Abrazo de Medianoche (2s)
   */
  playEmbraceComplete() {
    if (this.isMuted || !this.init()) return;
    const chord = [261.63, 329.63, 392.00, 493.88, 587.33]; // Cmaj9 cálido
    chord.forEach((f, i) => {
      window.setTimeout(() => {
        this.playMusicBoxTone(f, 2.5, 0.08, 'sine', true);
      }, i * 55);
    });
  }
}

window.samiAudio = new ProceduralAudioEngine();
