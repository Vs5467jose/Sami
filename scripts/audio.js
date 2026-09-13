/**
 * Procedural Music Box & Ambient Piano Synthesizer
 * Pure Web Audio API: Dreamy chord arpeggios, gentle music box bells,
 * and tactile interaction sound effects. Zero external audio assets required.
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = true;
    this.melodyTimer = null;
    this.isInitialized = false;

    // Harmonic pentatonic frequencies (Warm C Major / Fmaj9 / A minor: F4, A4, C5, E5, G5, A5, C6)
    this.scale = [349.23, 440.00, 523.25, 659.25, 783.99, 880.00, 1046.50];
    this.chords = [
      [349.23, 440.00, 523.25, 659.25], // Fmaj7
      [392.00, 493.88, 587.33, 783.99], // G
      [329.63, 392.00, 493.88, 659.25], // Em7
      [440.00, 523.25, 659.25, 880.00]  // Am7
    ];
    this.chordIndex = 0;
  }

  /**
   * Initializes AudioContext upon user gesture
   */
  init() {
    if (this.isInitialized) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.isInitialized = true;
    } catch (e) {
      console.warn('Web Audio API not supported', e);
    }
  }

  async ensureContext() {
    if (!this.isInitialized) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }

  /**
   * Toggle music on/off
   */
  async toggleAudio() {
    await this.ensureContext();
    this.isMuted = !this.isMuted;

    if (this.isMuted) {
      this.stopMelody();
    } else {
      this.playOpeningArpeggio();
      this.startMelody();
    }

    return !this.isMuted;
  }

  /**
   * Plays a single gentle music-box bell tone
   */
  playBell(freq, volume = 0.08, decay = 2.4) {
    if (this.isMuted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2.005, now); // soft harmonic chime

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(volume, now + 0.03);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + decay + 0.1);
      osc2.stop(now + decay + 0.1);
    } catch (e) {}
  }

  /**
   * Plays opening chord progression when flowers bloom
   */
  playOpeningArpeggio() {
    if (this.isMuted || !this.ctx) return;
    const notes = [349.23, 440.00, 523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playBell(freq, 0.07, 2.8);
      }, idx * 160);
    });
  }

  /**
   * Generative gentle music progression
   */
  startMelody() {
    this.stopMelody();
    if (this.isMuted) return;

    const playStep = () => {
      if (this.isMuted) return;

      const currentChord = this.chords[this.chordIndex % this.chords.length];
      const note = currentChord[Math.floor(Math.random() * currentChord.length)];
      
      this.playBell(note, 0.06, 2.6);

      if (Math.random() > 0.6) {
        setTimeout(() => {
          if (!this.isMuted) {
            const highNote = this.scale[Math.floor(Math.random() * this.scale.length)];
            this.playBell(highNote, 0.04, 2.0);
          }
        }, 350);
      }

      this.chordIndex++;
      const nextDelay = 1600 + Math.random() * 1800;
      this.melodyTimer = setTimeout(playStep, nextDelay);
    };

    playStep();
  }

  stopMelody() {
    if (this.melodyTimer) {
      clearTimeout(this.melodyTimer);
      this.melodyTimer = null;
    }
  }

  /**
   * Sound on flower touch
   */
  playSparkleSound() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, i) => {
      setTimeout(() => {
        this.playBell(freq, 0.07, 1.4);
      }, i * 75);
    });
  }

  /**
   * Sound on letter open
   */
  playLetterOpenSound() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    const notes = [440.00, 523.25, 659.25, 880.00];
    notes.forEach((freq, i) => {
      setTimeout(() => {
        this.playBell(freq, 0.08, 1.8);
      }, i * 90);
    });
  }

  /**
   * Playful denial buzz for sticker button
   */
  playDenialSound() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.setValueAtTime(165, now + 0.12);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.36);
    } catch (e) {}
  }

  playPopSound() {
    this.ensureContext();
    if (this.isMuted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(580, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.12);
    } catch (e) {}
  }
}

window.soundEngine = new SoundEngine();
