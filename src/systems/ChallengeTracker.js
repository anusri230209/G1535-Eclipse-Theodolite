/**
 * ChallengeTracker.js
 * Tracks stealth, precision, and completion time to award Bronze/Silver/Gold/Platinum ratings.
 */
export class ChallengeTracker {
  constructor() {
    this.reset();
  }

  reset() {
    this.elapsed = 0;
    this.maxAlert = 0;
    this.restarts = 0;
  }

  update(dt, maxAlert) {
    this.elapsed += dt;
    this.maxAlert = Math.max(this.maxAlert, maxAlert);
  }

  recordRestart() {
    this.restarts += 1;
  }

  getFormattedTime() {
    const mins = Math.floor(this.elapsed / 60);
    const secs = Math.floor(this.elapsed % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  getRating() {
    if (this.maxAlert < 15 && this.elapsed < 45 && this.restarts === 0) return 'Platinum';
    if (this.maxAlert < 35 && this.elapsed < 75) return 'Gold';
    if (this.maxAlert < 70) return 'Silver';
    return 'Bronze';
  }
}
