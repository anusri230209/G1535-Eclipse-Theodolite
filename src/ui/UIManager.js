/**
 * UIManager.js
 * Manages Main Menu, Level Select, How to Play, Settings, Pause,
 * Victory/Failure overlays, and compact brass-and-stone HUD.
 */
export class UIManager {
  constructor(uiLayer, callbacks) {
    this.root = uiLayer;
    this.cb = callbacks;
    this.hudEls = null;
  }

  clear() {
    this.root.innerHTML = '';
    this.hudEls = null;
  }

  showMainMenu() {
    this.clear();
    const wrap = document.createElement('div');
    wrap.className = 'interactive';
    wrap.style.cssText = `
      position:absolute; inset:0; display:flex; flex-direction:column;
      align-items:center; justify-content:center;
      background: radial-gradient(circle at 50% 35%, rgba(28,36,62,0.55), rgba(6,8,15,0.88));
    `;
    wrap.innerHTML = `
      <div style="text-align:center; max-width:620px; padding:36px 44px; border:1px solid rgba(212,175,55,0.45); background:rgba(12,16,28,0.85); box-shadow:0 20px 60px rgba(0,0,0,0.8); border-radius:6px;">
        <div class="font-display" style="letter-spacing:0.35em; font-size:13px; color:#d4af37; margin-bottom:8px;">ANCIENT ASTRONOMICAL OBSERVATORY</div>
        <h1 class="font-display" style="font-size:46px; font-weight:900; color:#f7e7c0; text-shadow:0 2px 18px rgba(212,175,55,0.35); margin-bottom:4px;">G1535</h1>
        <div class="font-lore" style="font-size:24px; font-style:italic; color:#9cd8e8; margin-bottom:28px;">Eclipse Theodolite</div>
        <div style="display:flex; flex-direction:column; gap:10px; width:260px; margin:0 auto;">
          <button id="btn-start" class="menu-btn primary" aria-label="Start Expedition">Start Expedition</button>
          <button id="btn-levels" class="menu-btn" aria-label="Select Chamber">Select Chamber</button>
          <button id="btn-how" class="menu-btn" aria-label="How to Play">How to Play</button>
          <button id="btn-settings" class="menu-btn" aria-label="Audio and Settings">Audio & Settings</button>
        </div>
      </div>
    `;
    this._injectButtonStyles(wrap);
    this.root.appendChild(wrap);

    wrap.querySelector('#btn-start').onclick = () => this.cb.startLevel(1);
    wrap.querySelector('#btn-levels').onclick = () => this.showLevelSelect();
    wrap.querySelector('#btn-how').onclick = () => this.showHowToPlay();
    wrap.querySelector('#btn-settings').onclick = () => this.showSettings();
  }

  showLevelSelect() {
    this.clear();
    const wrap = this._modal(`
      <h2 class="font-display" style="color:#f3d485; margin-bottom:18px;">Select Observatory Chamber</h2>
      <div style="display:flex; flex-direction:column; gap:12px; margin-bottom:22px;">
        <button id="lvl-1" class="menu-btn primary">Chamber I: Observatory Training</button>
        <button id="lvl-2" class="menu-btn primary">Chamber II: The Eclipse Chamber</button>
      </div>
      <button id="btn-back" class="menu-btn">Back</button>
    `);
    wrap.querySelector('#lvl-1').onclick = () => this.cb.startLevel(1);
    wrap.querySelector('#lvl-2').onclick = () => this.cb.startLevel(2);
    wrap.querySelector('#btn-back').onclick = () => this.showMainMenu();
  }

  showHowToPlay() {
    this.clear();
    const wrap = this._modal(`
      <h2 class="font-display" style="color:#f3d485; margin-bottom:14px;">Astronomer's Manual</h2>
      <div style="text-align:left; font-size:14px; line-height:1.65; color:#d8d2c5; margin-bottom:20px;">
        <p><strong style="color:#ffd875;">A / D & W / S</strong> (or Mouse Drag): Rotate and elevate the brass Theodolite.</p>
        <p><strong style="color:#ffd875;">SHIFT</strong>: Precision micro-adjustment (generates minimal noise).</p>
        <p><strong style="color:#ffd875;">SPACE</strong>: Activate / deactivate the optical laser beam.</p>
        <p><strong style="color:#ffd875;">E</strong> (or Click): Switch between Theodolites.</p>
        <p><strong style="color:#ffd875;">R / ESC</strong>: Restart chamber / Pause.</p>
        <p style="margin-top:10px; color:#9cd8e8;">Align the beam with the crystal receiver to materialize the Laser Viaduct. Pause adjustments when Sentries listen!</p>
      </div>
      <button id="btn-back" class="menu-btn">Back</button>
    `);
    wrap.querySelector('#btn-back').onclick = () => this.showMainMenu();
  }

  showSettings() {
    this.clear();
    const vol = Math.round(this.cb.getVolume() * 100);
    const muted = this.cb.isMuted();
    const wrap = this._modal(`
      <h2 class="font-display" style="color:#f3d485; margin-bottom:16px;">Audio & Settings</h2>
      <div style="margin-bottom:18px; text-align:left;">
        <label style="display:block; font-size:13px; color:#d4af37; margin-bottom:6px;">Master Volume: <span id="vol-lbl">${vol}%</span></label>
        <input id="vol-slider" type="range" min="0" max="100" value="${vol}" style="width:100%; accent-color:#d4af37;" />
      </div>
      <div style="display:flex; gap:10px; justify-content:center; margin-bottom:18px;">
        <button id="btn-mute" class="menu-btn">${muted ? 'Unmute Audio' : 'Mute Audio'}</button>
      </div>
      <button id="btn-back" class="menu-btn">Back</button>
    `);
    const slider = wrap.querySelector('#vol-slider');
    const lbl = wrap.querySelector('#vol-lbl');
    slider.oninput = () => {
      lbl.textContent = `${slider.value}%`;
      this.cb.setVolume(Number(slider.value) / 100);
    };
    wrap.querySelector('#btn-mute').onclick = (e) => {
      const m = this.cb.toggleMute();
      e.target.textContent = m ? 'Unmute Audio' : 'Mute Audio';
    };
    wrap.querySelector('#btn-back').onclick = () => this.showMainMenu();
  }

  showHUD(level) {
    this.clear();
    const hud = document.createElement('div');
    hud.style.cssText = 'position:absolute; inset:0; pointer-events:none; padding:12px 16px; display:flex; flex-direction:column; justify-content:space-between;';
    hud.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
        <div style="background:rgba(10,14,24,0.78); border:1px solid rgba(212,175,55,0.4); padding:8px 14px; border-radius:4px; max-width:440px;">
          <div class="font-display" style="font-size:13px; color:#f3d485; letter-spacing:0.08em;">${level.name}</div>
          <div id="hud-obj" style="font-size:12px; color:#d8d2c5; margin-top:2px;">${level.objective}</div>
        </div>
        <div style="display:flex; gap:8px; pointer-events:auto;">
          <button id="hud-restart" class="hud-btn">Restart (R)</button>
          <button id="hud-pause" class="hud-btn">Pause (ESC)</button>
        </div>
      </div>

      <div id="hud-tutorial" style="align-self:center; background:rgba(12,16,28,0.82); border:1px solid rgba(130,225,255,0.4); padding:6px 14px; border-radius:4px; font-size:12px; color:#bfefff;"></div>

      <div style="display:flex; justify-content:space-between; align-items:flex-end; gap:12px;">
        <div style="background:rgba(10,14,24,0.82); border:1px solid rgba(212,175,55,0.4); padding:8px 12px; border-radius:4px; font-size:12px; display:flex; gap:16px;">
          <div><span style="color:#a89a78;">Instrument:</span> <strong id="hud-theo" style="color:#ffd875;">-</strong></div>
          <div><span style="color:#a89a78;">Horiz:</span> <strong id="hud-h">0°</strong></div>
          <div><span style="color:#a89a78;">Vert:</span> <strong id="hud-v">0°</strong></div>
          <div><span style="color:#a89a78;">Accuracy:</span> <strong id="hud-acc">0%</strong></div>
          <div><span style="color:#a89a78;">Beam:</span> <strong id="hud-beam">OFF</strong></div>
          <div><span style="color:#a89a78;">Viaduct:</span> <strong id="hud-bridge">0%</strong></div>
        </div>
        <div style="background:rgba(10,14,24,0.82); border:1px solid rgba(212,175,55,0.4); padding:8px 12px; border-radius:4px; font-size:12px; display:flex; gap:14px;">
          <div><span style="color:#a89a78;">Solar:</span> <strong id="hud-shadow">-</strong></div>
          <div><span style="color:#a89a78;">Noise:</span> <strong id="hud-noise">0%</strong></div>
          <div><span style="color:#a89a78;">Sentry:</span> <strong id="hud-alert">CALM</strong></div>
        </div>
      </div>
    `;
    const style = document.createElement('style');
    style.textContent = `.hud-btn{background:rgba(20,26,42,0.9);color:#f3d485;border:1px solid rgba(212,175,55,0.5);padding:5px 10px;border-radius:3px;font-size:11px;cursor:pointer;font-family:Cinzel,serif;} .hud-btn:hover{background:rgba(212,175,55,0.2);}`;
    hud.appendChild(style);
    this.root.appendChild(hud);

    hud.querySelector('#hud-restart').onclick = () => this.cb.restart();
    hud.querySelector('#hud-pause').onclick = () => this.cb.togglePause();

    this.hudEls = {
      theo: hud.querySelector('#hud-theo'),
      h: hud.querySelector('#hud-h'),
      v: hud.querySelector('#hud-v'),
      acc: hud.querySelector('#hud-acc'),
      beam: hud.querySelector('#hud-beam'),
      bridge: hud.querySelector('#hud-bridge'),
      shadow: hud.querySelector('#hud-shadow'),
      noise: hud.querySelector('#hud-noise'),
      alert: hud.querySelector('#hud-alert'),
      tutorial: hud.querySelector('#hud-tutorial'),
    };
  }

  updateHUD(theo, shadowLabel, noiseLevel, maxAlert, tutorialText) {
    if (!this.hudEls || !theo) return;
    const e = this.hudEls;
    e.theo.textContent = theo.label;
    e.h.textContent = `${theo.theodoliteAngle.toFixed(1)}°`;
    e.v.textContent = `${theo.verticalAngle.toFixed(1)}°`;
    e.acc.textContent = `${theo.alignmentAccuracy}%`;
    e.acc.style.color = theo.alignmentAccuracy >= 90 ? '#88ffbe' : '#f7e7c0';
    e.beam.textContent = theo.locked ? 'LOCKED' : theo.beamActive ? 'ACTIVE' : 'STANDBY';
    e.beam.style.color = theo.locked ? '#88ffbe' : theo.beamActive ? '#ffd875' : '#9aa4b8';
    e.bridge.textContent = `${Math.round(theo.bridgeProgress * 100)}%`;
    e.shadow.textContent = shadowLabel;
    e.noise.textContent = `${Math.round(noiseLevel * 100)}%`;
    e.alert.textContent = maxAlert > 65 ? 'ALERT!' : maxAlert > 20 ? 'LISTENING' : 'CALM';
    e.alert.style.color = maxAlert > 65 ? '#ff6666' : maxAlert > 20 ? '#ffd257' : '#88ffbe';
    e.tutorial.textContent = tutorialText || '';
    e.tutorial.style.display = tutorialText ? 'block' : 'none';
  }

  showPause() {
    const wrap = this._modal(`
      <h2 class="font-display" style="color:#f3d485; margin-bottom:18px;">Expedition Paused</h2>
      <div style="display:flex; flex-direction:column; gap:10px;">
        <button id="p-resume" class="menu-btn primary">Resume</button>
        <button id="p-restart" class="menu-btn">Restart Chamber</button>
        <button id="p-menu" class="menu-btn">Main Menu</button>
      </div>
    `);
    wrap.querySelector('#p-resume').onclick = () => this.cb.togglePause();
    wrap.querySelector('#p-restart').onclick = () => this.cb.restart();
    wrap.querySelector('#p-menu').onclick = () => this.cb.toMenu();
  }

  showVictory(levelId, rating = 'Gold') {
    const hasNext = levelId === 1;
    const wrap = this._modal(`
      <div class="font-display" style="font-size:12px; letter-spacing:0.25em; color:#88ffbe; margin-bottom:6px;">VIADUCT STABILIZED</div>
      <h2 class="font-display" style="color:#f3d485; margin-bottom:8px;">Chamber ${levelId} Complete</h2>
      <div class="font-display" style="font-size:15px; color:#ffd875; margin-bottom:12px;">Performance Rating: <strong>${rating}</strong></div>
      <p style="font-size:14px; color:#d8d2c5; margin-bottom:20px;">The optical bridge hums with ancient solar energy.</p>
      <div style="display:flex; flex-direction:column; gap:10px;">
        ${hasNext ? '<button id="v-next" class="menu-btn primary">Proceed to Chamber II</button>' : ''}
        <button id="v-restart" class="menu-btn">Replay Chamber</button>
        <button id="v-menu" class="menu-btn">Main Menu</button>
      </div>
    `);
    if (hasNext) wrap.querySelector('#v-next').onclick = () => this.cb.startLevel(2);
    wrap.querySelector('#v-restart').onclick = () => this.cb.restart();
    wrap.querySelector('#v-menu').onclick = () => this.cb.toMenu();
  }

  showFailure() {
    const wrap = this._modal(`
      <div class="font-display" style="font-size:12px; letter-spacing:0.25em; color:#ff6b6b; margin-bottom:6px;">DETECTION TRIGGERED</div>
      <h2 class="font-display" style="color:#f3d485; margin-bottom:12px;">Sentry Alerted</h2>
      <p style="font-size:14px; color:#d8d2c5; margin-bottom:20px;">Excessive mechanical noise drew the observatory guardian.</p>
      <div style="display:flex; flex-direction:column; gap:10px;">
        <button id="f-restart" class="menu-btn primary">Retry Chamber (R)</button>
        <button id="f-menu" class="menu-btn">Main Menu</button>
      </div>
    `);
    wrap.querySelector('#f-restart').onclick = () => this.cb.restart();
    wrap.querySelector('#f-menu').onclick = () => this.cb.toMenu();
  }

  _modal(innerHtml) {
    const wrap = document.createElement('div');
    wrap.className = 'interactive modal-overlay';
    wrap.style.cssText = 'position:absolute; inset:0; display:flex; align-items:center; justify-content:center; background:rgba(5,7,14,0.72);';
    wrap.innerHTML = `
      <div style="text-align:center; width:380px; padding:28px 32px; border:1px solid rgba(212,175,55,0.45); background:rgba(12,16,28,0.92); border-radius:6px; box-shadow:0 16px 50px rgba(0,0,0,0.85);">
        ${innerHtml}
      </div>
    `;
    this._injectButtonStyles(wrap);
    this.root.appendChild(wrap);
    return wrap;
  }

  _injectButtonStyles(container) {
    const style = document.createElement('style');
    style.textContent = `
      .menu-btn {
        background: rgba(25, 32, 52, 0.9);
        color: #f4e6c8;
        border: 1px solid rgba(212, 175, 55, 0.45);
        padding: 10px 16px;
        border-radius: 4px;
        font-family: 'Cinzel', serif;
        font-size: 14px;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .menu-btn:hover { background: rgba(212, 175, 55, 0.22); border-color: #ffd875; }
      .menu-btn.primary { background: linear-gradient(180deg, rgba(196,145,48,0.35), rgba(120,82,20,0.45)); border-color: #e6c065; }
    `;
    container.appendChild(style);
  }
}
