/**
 * LaserBridgeSystem.js
 * Materializes physical-looking energy viaducts across chasms when
 * a theodolite's beam aligns with its optical receiver.
 */
export class LaserBridgeSystem {
  areAllStable(bridges) {
    return bridges.length > 0 && bridges.every((b) => b.stable);
  }

  update(dt, theodolites, bridges, particles, audio, camera) {
    for (const bridge of bridges) {
      const theo = theodolites.find((t) => t.id === bridge.theodoliteId);
      if (!theo) continue;

      if (theo.receiverAlignment && theo.beamActive) {
        if (bridge.progress < 1) {
          bridge.progress = Math.min(1, bridge.progress + dt * 0.55);
          theo.bridgeProgress = bridge.progress;

          if (Math.random() < 0.45) {
            const px = bridge.x1 + (bridge.x2 - bridge.x1) * bridge.progress;
            particles.emit(px, bridge.y, {
              count: 2,
              color: '#88f7ff',
              speed: 35,
              size: 2.5,
              life: 0.5,
            });
          }

          if (bridge.progress >= 1 && !bridge.stable) {
            bridge.stable = true;
            theo.locked = true;
            audio.playBridgeLock();
            camera.shake(5, 0.3);
          }
        }
      } else if (!bridge.stable) {
        bridge.progress = Math.max(0, bridge.progress - dt * 0.8);
        theo.bridgeProgress = bridge.progress;
      }
    }
  }

  render(ctx, bridges, time) {
    for (const b of bridges) {
      if (b.progress <= 0.01) continue;

      const curX2 = b.x1 + (b.x2 - b.x1) * b.progress;
      const shimmer = 0.8 + Math.sin(time * 5 + b.x1) * 0.2;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Energy deck fill
      const grad = ctx.createLinearGradient(b.x1, b.y - 10, b.x1, b.y + 12);
      grad.addColorStop(0, `rgba(110, 242, 255, ${0.42 * shimmer})`);
      grad.addColorStop(0.5, `rgba(255, 224, 130, ${0.35 * shimmer})`);
      grad.addColorStop(1, 'rgba(60, 170, 220, 0.08)');
      ctx.fillStyle = grad;
      ctx.fillRect(b.x1, b.y - 6, curX2 - b.x1, 14);

      // Glowing structural rails
      ctx.strokeStyle = b.stable ? '#9cf8ff' : '#ffd875';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y - 6);
      ctx.lineTo(curX2, b.y - 6);
      ctx.moveTo(b.x1, b.y + 6);
      ctx.lineTo(curX2, b.y + 6);
      ctx.stroke();

      // Traveling energy chevrons
      const span = curX2 - b.x1;
      const step = 36;
      const offset = (time * 75) % step;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1.5;
      for (let x = b.x1 + offset; x < curX2 - 8; x += step) {
        ctx.beginPath();
        ctx.moveTo(x - 5, b.y - 4);
        ctx.lineTo(x + 3, b.y);
        ctx.lineTo(x - 5, b.y + 4);
        ctx.stroke();
      }

      ctx.restore();
    }
  }
}
