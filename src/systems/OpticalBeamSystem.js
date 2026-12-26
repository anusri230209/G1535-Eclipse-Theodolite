/**
 * OpticalBeamSystem.js
 * Raycasts optical beams from active theodolites, detects receiver intersections,
 * calculates alignmentAccuracy, and renders multi-layered golden/cyan beams.
 */
export class OpticalBeamSystem {
  update(dt, theodolites, receivers, obstacles, particles) {
    for (const theo of theodolites) {
      if (theo.chargeTime > 0) theo.chargeTime = Math.max(0, theo.chargeTime - dt);

      const receiver = receivers.find((r) => r.id === theo.targetReceiverId);
      if (!receiver) continue;

      const ox = theo.pivotX + Math.cos(theo.beamDirection) * 78;
      const oy = theo.pivotY + Math.sin(theo.beamDirection) * 78;
      const dx = Math.cos(theo.beamDirection);
      const dy = Math.sin(theo.beamDirection);

      // Compute alignment accuracy even when beam is off (optical preview)
      const toRx = receiver.x - ox;
      const toRy = receiver.crystalY - oy;
      const targetAngle = Math.atan2(toRy, toRx);
      let signedDiff = targetAngle - theo.beamDirection;
      while (signedDiff > Math.PI) signedDiff -= Math.PI * 2;
      while (signedDiff < -Math.PI) signedDiff += Math.PI * 2;
      const degDiff = (Math.abs(signedDiff) * 180) / Math.PI;
      theo.alignmentAccuracy = Math.max(0, Math.min(100, Math.round(100 - degDiff * 8)));

      // Directional hint for player clarity
      if (theo.alignmentAccuracy < 90) {
        const aimHigher = theo.facing === 1 ? signedDiff < 0 : signedDiff > 0;
        theo.aimHint = aimHigher ? 'AIM HIGHER ▲ (W/↑)' : 'AIM LOWER ▼ (S/↓)';
      } else {
        theo.aimHint = '';
      }

      if (!theo.beamActive) {
        theo.beamLength = 0;
        theo.receiverAlignment = false;
        continue;
      }

      // Raycast against obstacles & receiver
      let maxDist = 1400;
      for (const obs of obstacles) {
        const hit = this._rayRect(ox, oy, dx, dy, obs);
        if (hit !== null && hit < maxDist) {
          maxDist = hit;
        }
      }

      // Check receiver crystal intersection (radius 24)
      const rxHit = this._rayCircle(ox, oy, dx, dy, receiver.x, receiver.crystalY, 24);
      if (rxHit !== null && rxHit <= maxDist) {
        maxDist = rxHit;
        theo.receiverAlignment = true;
        receiver.energized = true;
        if (Math.random() < 0.35) {
          particles.emit(receiver.x, receiver.crystalY, {
            count: 2,
            color: '#9cf5ff',
            speed: 45,
            size: 2.2,
            life: 0.45,
          });
        }
      } else {
        theo.receiverAlignment = false;
        receiver.energized = false;
      }

      theo.beamLength = maxDist;
    }
  }

  _rayCircle(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;
    const t = (-b - Math.sqrt(disc)) / 2;
    return t > 0 ? t : null;
  }

  _rayRect(ox, oy, dx, dy, rect) {
    const t1 = (rect.x - ox) / (dx || 1e-6);
    const t2 = (rect.x + rect.w - ox) / (dx || 1e-6);
    const t3 = (rect.y - oy) / (dy || 1e-6);
    const t4 = (rect.y + rect.h - oy) / (dy || 1e-6);
    const tmin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
    const tmax = Math.min(Math.max(t1, t2), Math.max(t3, t4));
    if (tmax < 0 || tmin > tmax) return null;
    return tmin > 0 ? tmin : null;
  }

  render(ctx, theodolites, time) {
    for (const theo of theodolites) {
      const ox = theo.pivotX + Math.cos(theo.beamDirection) * 78;
      const oy = theo.pivotY + Math.sin(theo.beamDirection) * 78;

      // Always show subtle optical sightline preview for the selected instrument
      if (theo.selected && !theo.beamActive) {
        ctx.save();
        ctx.strokeStyle = theo.alignmentAccuracy >= 90 ? 'rgba(136, 255, 190, 0.7)' : 'rgba(255, 220, 120, 0.45)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + Math.cos(theo.beamDirection) * 950, oy + Math.sin(theo.beamDirection) * 950);
        ctx.stroke();
        ctx.restore();
      }

      if (!theo.beamActive || theo.beamLength <= 0) continue;

      const ex = ox + Math.cos(theo.beamDirection) * theo.beamLength;
      const ey = oy + Math.sin(theo.beamDirection) * theo.beamLength;

      const pulse = 0.85 + Math.sin(time * 8) * 0.15;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Outer atmospheric glow
      ctx.strokeStyle = theo.receiverAlignment
        ? `rgba(110, 240, 255, ${0.28 * pulse})`
        : `rgba(255, 200, 90, ${0.24 * pulse})`;
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // Mid optical sheath
      ctx.strokeStyle = theo.receiverAlignment ? '#7eeeff' : '#ffd269';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // Bright core
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // Lens flare at emitter
      const flare = ctx.createRadialGradient(ox, oy, 1, ox, oy, 22);
      flare.addColorStop(0, 'rgba(255,255,255,0.9)');
      flare.addColorStop(0.4, 'rgba(255,215,120,0.45)');
      flare.addColorStop(1, 'rgba(255,215,120,0)');
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(ox, oy, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }
}
