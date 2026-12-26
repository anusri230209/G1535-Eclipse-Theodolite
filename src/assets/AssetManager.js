/**
 * AssetManager.js (Version 2)
 * High-detail procedural sprites for ancient Greek astronomical machinery,
 * large faceted crystal receivers, marble columns, and guardian sentries.
 */
export class AssetManager {
  constructor() {
    this.sprites = new Map();
    this.ready = false;
  }

  async loadAll() {
    this.sprites.set('theodolite_base_1', this._createTheodoliteBase('#d4a64a', '#5a4014'));
    this.sprites.set('theodolite_base_2', this._createTheodoliteBase('#9cc5d9', '#2b4354'));
    this.sprites.set('theodolite_wheel', this._createBrassWheel(52));
    this.sprites.set('theodolite_scope', this._createTheodoliteScope());
    this.sprites.set('receiver_pedestal', this._createReceiverPedestal());
    this.sprites.set('column', this._createMarbleColumn());
    this.sprites.set('sentry_sheet', this._createSentrySpriteSheet());
    this.sprites.set('astrolabe', this._createAstrolabe());

    const [bg1, bg2] = await Promise.all([
      this._loadImage('assets/bg_level1.jpg'),
      this._loadImage('assets/bg_level2.jpg'),
    ]);
    if (bg1) this.sprites.set('bg_level1', bg1);
    if (bg2) this.sprites.set('bg_level2', bg2);

    this.ready = true;
  }

  has(key) {
    return this.sprites.has(key);
  }

  _loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  get(name) {
    return this.sprites.get(name);
  }

  _makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  _createTheodoliteBase(accentLight, accentDark) {
    const c = this._makeCanvas(156, 138);
    const ctx = c.getContext('2d');

    // Contact shadow
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.ellipse(78, 130, 66, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stepped ancient marble plinth
    const marble = ctx.createLinearGradient(20, 60, 136, 130);
    marble.addColorStop(0, '#c8bfa8');
    marble.addColorStop(0.45, '#8e8674');
    marble.addColorStop(1, '#4a453c');
    ctx.fillStyle = marble;
    ctx.beginPath();
    ctx.moveTo(14, 128);
    ctx.lineTo(142, 128);
    ctx.lineTo(132, 112);
    ctx.lineTo(120, 112);
    ctx.lineTo(112, 68);
    ctx.lineTo(44, 68);
    ctx.lineTo(36, 112);
    ctx.lineTo(24, 112);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#dfd7c2';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Carved astronomical relief on plinth
    ctx.strokeStyle = 'rgba(180, 140, 60, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(48, 78, 60, 26);
    ctx.beginPath();
    ctx.arc(78, 91, 9, 0, Math.PI * 2);
    ctx.moveTo(56, 91);
    ctx.lineTo(100, 91);
    ctx.stroke();

    // Brass mounting plate
    const brass = ctx.createLinearGradient(32, 54, 124, 68);
    brass.addColorStop(0, '#ffe699');
    brass.addColorStop(0.5, accentLight);
    brass.addColorStop(1, accentDark);
    ctx.fillStyle = brass;
    ctx.beginPath();
    ctx.roundRect(32, 54, 92, 15, 4);
    ctx.fill();
    ctx.strokeStyle = '#fff0b8';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Yoke arms & degree arc
    ctx.strokeStyle = accentLight;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(78, 34, 34, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    ctx.fillStyle = brass;
    ctx.beginPath();
    ctx.moveTo(52, 54);
    ctx.lineTo(58, 16);
    ctx.lineTo(68, 16);
    ctx.lineTo(64, 54);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(104, 54);
    ctx.lineTo(98, 16);
    ctx.lineTo(88, 16);
    ctx.lineTo(92, 54);
    ctx.closePath();
    ctx.fill();

    return c;
  }

  _createBrassWheel(size) {
    const c = this._makeCanvas(size, size);
    const ctx = c.getContext('2d');
    const r = size / 2 - 4;
    const cx = size / 2;
    const cy = size / 2;

    const grad = ctx.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, r);
    grad.addColorStop(0, '#fff0b3');
    grad.addColorStop(0.6, '#c89432');
    grad.addColorStop(1, '#5e3f0c');

    ctx.strokeStyle = grad;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2.5;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }

    ctx.fillStyle = '#f2cc72';
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
    return c;
  }

  _createTheodoliteScope() {
    const c = this._makeCanvas(180, 74);
    const ctx = c.getContext('2d');
    const cy = 37;

    // Engraved vernier arc
    ctx.strokeStyle = 'rgba(235, 195, 100, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(74, cy, 30, -Math.PI * 0.48, Math.PI * 0.48);
    ctx.stroke();

    // Main stepped brass telescope barrel
    const barrelGrad = ctx.createLinearGradient(0, cy - 14, 0, cy + 14);
    barrelGrad.addColorStop(0, '#ffeaa6');
    barrelGrad.addColorStop(0.28, '#cf9934');
    barrelGrad.addColorStop(0.75, '#7a5414');
    barrelGrad.addColorStop(1, '#3d2807');

    ctx.fillStyle = barrelGrad;
    ctx.beginPath();
    ctx.roundRect(24, cy - 11, 104, 22, 4);
    ctx.fill();

    // Eyepiece
    ctx.fillStyle = '#2b1e0a';
    ctx.fillRect(10, cy - 6, 16, 12);
    ctx.fillStyle = '#e5b95c';
    ctx.fillRect(7, cy - 8, 5, 16);

    // Objective housing
    ctx.fillStyle = barrelGrad;
    ctx.beginPath();
    ctx.roundRect(124, cy - 16, 28, 32, 4);
    ctx.fill();
    ctx.strokeStyle = '#fff0b8';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Glowing optical crystal lens
    const lensGrad = ctx.createRadialGradient(153, cy, 1, 152, cy, 14);
    lensGrad.addColorStop(0, '#ffffff');
    lensGrad.addColorStop(0.45, '#9cf5ff');
    lensGrad.addColorStop(1, '#2088b0');
    ctx.fillStyle = lensGrad;
    ctx.beginPath();
    ctx.ellipse(152, cy, 6, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Decorative brass bands
    ctx.fillStyle = '#ffe9a6';
    ctx.fillRect(52, cy - 12, 6, 24);
    ctx.fillRect(96, cy - 12, 6, 24);

    return c;
  }

  _createReceiverPedestal() {
    const c = this._makeCanvas(128, 168);
    const ctx = c.getContext('2d');

    // Marble pedestal
    const stone = ctx.createLinearGradient(22, 74, 106, 162);
    stone.addColorStop(0, '#cfc6b0');
    stone.addColorStop(0.5, '#8c8472');
    stone.addColorStop(1, '#423d35');
    ctx.fillStyle = stone;
    ctx.beginPath();
    ctx.moveTo(18, 160);
    ctx.lineTo(110, 160);
    ctx.lineTo(96, 76);
    ctx.lineTo(32, 76);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e6dec8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Bronze protective cradle
    const brass = ctx.createLinearGradient(28, 32, 100, 76);
    brass.addColorStop(0, '#ffe89e');
    brass.addColorStop(0.5, '#b88428');
    brass.addColorStop(1, '#54380a');
    ctx.fillStyle = brass;
    ctx.beginPath();
    ctx.moveTo(34, 76);
    ctx.lineTo(24, 38);
    ctx.lineTo(36, 38);
    ctx.lineTo(44, 66);
    ctx.lineTo(84, 66);
    ctx.lineTo(92, 38);
    ctx.lineTo(104, 38);
    ctx.lineTo(94, 76);
    ctx.closePath();
    ctx.fill();

    // Large faceted cyan crystal
    const crystal = ctx.createLinearGradient(44, 8, 84, 64);
    crystal.addColorStop(0, '#e0fbff');
    crystal.addColorStop(0.45, '#52d6ff');
    crystal.addColorStop(1, '#146082');
    ctx.fillStyle = crystal;
    ctx.beginPath();
    ctx.moveTo(64, 6);
    ctx.lineTo(86, 36);
    ctx.lineTo(64, 66);
    ctx.lineTo(42, 36);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Inner facet lines
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(64, 6);
    ctx.lineTo(64, 66);
    ctx.moveTo(42, 36);
    ctx.lineTo(86, 36);
    ctx.stroke();

    return c;
  }

  _createMarbleColumn() {
    const c = this._makeCanvas(76, 380);
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(10, 0, 66, 0);
    grad.addColorStop(0, '#6e685c');
    grad.addColorStop(0.3, '#cfc6b2');
    grad.addColorStop(0.7, '#9e9583');
    grad.addColorStop(1, '#4a453c');

    ctx.fillStyle = grad;
    ctx.fillRect(14, 28, 48, 324);

    // Fluting
    ctx.strokeStyle = 'rgba(40,35,28,0.35)';
    ctx.lineWidth = 2;
    for (let x = 22; x <= 54; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, 32);
      ctx.lineTo(x, 348);
      ctx.stroke();
    }

    // Ionic Capital & Base
    ctx.fillStyle = '#bfb59e';
    ctx.fillRect(4, 12, 68, 16);
    ctx.fillRect(0, 0, 76, 12);
    ctx.fillRect(4, 352, 68, 14);
    ctx.fillRect(0, 366, 76, 14);

    return c;
  }

  _createAstrolabe() {
    const c = this._makeCanvas(160, 160);
    const ctx = c.getContext('2d');
    const cx = 80;
    const cy = 80;

    ctx.strokeStyle = 'rgba(224, 185, 92, 0.65)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 66, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, 50, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx, cy, 66, 22, Math.PI / 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, 66, 22, -Math.PI / 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#f2cc72';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    return c;
  }

  _createSentrySpriteSheet() {
    // Larger 88x116 guardian frames: 0=walkA, 1=walkB, 2=listening, 3=alert
    const fw = 88;
    const fh = 116;
    const c = this._makeCanvas(fw * 4, fh);
    const ctx = c.getContext('2d');

    for (let f = 0; f < 4; f++) {
      const ox = f * fw;
      const bob = f === 1 ? -3 : 0;

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(ox + 44, 108, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flowing guardian cloak
      ctx.fillStyle = '#202b40';
      ctx.beginPath();
      ctx.moveTo(ox + 26, 56 + bob);
      ctx.lineTo(ox + 62, 56 + bob);
      ctx.lineTo(ox + (f === 1 ? 68 : 64), 106);
      ctx.lineTo(ox + (f === 1 ? 20 : 24), 106);
      ctx.closePath();
      ctx.fill();

      // Bronze & marble torso armor
      const armor = ctx.createLinearGradient(ox + 28, 34, ox + 60, 64);
      armor.addColorStop(0, '#f2ca70');
      armor.addColorStop(1, '#7a5416');
      ctx.fillStyle = armor;
      ctx.beginPath();
      ctx.roundRect(ox + 28, 34 + bob, 32, 30, 5);
      ctx.fill();
      ctx.strokeStyle = '#ffe9a6';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Crested helmet
      ctx.fillStyle = '#434c63';
      ctx.beginPath();
      ctx.arc(ox + 44, 22 + bob, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d4a64a';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Visor glow
      ctx.fillStyle = f === 3 ? '#ff4d4d' : f === 2 ? '#ffcc33' : '#66e8ff';
      ctx.fillRect(ox + 36, 19 + bob, 16, 4.5);

      // Acoustic lantern staff
      ctx.strokeStyle = '#c49234';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ox + 67, 26 + bob);
      ctx.lineTo(ox + 70, 105);
      ctx.stroke();

      ctx.fillStyle = f === 3 ? '#ff5533' : '#ffe082';
      ctx.beginPath();
      ctx.arc(ox + 67, 22 + bob, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }

    return c;
  }
}
