/**
 * ShadowSystem.js
 * Moving solar light source with dynamic Umbra (deep central shadow)
 * and Penumbra (gradual transition) regions.
 */
export class ShadowSystem {
  constructor(config = {}) {
    this.enabled = config.enabled ?? true;
    this.cycleSpeed = config.cycleSpeed ?? 0.14;
    this.phase = config.initialPhase ?? 0.25;
    this.shadowX = 640;
    this.umbraWidth = config.umbraWidth ?? 240;
    this.penumbraWidth = config.penumbraWidth ?? 180;
    this.stateLabel = 'CLEAR SUNLIGHT';
  }

  update(dt, activeTheodolite) {
    if (!this.enabled) {
      this.stateLabel = 'CLEAR SUNLIGHT';
      return;
    }
    this.phase += dt * this.cycleSpeed;
    // Sweep shadow smoothly across the observatory (0..1280)
    const norm = (Math.sin(this.phase) + 1) * 0.5;
    this.shadowX = 120 + norm * 1040;

    if (activeTheodolite) {
      const dist = Math.abs(activeTheodolite.x - this.shadowX);
      if (dist < this.umbraWidth * 0.5) {
        this.stateLabel = 'UMBRA (DEEP SHADOW)';
      } else if (dist < this.umbraWidth * 0.5 + this.penumbraWidth) {
        this.stateLabel = 'PENUMBRA (SHIFTING)';
      } else {
        this.stateLabel = 'SOLAR WINDOW (CLEAR)';
      }
    }
  }

  isInUmbra(x) {
    if (!this.enabled) return false;
    return Math.abs(x - this.shadowX) < this.umbraWidth * 0.5;
  }

  getVisibilityAt(x) {
    if (!this.enabled) return 1;
    const dist = Math.abs(x - this.shadowX);
    const halfU = this.umbraWidth * 0.5;
    if (dist <= halfU) return 0.22;
    if (dist <= halfU + this.penumbraWidth) {
      const t = (dist - halfU) / this.penumbraWidth;
      return 0.22 + t * 0.78;
    }
    return 1;
  }

  render(ctx) {
    if (!this.enabled) return;

    const halfU = this.umbraWidth * 0.5;
    const totalHalf = halfU + this.penumbraWidth;
    const left = this.shadowX - totalHalf;
    const right = this.shadowX + totalHalf;

    ctx.save();
    const grad = ctx.createLinearGradient(left, 0, right, 0);
    grad.addColorStop(0, 'rgba(4, 7, 18, 0)');
    grad.addColorStop(this.penumbraWidth / (totalHalf * 2), 'rgba(4, 7, 18, 0.78)');
    grad.addColorStop(1 - this.penumbraWidth / (totalHalf * 2), 'rgba(4, 7, 18, 0.78)');
    grad.addColorStop(1, 'rgba(4, 7, 18, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 720);
    ctx.restore();
  }
}
