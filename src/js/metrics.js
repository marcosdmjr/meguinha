import { formatCurrency, formatNumber, randomBetween } from './utils.js';

export class MetricsController {
  constructor() {
    this.participants = 15986;
    this.totalRaised = 531130;
    this.goal = 2000000;

    this.participantsEl = document.getElementById('participants-count');
    this.totalRaisedEl = document.getElementById('total-raised');
    this.progressFillEl = document.getElementById('progress-fill');
    this.progressCurrentEl = document.getElementById('progress-current');

    this.updateInterval = null;

    this.init();
  }

  init() {
    this.render();
    this.startAutoUpdate();
  }

  render() {
    if (this.participantsEl) {
      this.participantsEl.textContent = formatNumber(this.participants);
    }

    if (this.totalRaisedEl) {
      this.totalRaisedEl.textContent = formatCurrency(this.totalRaised);
    }

    this.updateProgress();
  }

  updateProgress() {
    const percentage = Math.min((this.totalRaised / this.goal) * 100, 100);

    if (this.progressFillEl) {
      this.progressFillEl.style.width = `${percentage}%`;
    }

    if (this.progressCurrentEl) {
      this.progressCurrentEl.textContent = `${percentage.toFixed(0)}%`;
    }
  }

  increment(participantsDelta, amountDelta) {
    this.participants += participantsDelta;
    this.totalRaised += amountDelta;
    this.render();
  }

  startAutoUpdate() {
    const scheduleNext = () => {
      const delay = randomBetween(5000, 15000);

      this.updateInterval = setTimeout(() => {
        const participantsDelta = randomBetween(1, 3);
        const amountDelta = randomBetween(20, 100);

        this.increment(participantsDelta, amountDelta);
        scheduleNext();
      }, delay);
    };

    scheduleNext();
  }

  stopAutoUpdate() {
    if (this.updateInterval) {
      clearTimeout(this.updateInterval);
      this.updateInterval = null;
    }
  }

  addDonation(amount) {
    this.increment(1, amount);
  }
}
