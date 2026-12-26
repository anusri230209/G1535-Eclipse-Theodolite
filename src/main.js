import { AssetManager } from './assets/AssetManager.js';
import { InputManager } from './systems/InputManager.js';
import { CameraSystem } from './systems/CameraSystem.js';
import { AudioManager } from './systems/AudioManager.js';
import { ParticleSystem } from './systems/ParticleSystem.js';
import { EnvironmentRenderer } from './systems/EnvironmentRenderer.js';
import { OpticalBeamSystem } from './systems/OpticalBeamSystem.js';
import { LaserBridgeSystem } from './systems/LaserBridgeSystem.js';
import { LevelManager } from './levels/LevelManager.js';
import { UIManager } from './ui/UIManager.js';
import { DifficultyManager } from './systems/DifficultyManager.js';
import { ChallengeTracker } from './systems/ChallengeTracker.js';

class GameEngine {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.uiLayer = document.getElementById('ui-layer');

    this.assets = new AssetManager();
    this.input = new InputManager(this.canvas);
    this.camera = new CameraSystem();
    this.audio = new AudioManager();
    this.particles = new ParticleSystem();
    this.envRenderer = new EnvironmentRenderer();
    this.beamSystem = new OpticalBeamSystem();
    this.bridgeSystem = new LaserBridgeSystem();
    this.difficulty = new DifficultyManager();
    this.challenges = new ChallengeTracker();

    this.state = 'MENU'; // MENU, PLAYING, PAUSED, VICTORY, FAILURE
    this.currentLevelId = 1;
    this.level = null;
    this.activeTheoIndex = 0;
    this.noiseLevel = 0;
    this.time = 0;
    this.lastFrame = performance.now();

    this.ui = new UIManager(this.uiLayer, {
      startLevel: (id) => this.startLevel(id),
      restart: () => this.startLevel(this.currentLevelId),
      togglePause: () => this.togglePause(),
      toMenu: () => this.toMenu(),
      getVolume: () => this.audio.volume,
      setVolume: (v) => this.audio.setVolume(v),
      isMuted: () => this.audio.muted,
      toggleMute: () => this.audio.toggleMute(),
    });
  }

  async init() {
    if (!this.canvas || !this.ctx) return;
    await this.assets.loadAll();
    this.particles.spawnAmbientDust(45);
    this.toMenu();
    requestAnimationFrame((t) => this.loop(t));
  }

  toMenu() {
    this.state = 'MENU';
    this.level = LevelManager.createLevel(1);
    this.ui.showMainMenu();
  }

  startLevel(levelId) {
    this.audio.init();
    this.camera.reset();
    this.currentLevelId = levelId;
    this.level = LevelManager.createLevel(levelId);
    this.activeTheoIndex = 0;
    this.level.theodolites[0].selected = true;
    this.noiseLevel = 0;
    this.challenges.reset();
    const diff = this.difficulty.getPreset();
    this.level.shadow.cycleSpeed *= diff.shadowSpeedMult;
    for (const s of this.level.sentries) s.speed *= diff.sentrySpeedMult;
    this.state = 'PLAYING';
    this.ui.showHUD(this.level);
  }

  togglePause() {
    if (this.state === 'PLAYING') {
      this.state = 'PAUSED';
      this.ui.showPause();
    } else if (this.state === 'PAUSED') {
      this.state = 'PLAYING';
      const overlays = this.uiLayer.querySelectorAll('.modal-overlay');
      overlays.forEach((el) => el.remove());
    }
  }

  loop(now) {
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    this.time += dt;

    this.update(dt);
    this.render();
    this.input.endFrame();

    requestAnimationFrame((t) => this.loop(t));
  }

  update(dt) {
    this.particles.update(dt);

    if (this.state === 'MENU') {
      this.level?.shadow.update(dt, null);
      return;
    }

    if (this.input.wasPressed('Escape') || this.input.wasPressed('KeyP')) {
      if (this.state === 'PLAYING' || this.state === 'PAUSED') this.togglePause();
    }
    if (this.input.wasPressed('KeyM')) {
      this.audio.toggleMute();
    }
    if (this.input.wasPressed('KeyR') && (this.state === 'PLAYING' || this.state === 'FAILURE')) {
      this.challenges.recordRestart();
      this.startLevel(this.currentLevelId);
      return;
    }

    if (this.state !== 'PLAYING' || !this.level) return;

    const theos = this.level.theodolites;
    const activeTheo = theos[this.activeTheoIndex];

    // Switch theodolite with E or mouse click
    if (this.input.wasPressed('KeyE') && theos.length > 1) {
      activeTheo.selected = false;
      this.activeTheoIndex = (this.activeTheoIndex + 1) % theos.length;
      theos[this.activeTheoIndex].selected = true;
    }

    if (this.input.mouse.justDown) {
      for (let i = 0; i < theos.length; i++) {
        if (Math.hypot(this.input.mouse.x - theos[i].x, this.input.mouse.y - (theos[i].y - 50)) < 65) {
          activeTheo.selected = false;
          this.activeTheoIndex = i;
          theos[i].selected = true;
          break;
        }
      }
    }

    // Theodolite controls (Keyboard + Mouse drag)
    const precision = this.input.isDown('ShiftLeft') || this.input.isDown('ShiftRight');
    let dH = 0;
    let dV = 0;
    if (this.input.isDown('KeyA') || this.input.isDown('ArrowLeft')) dH -= 1;
    if (this.input.isDown('KeyD') || this.input.isDown('ArrowRight')) dH += 1;
    if (this.input.isDown('KeyW') || this.input.isDown('ArrowUp')) dV -= 1;
    if (this.input.isDown('KeyS') || this.input.isDown('ArrowDown')) dV += 1;

    let moved = 0;
    if (dH !== 0 || dV !== 0) {
      moved = activeTheo.adjust(dH, dV, dt, precision);
    } else if (this.input.mouse.down) {
      moved = activeTheo.aimToward(this.input.mouse.x, this.input.mouse.y);
    }

    if (moved > 0.02) {
      this.audio.playGearTick(precision);
      const noiseGain = (precision ? 0.12 : 0.65) * this.difficulty.getPreset().noiseMult;
      this.noiseLevel = Math.min(1, this.noiseLevel + noiseGain * dt * 2.4);
      for (const s of this.level.sentries) {
        s.hearNoise(activeTheo.x, activeTheo.y, this.noiseLevel, this.audio);
      }
    } else {
      // Allow inertia to settle smoothly even when keys are released
      activeTheo.adjust(0, 0, dt, precision);
      this.noiseLevel = Math.max(0, this.noiseLevel - dt * 0.9);
    }

    // Toggle optical beam with SPACE
    if (this.input.wasPressed('Space')) {
      const on = activeTheo.toggleBeam();
      if (on) {
        this.audio.playBeamActivate();
        this.noiseLevel = Math.min(1, this.noiseLevel + 0.35);
        for (const s of this.level.sentries) {
          s.hearNoise(activeTheo.x, activeTheo.y, 0.55, this.audio);
        }
      }
    }

    // Animate moving celestial counterweight in Level 2
    if (this.level.id === 2 && this.level.obstacles.length > 0) {
      this.level.obstacles[0].y = 225 + Math.sin(this.time * 0.9) * 55;
    }

    // Update systems
    this.level.shadow.update(dt, activeTheo);
    this.beamSystem.update(dt, theos, this.level.receivers, this.level.obstacles, this.particles);
    this.bridgeSystem.update(dt, theos, this.level.bridges, this.particles, this.audio, this.camera);

    let maxAlert = 0;
    for (const s of this.level.sentries) {
      s.update(dt);
      maxAlert = Math.max(maxAlert, s.alertLevel);
      if (s.state === 'detected') {
        this.state = 'FAILURE';
        this.camera.shake(9, 0.45);
        this.ui.showFailure();
        return;
      }
    }

    this.challenges.update(dt, maxAlert);

    // Check victory
    if (this.level.bridges.every((b) => b.stable)) {
      this.state = 'VICTORY';
      this.ui.showVictory(this.currentLevelId, this.challenges.getRating());
      return;
    }

    this.camera.focusOn((activeTheo.x - 640) * 0.04, 0);
    this.camera.update(dt);

    // Contextual tutorial hint
    let hint = '';
    if (this.level.tutorialSteps?.length) {
      if (!activeTheo.beamActive) hint = this.level.tutorialSteps[0];
      else if (!activeTheo.receiverAlignment) hint = this.level.tutorialSteps[1];
      else hint = this.level.tutorialSteps[2] || '';
    }

    this.ui.updateHUD(activeTheo, this.level.shadow.stateLabel, this.noiseLevel, maxAlert, hint);
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, 1280, 720);
    if (!this.level) return;

    const cam = this.camera.getOffset();
    this.envRenderer.renderBackground(ctx, this.level, this.assets, cam, this.time);

    ctx.save();
    ctx.translate(cam.x, cam.y);
    this.envRenderer.renderPlatformsAndReceivers(ctx, this.level, this.assets, this.time);
    this.bridgeSystem.render(ctx, this.level.bridges, this.time);
    this.beamSystem.render(ctx, this.level.theodolites, this.time);

    for (const theo of this.level.theodolites) {
      theo.render(ctx, this.assets);
    }
    for (const sentry of this.level.sentries) {
      sentry.render(ctx, this.assets);
    }
    ctx.restore();

    this.particles.render(ctx);
    this.level.shadow.render(ctx);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const engine = new GameEngine();
  engine.init();
});
