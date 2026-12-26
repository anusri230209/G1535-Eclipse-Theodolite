/**
 * ParticleSystem.js
 * Manages atmospheric dust motes, optical laser sparks, and bridge energy motes.
 */
export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  clear() {
    this.particles.length = 0;
  }

  spawnAmbientDust(count = 45) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        type: 'dust',
        x: Math.random() * 1280,
        y: Math.random() * 680,
        vx: (Math.random() - 0.5) * 10,
        vy: -4 - Math.random() * 8,
        size: 1 + Math.random() * 2,
        alpha: 0.15 + Math.random() * 0.35,
        life: 999,
        maxLife: 999,
        color: '#ffe5a3',
      });
    }
  }

  emit(x, y, { count = 6, color = '#ffd978', speed = 60, size = 2.5, life = 0.6, type = 'spark' } = {}) {
    if (this.particles.length > 400) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      this.particles.push({
        type,
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        size: size * (0.7 + Math.random() * 0.6),
        alpha: 1,
        life,
        maxLife: life,
        color,
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.type === 'dust') {
        if (p.y < -10) p.y = 700;
        if (p.x < -10) p.x = 1290;
        if (p.x > 1290) p.x = -10;
      } else {
        p.life -= dt;
        p.alpha = Math.max(0, p.life / p.maxLife);
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
    }
  }

  render(ctx) {
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
