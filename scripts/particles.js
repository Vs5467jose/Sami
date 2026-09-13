/**
 * Starry Night, Rose Petals & Magic Sparkles Canvas Engine
 * Generates floating rose petals, ambient stars, and sparkle bursts on user touch.
 */

class ParticleEngine {
  constructor() {
    this.bgCanvas = document.getElementById('canvas-bg');
    this.sparkleCanvas = document.getElementById('canvas-sparkles');

    this.bgCtx = this.bgCanvas ? this.bgCanvas.getContext('2d') : null;
    this.sparkleCtx = this.sparkleCanvas ? this.sparkleCanvas.getContext('2d') : null;

    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.stars = [];
    this.petals = [];
    this.sparkles = [];

    this.maxStars = 60;
    this.maxPetals = 26;

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());

    // Generate stars
    for (let i = 0; i < this.maxStars; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        radius: 0.5 + Math.random() * 1.5,
        alpha: 0.2 + Math.random() * 0.8,
        twinkleSpeed: 0.01 + Math.random() * 0.02,
        twinkleOffset: Math.random() * Math.PI * 2
      });
    }

    // Generate floating petals
    for (let i = 0; i < this.maxPetals; i++) {
      this.petals.push(this.createPetal(true));
    }

    this.animate();
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    if (this.bgCanvas) {
      this.bgCanvas.width = this.width;
      this.bgCanvas.height = this.height;
    }
    if (this.sparkleCanvas) {
      this.sparkleCanvas.width = this.width;
      this.sparkleCanvas.height = this.height;
    }
  }

  createPetal(randomY = false) {
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : -20,
      size: 6 + Math.random() * 10,
      speedY: 0.6 + Math.random() * 1.1,
      speedX: -0.3 + Math.random() * 0.6,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.025,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.02 + Math.random() * 0.02,
      alpha: 0.4 + Math.random() * 0.45,
      color: Math.random() > 0.4 ? '#fda4af' : '#fb7185'
    };
  }

  addClickSparkles(x, y, count = 24) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 6.5;
      this.sparkles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        alpha: 1.0,
        decay: 0.02 + Math.random() * 0.025,
        size: 3 + Math.random() * 5,
        color: ['#fde047', '#fda4af', '#f43f5e', '#fff', '#fbcfe8'][Math.floor(Math.random() * 5)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.2
      });
    }
  }

  animate() {
    // Clear
    if (this.bgCtx) this.bgCtx.clearRect(0, 0, this.width, this.height);
    if (this.sparkleCtx) this.sparkleCtx.clearRect(0, 0, this.width, this.height);

    // 1. Draw Twinkling Stars
    if (this.bgCtx) {
      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        s.twinkleOffset += s.twinkleSpeed;
        const currentAlpha = Math.max(0.1, s.alpha * (0.5 + 0.5 * Math.sin(s.twinkleOffset)));

        this.bgCtx.beginPath();
        this.bgCtx.fillStyle = `rgba(255, 230, 240, ${currentAlpha})`;
        this.bgCtx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        this.bgCtx.fill();
      }

      // 2. Draw Floating Rose Petals
      for (let i = 0; i < this.petals.length; i++) {
        const p = this.petals[i];
        p.sway += p.swaySpeed;
        p.x += Math.sin(p.sway) * 0.8 + p.speedX;
        p.y += p.speedY;
        p.rotation += p.rotationSpeed;

        this.bgCtx.save();
        this.bgCtx.translate(p.x, p.y);
        this.bgCtx.rotate(p.rotation);
        this.bgCtx.globalAlpha = p.alpha;
        this.bgCtx.fillStyle = p.color;

        // Draw organic petal shape
        this.bgCtx.beginPath();
        this.bgCtx.moveTo(0, -p.size);
        this.bgCtx.bezierCurveTo(p.size * 0.8, -p.size * 0.5, p.size * 0.8, p.size * 0.5, 0, p.size);
        this.bgCtx.bezierCurveTo(-p.size * 0.8, p.size * 0.5, -p.size * 0.8, -p.size * 0.5, 0, -p.size);
        this.bgCtx.fill();

        this.bgCtx.restore();

        if (p.y > this.height + 25 || p.x < -30 || p.x > this.width + 30) {
          this.petals[i] = this.createPetal(false);
        }
      }
    }

    // 3. Draw Top Sparkle Bursts
    if (this.sparkleCtx && this.sparkles.length > 0) {
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const sp = this.sparkles[i];
        this.sparkleCtx.save();
        this.sparkleCtx.translate(sp.x, sp.y);
        this.sparkleCtx.rotate(sp.rotation);
        this.sparkleCtx.globalAlpha = sp.alpha;
        this.sparkleCtx.fillStyle = sp.color;

        // 4-point golden star
        const sz = sp.size;
        this.sparkleCtx.beginPath();
        this.sparkleCtx.moveTo(0, -sz);
        this.sparkleCtx.quadraticCurveTo(0, 0, sz, 0);
        this.sparkleCtx.quadraticCurveTo(0, 0, 0, sz);
        this.sparkleCtx.quadraticCurveTo(0, 0, -sz, 0);
        this.sparkleCtx.quadraticCurveTo(0, 0, 0, -sz);
        this.sparkleCtx.fill();

        this.sparkleCtx.restore();

        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.08;
        sp.vx *= 0.96;
        sp.rotation += sp.rotSpeed;
        sp.alpha -= sp.decay;

        if (sp.alpha <= 0) {
          this.sparkles.splice(i, 1);
        }
      }
    }

    requestAnimationFrame(() => this.animate());
  }
}

window.particleEngine = null;
window.addEventListener('DOMContentLoaded', () => {
  window.particleEngine = new ParticleEngine();
});
