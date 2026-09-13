/**
 * Procedural Flower Bouquet & Blooming Animation Engine
 * Handles organic vector blooming, interactive physics, sparkle particle triggers,
 * and reveals the letter button upon completing the blossom sequence.
 */

class FlowerEngine {
  constructor() {
    this.container = document.querySelector('.bouquet-container');
    this.svg = document.querySelector('.bouquet-svg');
    this.openLetterBtn = document.getElementById('openLetterBtn');
    this.isBloomed = false;

    this.init();
  }

  init() {
    if (!this.container) return;

    // Interactive tap/click on bouquet
    this.container.addEventListener('click', (e) => this.handleBouquetClick(e));
    this.container.addEventListener('touchstart', (e) => {
      const touch = e.touches[0];
      this.handleBouquetClick({ clientX: touch.clientX, clientY: touch.clientY });
    }, { passive: true });
  }

  /**
   * Triggers the organic blooming animation sequence
   */
  bloom(onComplete) {
    if (this.isBloomed) return;
    this.isBloomed = true;

    const bloomStage = document.getElementById('bloomStage');
    if (bloomStage) {
      bloomStage.classList.add('active');
    }

    // Trigger SVG draw and petal unfurl
    setTimeout(() => {
      if (this.svg) this.svg.classList.add('blooming');
      if (this.container) this.container.classList.add('blooming');

      // Burst of golden rose petals / confetti
      if (window.confetti) {
        window.confetti({
          particleCount: 50,
          spread: 80,
          origin: { y: 0.48 },
          colors: ['#fbcfe8', '#fda4af', '#f43f5e', '#fde047', '#fff']
        });
      }

      // After blooming finishes, display the "Leer tu carta" button
      setTimeout(() => {
        if (this.openLetterBtn) {
          this.openLetterBtn.style.display = 'inline-flex';
        }
        if (onComplete) onComplete();
      }, 1600);

    }, 200);
  }

  /**
   * Handles user tapping on the bouquet
   */
  handleBouquetClick(e) {
    const rect = this.container.getBoundingClientRect();
    const x = e.clientX || (rect.left + rect.width / 2);
    const y = e.clientY || (rect.top + rect.height / 2);

    // 1. Play chime audio
    if (window.soundEngine) {
      window.soundEngine.playSparkleSound();
    }

    // 2. Add sparkles via particleEngine canvas
    if (window.particleEngine) {
      window.particleEngine.addClickSparkles(x, y, 28);
    }

    // 3. Mini confetti burst
    if (window.confetti && Math.random() > 0.3) {
      window.confetti({
        particleCount: 22,
        spread: 55,
        startVelocity: 24,
        origin: {
          x: x / window.innerWidth,
          y: y / window.innerHeight
        },
        colors: ['#fda4af', '#fde047', '#f43f5e', '#fbcfe8']
      });
    }

    // 4. Little wobble animation on the SVG
    if (this.svg) {
      this.svg.style.transform = 'scale(1.12) rotate(3deg)';
      setTimeout(() => {
        this.svg.style.transform = 'scale(1) rotate(0deg)';
      }, 350);
    }

    // 5. Vibration feedback on mobile
    if (navigator.vibrate) {
      navigator.vibrate(25);
    }
  }

  reset() {
    this.isBloomed = false;
    if (this.svg) this.svg.classList.remove('blooming');
    if (this.container) this.container.classList.remove('blooming');
    if (this.openLetterBtn) this.openLetterBtn.style.display = 'none';
  }
}

window.flowerEngine = null;
window.addEventListener('DOMContentLoaded', () => {
  window.flowerEngine = new FlowerEngine();
});
