/**
 * Theodolite.js
 * Ancient brass & stone astronomical instrument with horizontal/vertical alignment,
 * precision mode, and optical beam state.
 */
export class Theodolite {
  constructor(config) {
    this.id = config.id;
    this.label = config.label || `Theodolite ${config.id}`;
    this.x = config.x;
    this.y = config.y;
    this.pivotX = config.x;
    this.pivotY = config.y - 84;

    // Required state variables
    this.theodoliteAngle = config.initialAngle ?? 0; // degrees (-45 to 45)
    this.verticalAngle = config.initialVertical ?? -8; // degrees (-40 to 25)
    this.alignmentAccuracy = 0; // 0..100%
    this.beamDirection = 0; // radians
    this.beamLength = 0;
    this.beamActive = false;
    this.receiverAlignment = false;
    this.bridgeProgress = 0; // 0..1

    this.targetReceiverId = config.targetReceiverId;
    this.facing = config.facing ?? 1; // 1 = right, -1 = left
    this.minAngle = config.minAngle ?? -45;
    this.maxAngle = config.maxAngle ?? 45;
    this.locked = false;
    this.wheelRotation = 0;
    this.chargeTime = 0;
    this.selected = false;
    this.velH = 0;
    this.velV = 0;

    this._updateBeamDirection();
  }

  _updateBeamDirection() {
    // Combine horizontal & vertical angle into 2D side-view beam angle
    const deg = this.verticalAngle + this.theodoliteAngle * 0.25;
    const rad = (deg * Math.PI) / 180;
    this.beamDirection = this.facing === 1 ? rad : Math.PI - rad;
  }

  adjust(dHoriz, dVert, dt, precision = false) {
    if (this.locked) return 0;
    const accel = precision ? 45 : 130;
    const maxSpeed = precision ? 13 : 36;
    const prevH = this.theodoliteAngle;
    const prevV = this.verticalAngle;

    if (dHoriz !== 0) {
      this.velH = Math.max(-maxSpeed, Math.min(maxSpeed, this.velH + dHoriz * accel * dt));
    } else {
      this.velH *= Math.max(0, 1 - dt * 10);
    }

    if (dVert !== 0) {
      this.velV = Math.max(-maxSpeed, Math.min(maxSpeed, this.velV + dVert * accel * dt));
    } else {
      this.velV *= Math.max(0, 1 - dt * 10);
    }

    this.theodoliteAngle = Math.max(this.minAngle, Math.min(this.maxAngle, this.theodoliteAngle + this.velH * dt));
    this.verticalAngle = Math.max(-42, Math.min(28, this.verticalAngle + this.velV * dt));

    const moved = Math.abs(this.theodoliteAngle - prevH) + Math.abs(this.verticalAngle - prevV);
    this.wheelRotation += (this.velH + this.velV) * 0.12 * dt;
    this._updateBeamDirection();
    return moved;
  }

  aimToward(worldX, worldY) {
    if (this.locked) return 0;
    const dx = worldX - this.pivotX;
    const dy = worldY - this.pivotY;
    if (Math.hypot(dx, dy) < 8) return 0;
    let angleDeg = (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI;
    angleDeg = Math.max(-42, Math.min(28, angleDeg));
    const moved = Math.abs(angleDeg - this.verticalAngle);
    this.verticalAngle = angleDeg;
    this.wheelRotation += moved * 0.08;
    this._updateBeamDirection();
    return moved;
  }

  toggleBeam() {
    if (this.locked) return false;
    this.beamActive = !this.beamActive;
    if (this.beamActive) this.chargeTime = 0.25;
    return this.beamActive;
  }

  render(ctx, assets) {
    const base = assets.get(this.id === 2 ? 'theodolite_base_2' : 'theodolite_base_1');
    const wheel = assets.get('theodolite_wheel');
    const scope = assets.get('theodolite_scope');

    ctx.save();

    // Selection aura
    if (this.selected) {
      ctx.save();
      ctx.strokeStyle = this.locked ? 'rgba(110, 255, 190, 0.85)' : 'rgba(255, 220, 120, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(this.x, this.y - 58, 74, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw stone & brass base
    if (base) {
      ctx.drawImage(base, this.x - base.width / 2, this.y - base.height + 6);
    }

    // Draw rotating adjustment wheel
    if (wheel) {
      ctx.save();
      ctx.translate(this.x - 24 * this.facing, this.y - 66);
      ctx.rotate(this.wheelRotation);
      ctx.drawImage(wheel, -wheel.width / 2, -wheel.height / 2);
      ctx.restore();
    }

    // Draw rotating telescope scope
    if (scope) {
      ctx.save();
      ctx.translate(this.pivotX, this.pivotY);
      if (this.facing === -1) {
        ctx.scale(-1, 1);
        ctx.rotate(-(Math.PI - this.beamDirection));
      } else {
        ctx.rotate(this.beamDirection);
      }
      ctx.drawImage(scope, -74, -scope.height / 2);
      ctx.restore();
    }

    // Clear aiming guidance badge beside selected instrument
    if (this.selected && !this.locked) {
      ctx.save();
      ctx.font = '600 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      let msg = 'W/S or Drag to Aim';
      let color = '#ffe082';
      if (this.alignmentAccuracy >= 90) {
        msg = this.beamActive ? 'ALIGNED — FORMING VIADUCT' : 'ALIGNED — PRESS SPACE!';
        color = '#88ffbe';
      } else if (this.aimHint) {
        msg = this.aimHint;
      }
      ctx.fillStyle = 'rgba(10, 14, 24, 0.82)';
      ctx.beginPath();
      ctx.roundRect(this.x - 95, this.y - 165, 190, 24, 4);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.fillText(msg, this.x, this.y - 149);
      ctx.restore();
    }

    ctx.restore();
  }
}
