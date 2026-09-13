/**
 * Main Application Controller & Story Orchestration
 * Coordinates state transitions: Psychology Intro -> Blooming Flower -> Letter Reveal
 */

class AppController {
  constructor() {
    this.state = 'intro'; // 'intro' | 'bloomed'
    this.btnBloom = document.getElementById('btnBloom');
    this.audioToggleBtn = document.getElementById('audioToggleBtn');
    this.replayBtn = document.getElementById('replayBtn');
    this.introCard = document.getElementById('introCard');
    this.bloomStage = document.getElementById('bloomStage');
    this.letterCard = document.getElementById('letterCard');
    this.openLetterBtn = document.getElementById('openLetterBtn');

    this.init();
  }

  init() {
    // 1. CTA Button: "Hacer florecer tu regalo"
    if (this.btnBloom) {
      this.btnBloom.addEventListener('click', () => this.handleBloomSequence());
    }

    // 2. Audio Toggle Button
    if (this.audioToggleBtn) {
      this.audioToggleBtn.addEventListener('click', () => this.handleAudioToggle());
    }

    // 3. Replay Experience
    if (this.replayBtn) {
      this.replayBtn.addEventListener('click', () => this.resetExperience());
    }

    // Current Date Display
    const dateElement = document.getElementById('currentDateDisplay');
    if (dateElement) {
      const options = { year: 'numeric', month: 'long', day: 'numeric' };
      dateElement.textContent = new Date().toLocaleDateString('es-ES', options);
    }
  }

  /**
   * Main Bloom Sequence
   */
  async handleBloomSequence() {
    if (this.state !== 'intro') return;
    this.state = 'bloomed';

    // 1. Audio initialization & start gentle melody
    if (window.soundEngine) {
      await window.soundEngine.ensureContext();
      if (window.soundEngine.isMuted) {
        await window.soundEngine.toggleAudio();
        if (this.audioToggleBtn) this.audioToggleBtn.classList.add('playing');
      }
    }

    // 2. Hide Intro Card smoothly
    if (this.introCard) {
      this.introCard.classList.add('hidden');
    }

    // 3. Trigger Flower Engine blooming
    if (window.flowerEngine) {
      window.flowerEngine.bloom(() => {
        // Once flowers bloom, user sees the "Leer tu carta" button
        if (window.interactionsEngine) {
          window.interactionsEngine.showToast("🌸 Flores para ti", "Toca las flores o abre tu carta especial", "✨");
        }
      });
    }
  }

  /**
   * Toggles ambient audio playback
   */
  async handleAudioToggle() {
    if (window.soundEngine) {
      const isPlaying = await window.soundEngine.toggleAudio();
      if (this.audioToggleBtn) {
        if (isPlaying) {
          this.audioToggleBtn.classList.add('playing');
          this.audioToggleBtn.setAttribute('title', 'Música activada');
          if (window.interactionsEngine) {
            window.interactionsEngine.showToast("🎵 Música suave", "Melodía relajante activada", "✨");
          }
        } else {
          this.audioToggleBtn.classList.remove('playing');
          this.audioToggleBtn.setAttribute('title', 'Música silenciada');
        }
      }
    }
  }

  /**
   * Resets the experience back to the intro
   */
  resetExperience() {
    this.state = 'intro';

    if (this.introCard) {
      this.introCard.classList.remove('hidden');
    }

    if (this.bloomStage) {
      this.bloomStage.classList.remove('active');
    }

    if (this.letterCard) {
      this.letterCard.classList.remove('visible');
    }

    if (this.openLetterBtn) {
      this.openLetterBtn.style.display = 'none';
    }

    // Reset paragraphs
    document.querySelectorAll('.letter-paragraph').forEach(p => p.classList.remove('visible'));

    if (window.flowerEngine) window.flowerEngine.reset();

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (window.interactionsEngine) {
      window.interactionsEngine.showToast("🌸 Rincón de Samira", "Listo para volver a empezar...", "✨");
    }
  }
}

window.appController = null;
window.addEventListener('DOMContentLoaded', () => {
  window.appController = new AppController();
});
