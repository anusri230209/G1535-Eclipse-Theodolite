import { Theodolite } from '../entities/Theodolite.js';
import { Sentry } from '../entities/Sentry.js';
import { ShadowSystem } from '../systems/ShadowSystem.js';

/**
 * LevelManager.js
 * Defines Level 1 (Observatory Training Chamber) and Level 2 (The Eclipse Chamber).
 */
export class LevelManager {
  static getTotalLevels() {
    return 2;
  }

  static createLevel(levelId) {
    if (levelId === 1) {
      return {
        id: 1,
        name: 'Observatory Training Chamber',
        subtitle: 'Phase I — The First Viaduct',
        objective: 'Align the Brass Theodolite with the Eastern Receiver and activate the Laser Viaduct without alerting the Sentry.',
        platforms: [
          { x: 0, y: 540, w: 380, h: 200 },       // West balcony (Theodolite)
          { x: 420, y: 585, w: 440, h: 155 },     // Central lower walkway (Sentry)
          { x: 900, y: 540, w: 380, h: 200 },     // East balcony (Receiver)
        ],
        obstacles: [],
        theodolites: [
          new Theodolite({
            id: 1,
            label: 'West Theodolite',
            x: 210,
            y: 540,
            initialAngle: 0,
            initialVertical: -18,
            targetReceiverId: 'rx1',
            facing: 1,
          }),
        ],
        receivers: [
          { id: 'rx1', x: 1050, y: 540, crystalY: 442, energized: false },
        ],
        bridges: [
          { id: 'b1', theodoliteId: 1, x1: 380, x2: 900, y: 540, progress: 0, stable: false },
        ],
        sentries: [
          new Sentry({ x: 560, y: 585, minX: 455, maxX: 825, speed: 52, hearingRadius: 270 }),
        ],
        shadow: new ShadowSystem({
          enabled: true,
          cycleSpeed: 0.14,
          initialPhase: 0.1,
          umbraWidth: 210,
          penumbraWidth: 160,
        }),
        tutorialSteps: [
          'Use W / S or drag with the mouse to aim the Theodolite toward the glowing Eastern Crystal.',
          'Hold SHIFT for precision micro-adjustments. Press SPACE to activate the optical beam.',
          'Watch the Sentry below! Rapid adjustments create noise—pause when the Sentry listens.',
        ],
      };
    }

    // Level 2: The Eclipse Chamber
    return {
      id: 2,
      name: 'The Eclipse Chamber',
      subtitle: 'Phase II — Twin Viaducts of the Umbra',
      objective: 'Coordinate both Theodolites (press E to switch) to form both Laser Viaducts under shifting Eclipse shadows.',
      platforms: [
        { x: 0, y: 520, w: 280, h: 220 },       // West balcony (Theodolite 1)
        { x: 340, y: 590, w: 600, h: 150 },     // Central chasm walkway (Sentries)
        { x: 540, y: 450, w: 200, h: 28 },      // Suspended central platform (Receivers)
        { x: 1000, y: 520, w: 280, h: 220 },    // East balcony (Theodolite 2)
      ],
      obstacles: [
        { x: 625, y: 240, w: 30, h: 135 },       // Hanging stone counterweight
      ],
      theodolites: [
        new Theodolite({
          id: 1,
          label: 'West Theodolite',
          x: 150,
          y: 520,
          initialAngle: 0,
          initialVertical: -25,
          targetReceiverId: 'rx1',
          facing: 1,
        }),
        new Theodolite({
          id: 2,
          label: 'East Theodolite',
          x: 1130,
          y: 520,
          initialAngle: 0,
          initialVertical: 10,
          targetReceiverId: 'rx2',
          facing: -1,
        }),
      ],
      receivers: [
        { id: 'rx1', x: 585, y: 450, crystalY: 352, energized: false },
        { id: 'rx2', x: 695, y: 450, crystalY: 352, energized: false },
      ],
      bridges: [
        { id: 'b1', theodoliteId: 1, x1: 280, x2: 540, y: 485, progress: 0, stable: false },
        { id: 'b2', theodoliteId: 2, x1: 740, x2: 1000, y: 485, progress: 0, stable: false },
      ],
      sentries: [
        new Sentry({ x: 430, y: 590, minX: 370, maxX: 610, speed: 64, hearingRadius: 290 }),
        new Sentry({ x: 840, y: 590, minX: 670, maxX: 910, speed: 68, hearingRadius: 290, dir: -1 }),
      ],
      shadow: new ShadowSystem({
        enabled: true,
        cycleSpeed: 0.22,
        initialPhase: 1.2,
        umbraWidth: 260,
        penumbraWidth: 190,
      }),
      tutorialSteps: [
        'Press E (or click a Theodolite) to switch between West and East instruments.',
        'Lock both Laser Viaducts onto the suspended central receivers to complete the Eclipse Chamber.',
      ],
    };
  }
}
