/**
 * CameraSystem.js
 * 2D side-view camera with smooth tracking, parallax, and impact shake.
 */
export class CameraSystem {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.shakeTime = 0;
    this.shakeIntensity = 0;
  }

  reset() {
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.shakeTime = 0;
    this.shakeIntensity = 0;
  }

  shake(intensity = 6, duration = 0.35) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  focusOn(x, y) {
    this.targetX = x;
    this.targetY = y;
  }

  update(dt) {
    this.x += (this.targetX - this.x) * Math.min(1, dt * 4);
    this.y += (this.targetY - this.y) * Math.min(1, dt * 4);

    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      if (this.shakeTime <= 0) {
        this.shakeIntensity = 0;
      }
    }
  }

  getOffset() {
    if (this.shakeTime <= 0) return { x: -this.x, y: -this.y };
    const sx = (Math.random() - 0.5) * 2 * this.shakeIntensity;
    const sy = (Math.random() - 0.5) * 2 * this.shakeIntensity;
    return { x: -this.x + sx, y: -this.y + sy };
  }
}
