/**
 * DifficultyManager.js
 * Controls gameplay difficulty parameters: alignment tolerance, sentry speed,
 * noise sensitivity, and solar cycle speed.
 */
export const DIFFICULTY_PRESETS = {
  EASY: {
    label: 'Easy',
    toleranceDeg: 4.5,
    sentrySpeedMult: 0.85,
    noiseMult: 0.75,
    shadowSpeedMult: 0.8,
  },
  NORMAL: {
    label: 'Normal',
    toleranceDeg: 3.0,
    sentrySpeedMult: 1.0,
    noiseMult: 1.0,
    shadowSpeedMult: 1.0,
  },
  HARD: {
    label: 'Hard',
    toleranceDeg: 1.8,
    sentrySpeedMult: 1.25,
    noiseMult: 1.35,
    shadowSpeedMult: 1.3,
  },
};

export class DifficultyManager {
  constructor() {
    this.mode = 'NORMAL';
  }

  setMode(mode) {
    const key = String(mode).toUpperCase();
    if (DIFFICULTY_PRESETS[key]) this.mode = key;
  }

  getMode() {
    return this.mode;
  }

  getPreset() {
    return DIFFICULTY_PRESETS[this.mode];
  }
}
