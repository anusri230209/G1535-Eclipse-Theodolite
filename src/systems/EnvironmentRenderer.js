/**
 * EnvironmentRenderer.js (Version 2)
 * Renders an illustrated ancient Greek astronomical observatory:
 * warm golden sky, distant mountains, coffered dome, arched celestial windows,
 * marble balconies with sculpted arches, brass railings, lanterns, and deep chasm mist.
 */
export class EnvironmentRenderer {
  renderBackground(ctx, level, assets, cameraOffset, time) {
    const bgImg = assets.get(level.id === 1 ? 'bg_level1' : 'bg_level2');
    if (bgImg) {
      // Render illustrated 2.5D background with subtle parallax
      const px = cameraOffset.x * 0.12;
      const py = cameraOffset.y * 0.08;
      ctx.drawImage(bgImg, px - 24, py - 12, 1328, 744);
      // Soft atmospheric vignette for gameplay readability
      const vig = ctx.createLinearGradient(0, 0, 0, 720);
      vig.addColorStop(0, 'rgba(6, 9, 18, 0.25)');
      vig.addColorStop(0.55, 'rgba(6, 9, 18, 0.08)');
      vig.addColorStop(1, 'rgba(5, 7, 14, 0.55)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, 1280, 720);
      return;
    }

    // 1. Warm celestial sky & deep atmospheric chasm gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 720);
    if (level.id === 1) {
      sky.addColorStop(0, '#132242');
      sky.addColorStop(0.35, '#2b3d63');
      sky.addColorStop(0.62, '#69574e');
      sky.addColorStop(0.78, '#1a2033');
      sky.addColorStop(1, '#080b14');
    } else {
      sky.addColorStop(0, '#18102b');
      sky.addColorStop(0.35, '#3b2142');
      sky.addColorStop(0.62, '#75413e');
      sky.addColorStop(0.78, '#171124');
      sky.addColorStop(1, '#06050d');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1280, 720);

    // 2. Distant mountain silhouettes & drifting clouds visible through observatory arches
    ctx.save();
    ctx.fillStyle = level.id === 1 ? 'rgba(26, 36, 58, 0.75)' : 'rgba(34, 20, 44, 0.8)';
    ctx.beginPath();
    ctx.moveTo(0, 480);
    const peaks = [0, 410, 180, 350, 360, 420, 540, 330, 740, 400, 960, 340, 1140, 390, 1280, 360];
    for (let i = 0; i < peaks.length; i += 2) {
      ctx.lineTo(peaks[i] + cameraOffset.x * 0.08, peaks[i + 1]);
    }
    ctx.lineTo(1280, 540);
    ctx.lineTo(0, 540);
    ctx.closePath();
    ctx.fill();

    // Subtle drifting clouds
    ctx.fillStyle = level.id === 1 ? 'rgba(255, 225, 175, 0.08)' : 'rgba(180, 140, 220, 0.07)';
    for (let c = 0; c < 4; c++) {
      const cx = ((c * 360 + time * (8 + c * 2)) % 1480) - 100;
      const cy = 140 + c * 42;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 110, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Massive domed ceiling with coffered ribs
    ctx.save();
    ctx.strokeStyle = 'rgba(218, 182, 95, 0.22)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(640 + cameraOffset.x * 0.12, 540, 590, Math.PI, 0);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(640 + cameraOffset.x * 0.12, 540, 515, Math.PI, 0);
    ctx.stroke();

    // Celestial windows
    const winPositions = level.id === 1 ? [310, 640, 970] : [220, 500, 780, 1060];
    for (const wx of winPositions) {
      const x = wx + cameraOffset.x * 0.18;
      const wg = ctx.createLinearGradient(x, 70, x, 370);
      wg.addColorStop(0, level.id === 1 ? 'rgba(255, 218, 135, 0.28)' : 'rgba(255, 160, 105, 0.24)');
      wg.addColorStop(1, 'rgba(30, 40, 68, 0.03)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(x, 185, 64, Math.PI, 0);
      ctx.lineTo(x + 64, 370);
      ctx.lineTo(x - 64, 370);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(212, 175, 85, 0.32)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();

    // 4. Hanging rotating astrolabes
    const astrolabe = assets.get('astrolabe');
    if (astrolabe) {
      const axList = level.id === 1 ? [640] : [410, 870];
      for (const ax of axList) {
        ctx.save();
        ctx.translate(ax + cameraOffset.x * 0.24, 135);
        ctx.rotate(time * 0.14);
        ctx.globalAlpha = 0.65;
        ctx.drawImage(astrolabe, -astrolabe.width / 2, -astrolabe.height / 2);
        ctx.restore();
      }
    }

    // 5. Parallax marble columns
    const col = assets.get('column');
    if (col) {
      const cols = level.id === 1 ? [110, 460, 820, 1170] : [90, 370, 640, 910, 1190];
      for (const cx of cols) {
        ctx.save();
        ctx.globalAlpha = 0.65;
        ctx.drawImage(col, cx + cameraOffset.x * 0.32 - col.width / 2, 150);
        ctx.restore();
      }
    }

    // 6. Enormous Chasm Depth: distant rock spires, suspended ruins & abyssal mist
    ctx.save();
    ctx.fillStyle = level.id === 1 ? 'rgba(12, 18, 32, 0.85)' : 'rgba(10, 8, 22, 0.9)';
    const spires = [
      [390, 720, 430, 560, 470, 720],
      [620, 720, 650, 595, 690, 720],
      [810, 720, 845, 550, 885, 720],
    ];
    for (const s of spires) {
      ctx.beginPath();
      ctx.moveTo(s[0] + cameraOffset.x * 0.14, s[1]);
      ctx.lineTo(s[2] + cameraOffset.x * 0.14, s[3]);
      ctx.lineTo(s[4] + cameraOffset.x * 0.14, s[5]);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    const chasmMist = ctx.createLinearGradient(0, 520, 0, 720);
    chasmMist.addColorStop(0, 'rgba(15, 22, 38, 0)');
    chasmMist.addColorStop(0.55, 'rgba(26, 42, 68, 0.42)');
    chasmMist.addColorStop(1, 'rgba(65, 115, 145, 0.28)');
    ctx.fillStyle = chasmMist;
    ctx.fillRect(0, 520, 1280, 200);

    // 7. Diagonal golden sunlight shafts
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rayX = level.id === 1 ? 310 : 220;
    const rayGrad = ctx.createLinearGradient(rayX, 60, rayX + 260, 580);
    rayGrad.addColorStop(0, 'rgba(255, 220, 135, 0.14)');
    rayGrad.addColorStop(1, 'rgba(255, 220, 135, 0)');
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(rayX - 45, 60);
    ctx.lineTo(rayX + 75, 60);
    ctx.lineTo(rayX + 360, 590);
    ctx.lineTo(rayX + 130, 590);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  renderPlatformsAndReceivers(ctx, level, assets, time) {
    // Architectural marble platforms with carved trim & brass railings
    for (const plat of level.platforms) {
      const grad = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + plat.h);
      grad.addColorStop(0, '#c2b9a3');
      grad.addColorStop(0.08, '#7a7262');
      grad.addColorStop(0.3, '#3c3934');
      grad.addColorStop(1, '#15161c');
      ctx.fillStyle = grad;
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);

      // Top marble cornice
      ctx.fillStyle = '#dcd3bd';
      ctx.fillRect(plat.x, plat.y, plat.w, 8);

      // Carved stone block seams
      ctx.strokeStyle = 'rgba(20, 18, 15, 0.35)';
      ctx.lineWidth = 1.5;
      for (let bx = plat.x + 48; bx < plat.x + plat.w; bx += 48) {
        ctx.beginPath();
        ctx.moveTo(bx, plat.y + 8);
        ctx.lineTo(bx, plat.y + Math.min(44, plat.h));
        ctx.stroke();
      }

      // Decorative brass railing on balcony edges
      ctx.strokeStyle = 'rgba(212, 175, 85, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(plat.x + 8, plat.y - 18);
      ctx.lineTo(plat.x + plat.w - 8, plat.y - 18);
      ctx.stroke();
      for (let rx = plat.x + 14; rx < plat.x + plat.w - 10; rx += 36) {
        ctx.beginPath();
        ctx.moveTo(rx, plat.y);
        ctx.lineTo(rx, plat.y - 18);
        ctx.stroke();
      }

      // Ancient flickering bronze lantern at balcony edge
      const lx = plat.x + (plat.x < 400 ? plat.w - 22 : 22);
      const ly = plat.y - 24;
      const flicker = 0.8 + Math.sin(time * 9 + lx) * 0.2;
      ctx.save();
      ctx.fillStyle = '#b88428';
      ctx.fillRect(lx - 4, ly, 8, 12);
      ctx.globalCompositeOperation = 'lighter';
      const lg = ctx.createRadialGradient(lx, ly + 6, 1, lx, ly + 6, 26 * flicker);
      lg.addColorStop(0, 'rgba(255, 230, 150, 0.85)');
      lg.addColorStop(1, 'rgba(255, 160, 50, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly + 6, 26 * flicker, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Obstacles (carved stone counterweights)
    for (const obs of level.obstacles) {
      const grad = ctx.createLinearGradient(obs.x, obs.y, obs.x + obs.w, obs.y);
      grad.addColorStop(0, '#4f4a40');
      grad.addColorStop(0.5, '#8c8372');
      grad.addColorStop(1, '#33302a');
      ctx.fillStyle = grad;
      ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
      ctx.strokeStyle = '#c4b99e';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);
    }

    // Large Optical Crystal Receivers with animated target beacon
    const rxSprite = assets.get('receiver_pedestal');
    for (const rx of level.receivers) {
      if (rxSprite) {
        ctx.drawImage(rxSprite, rx.x - rxSprite.width / 2, rx.y - rxSprite.height + 6);
      }

      // Target beacon ring so players immediately spot the crystal
      ctx.save();
      const pulse = 0.5 + 0.5 * Math.sin(time * 3.5);
      ctx.strokeStyle = rx.energized
        ? 'rgba(130, 252, 255, 0.9)'
        : `rgba(110, 230, 255, ${0.3 + pulse * 0.45})`;
      ctx.lineWidth = rx.energized ? 3 : 2;
      ctx.beginPath();
      ctx.arc(rx.x, rx.crystalY, 34 + pulse * 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (rx.energized) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const glow = ctx.createRadialGradient(rx.x, rx.crystalY, 2, rx.x, rx.crystalY, 48);
        glow.addColorStop(0, 'rgba(200, 255, 255, 0.95)');
        glow.addColorStop(0.5, 'rgba(80, 215, 255, 0.45)');
        glow.addColorStop(1, 'rgba(80, 215, 255, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(rx.x, rx.crystalY, 48 + Math.sin(time * 6) * 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }
}
