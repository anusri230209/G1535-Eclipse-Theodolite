/**
 * Sentry.js
 * Sound-sensitive ancient automaton sentry patrolling observatory walkways.
 * States: patrol, idle, listening, alert, detected, return
 */
export class Sentry {
  constructor(config) {
    this.x = config.x;
    this.y = config.y;
    this.minX = config.minX;
    this.maxX = config.maxX;
    this.speed = config.speed ?? 55;
    this.hearingRadius = config.hearingRadius ?? 270;
    this.dir = config.dir ?? 1;

    this.state = 'patrol';
    this.alertLevel = 0; // 0..100
    this.stateTimer = 0;
    this.animTimer = 0;
    this.lastNoiseX = null;
  }

  hearNoise(noiseX, noiseY, intensity, audio) {
    if (this.state === 'detected' || intensity <= 0.05) return;
    const dist = Math.hypot(noiseX - this.x, noiseY - this.y);
    if (dist > this.hearingRadius * (0.5 + intensity * 0.8)) return;

    const falloff = Math.max(0, 1 - dist / (this.hearingRadius * 1.3));
    const gain = intensity * falloff * 55;
    this.alertLevel = Math.min(100, this.alertLevel + gain);
    this.lastNoiseX = noiseX;

    if (this.alertLevel >= 100) {
      this.state = 'detected';
      audio.playAlert(true);
    } else if (this.alertLevel >= 55 && this.state !== 'alert') {
      this.state = 'alert';
      this.stateTimer = 1.8;
      audio.playAlert(false);
    } else if (this.alertLevel >= 30 && this.state === 'patrol') {
      this.state = 'investigate';
      this.stateTimer = 2.2;
    } else if (this.alertLevel >= 14 && this.state === 'patrol') {
      this.state = 'listening';
      this.stateTimer = 1.1;
    }
  }

  update(dt) {
    this.animTimer += dt;

    if (this.state === 'detected') return;

    if (this.state === 'listening' || this.state === 'alert' || this.state === 'investigate') {
      this.stateTimer -= dt;
      if (this.lastNoiseX !== null) {
        this.dir = this.lastNoiseX >= this.x ? 1 : -1;
        if (this.state === 'investigate') {
          const targetX = Math.max(this.minX, Math.min(this.maxX, this.lastNoiseX));
          if (Math.abs(targetX - this.x) > 8) {
            this.x += this.dir * this.speed * 0.75 * dt;
          }
        }
      }
      if (this.stateTimer <= 0) {
        this.state = 'patrol';
      }
    } else {
      // Patrol movement
      this.x += this.dir * this.speed * dt;
      if (this.x >= this.maxX) {
        this.x = this.maxX;
        this.dir = -1;
      } else if (this.x <= this.minX) {
        this.x = this.minX;
        this.dir = 1;
      }
    }

    // Decay alert level when quiet
    this.alertLevel = Math.max(0, this.alertLevel - dt * 16);
  }

  render(ctx, assets) {
    const sheet = assets.get('sentry_sheet');
    if (!sheet) return;

    let frame = 0;
    if (this.state === 'patrol') {
      frame = Math.floor(this.animTimer * 4) % 2;
    } else if (this.state === 'listening') {
      frame = 2;
    } else if (this.state === 'alert' || this.state === 'detected') {
      frame = 3;
    }

    const fw = 88;
    const fh = 116;

    // Subtle patrol path line on walkway
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 210, 120, 0.22)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(this.minX, this.y - 2);
    ctx.lineTo(this.maxX, this.y - 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    // Hearing radius indicator when listening/alert
    if (this.alertLevel > 10) {
      ctx.strokeStyle =
        this.alertLevel > 60 ? 'rgba(255, 80, 80, 0.45)' : 'rgba(255, 210, 90, 0.32)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(this.x, this.y - 52, this.hearingRadius * 0.65, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.translate(this.x, this.y);
    ctx.scale(this.dir, 1);
    ctx.drawImage(sheet, frame * fw, 0, fw, fh, -fw / 2, -fh + 6, fw, fh);
    ctx.restore();

    // Alert badge above head
    if (this.alertLevel > 18) {
      ctx.save();
      ctx.font = 'bold 20px Cinzel, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = this.alertLevel > 65 ? '#ff5555' : '#ffd257';
      ctx.fillText(this.alertLevel > 65 ? '!' : '?', this.x, this.y - 122);
      ctx.restore();
    }
  }
}
