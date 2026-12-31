/**
 * ==========================================================================
 * MOTOR GRÁFICO CANVAS 2D A 60 FPS (CIELO, FUEGOS ARTIFICIALES Y PARTÍCULAS)
 * ==========================================================================
 * - Cielo estrellado nocturno con titileo orgánico y estrellas fugaces (11:11)
 * - Explosión en partículas doradas del candado a las 12:00 a. m.
 * - Espectáculo elegante de fuegos artificiales procedurales (Champagne & Rose Gold)
 * - Lluvia de confeti dorado/rosa al reclamar vales del 2027
 */

class NightSkyCanvasEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    this.stars = [];
    this.shootingStars = [];
    this.rockets = [];
    this.sparks = [];
    this.confetti = [];

    this.palette = [
      '#fde68a', // Champagne Gold
      '#f59e0b', // Warm Amber Gold
      '#fda4af', // Soft Rose
      '#fb7185', // Samira Rose
      '#fff1f2'  // Pearl White
    ];

    this.fireworksShowTimer = null;
    this.lastShootingStarAt = 0;

    if (this.canvas && this.ctx) {
      this.handleResize = this.handleResize.bind(this);
      this.animate = this.animate.bind(this);
      window.addEventListener('resize', this.handleResize, { passive: true });
      this.handleResize();
      requestAnimationFrame(this.animate);
    }
  }

  handleResize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.seedStars();
  }

  seedStars() {
    const count = Math.min(130, Math.max(65, Math.floor((this.width * this.height) / 6800)));
    this.stars = [];
    for (let i = 0; i < count; i++) {
      const tintRoll = Math.random();
      let color = '#fff1f2';
      if (tintRoll > 0.72) color = '#fde68a';
      else if (tintRoll > 0.52) color = '#fda4af';

      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height * 0.92,
        r: Math.random() * 1.45 + 0.35,
        baseAlpha: Math.random() * 0.55 + 0.22,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.022 + 0.008,
        color
      });
    }
  }

  spawnShootingStar() {
    const startX = Math.random() * this.width * 0.7 + this.width * 0.1;
    const startY = Math.random() * this.height * 0.28 + 20;
    const angle = (Math.PI / 180) * (25 + Math.random() * 20);
    const speed = 9 + Math.random() * 5;

    this.shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len: 68 + Math.random() * 45,
      alpha: 1,
      decay: 0.022
    });
  }

  /**
   * Rompe el candado en partículas doradas y rosa desde coordenadas de pantalla
   */
  shatterLockAt(x, y) {
    const total = 88;
    for (let i = 0; i < total; i++) {
      const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.25;
      const speed = 1.6 + Math.random() * 6.4;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        gravity: 0.08,
        drag: 0.975,
        alpha: 1,
        decay: 0.013 + Math.random() * 0.012,
        size: 1.8 + Math.random() * 2.6,
        color: this.palette[i % this.palette.length],
        trail: []
      });
    }
  }

  /**
   * Lanza un cohete de fuego artificial hacia la mitad superior del cielo
   */
  launchFirework(customX) {
    const startX = typeof customX === 'number'
      ? customX
      : this.width * (0.15 + Math.random() * 0.7);
    const targetY = this.height * (0.12 + Math.random() * 0.34);
    const distanceY = this.height - targetY;
    const vy = -(Math.sqrt(2 * 0.14 * distanceY) * (0.92 + Math.random() * 0.1));

    this.rockets.push({
      x: startX,
      y: this.height + 10,
      vx: (Math.random() - 0.5) * 1.5,
      vy,
      targetY,
      color: this.palette[Math.floor(Math.random() * this.palette.length)],
      trail: []
    });
  }

  explodeFirework(x, y, primaryColor) {
    if (window.samiAudio) {
      window.samiAudio.playFireworkBloom();
    }

    const isWillow = Math.random() > 0.45;
    const count = isWillow ? 64 : 54;
    const secondaryColor = this.palette[Math.floor(Math.random() * this.palette.length)];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const speed = isWillow
        ? 1.4 + Math.random() * 4.4
        : 2.0 + Math.random() * 3.8;

      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: isWillow ? 0.055 : 0.045,
        drag: isWillow ? 0.982 : 0.974,
        alpha: 1,
        decay: isWillow ? 0.011 + Math.random() * 0.008 : 0.015 + Math.random() * 0.01,
        size: isWillow ? 2.0 : 2.2,
        color: i % 3 === 0 ? secondaryColor : primaryColor,
        trail: []
      });
    }
  }

  /**
   * Espectáculo coreografiado de fuegos artificiales a medianoche
   */
  startFireworksShow(durationMs = 8500) {
    if (this.fireworksShowTimer) {
      clearInterval(this.fireworksShowTimer);
    }

    // Ráfaga inicial elegante de 3 luces
    this.launchFirework(this.width * 0.25);
    window.setTimeout(() => this.launchFirework(this.width * 0.75), 220);
    window.setTimeout(() => this.launchFirework(this.width * 0.5), 450);

    const startedAt = Date.now();
    this.fireworksShowTimer = window.setInterval(() => {
      if (Date.now() - startedAt > durationMs) {
        clearInterval(this.fireworksShowTimer);
        this.fireworksShowTimer = null;
        return;
      }
      this.launchFirework();
      if (Math.random() > 0.58) {
        window.setTimeout(() => this.launchFirework(), 260);
      }
    }, 760);
  }

  /**
   * Lluvia de confeti dorado y rosa desde un elemento (ej. al reclamar un Vale)
   */
  burstConfettiAt(x, y, count = 48) {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15;
      const speed = 2.8 + Math.random() * 6.2;
      this.confetti.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        w: 5 + Math.random() * 4.5,
        h: 3 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.22,
        gravity: 0.13,
        drag: 0.985,
        alpha: 1,
        decay: 0.01 + Math.random() * 0.008,
        color: this.palette[i % this.palette.length]
      });
    }
  }

  animate(timestamp) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Estrellas de fondo con titileo suave
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      s.phase += s.speed;
      const alpha = s.baseAlpha + Math.sin(s.phase) * 0.22;
      ctx.globalAlpha = Math.max(0.06, Math.min(0.95, alpha));
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Estrella fugaz ocasional (guiño 11:11)
    if (timestamp - this.lastShootingStarAt > 7500 && Math.random() < 0.02) {
      this.spawnShootingStar();
      this.lastShootingStarAt = timestamp;
    }

    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const ss = this.shootingStars[i];
      ss.x += ss.vx;
      ss.y += ss.vy;
      ss.alpha -= ss.decay;

      if (ss.alpha <= 0) {
        this.shootingStars.splice(i, 1);
        continue;
      }

      const grad = ctx.createLinearGradient(
        ss.x,
        ss.y,
        ss.x - ss.vx * (ss.len / 10),
        ss.y - ss.vy * (ss.len / 10)
      );
      grad.addColorStop(0, `rgba(255, 241, 242, ${ss.alpha})`);
      grad.addColorStop(1, 'rgba(253, 230, 138, 0)');

      ctx.globalAlpha = 1;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(ss.x, ss.y);
      ctx.lineTo(ss.x - ss.vx * (ss.len / 10), ss.y - ss.vy * (ss.len / 10));
      ctx.stroke();
    }

    // 2. Cohetes ascendentes de fuegos artificiales
    ctx.globalCompositeOperation = 'lighter';
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 7) r.trail.shift();

      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.14;

      // Estela dorada
      for (let t = 0; t < r.trail.length; t++) {
        const pt = r.trail[t];
        ctx.globalAlpha = (t + 1) / r.trail.length * 0.55;
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff1f2';
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.3, 0, Math.PI * 2);
      ctx.fill();

      if (r.vy >= -1.2 || r.y <= r.targetY) {
        this.explodeFirework(r.x, r.y, r.color);
        this.rockets.splice(i, 1);
      }
    }

    // 3. Chispas de fuegos artificiales y partículas del candado
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.trail.push({ x: sp.x, y: sp.y });
      if (sp.trail.length > 5) sp.trail.shift();

      sp.vx *= sp.drag;
      sp.vy = sp.vy * sp.drag + sp.gravity;
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.alpha -= sp.decay;

      if (sp.alpha <= 0.01) {
        this.sparks.splice(i, 1);
        continue;
      }

      if (sp.trail.length > 1) {
        ctx.globalAlpha = sp.alpha * 0.45;
        ctx.strokeStyle = sp.color;
        ctx.lineWidth = sp.size * 0.72;
        ctx.beginPath();
        ctx.moveTo(sp.trail[0].x, sp.trail[0].y);
        for (let t = 1; t < sp.trail.length; t++) {
          ctx.lineTo(sp.trail[t].x, sp.trail[t].y);
        }
        ctx.lineTo(sp.x, sp.y);
        ctx.stroke();
      }

      ctx.globalAlpha = sp.alpha;
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Confeti de Vales reclamados
    ctx.globalCompositeOperation = 'source-over';
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.vx *= c.drag;
      c.vy = c.vy * c.drag + c.gravity;
      c.x += c.vx + Math.sin(c.rot) * 0.45;
      c.y += c.vy;
      c.rot += c.rotSpeed;
      c.alpha -= c.decay;

      if (c.alpha <= 0.01) {
        this.confetti.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = c.alpha;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(this.animate);
  }
}

window.samiSky = new NightSkyCanvasEngine('skyCanvas');
