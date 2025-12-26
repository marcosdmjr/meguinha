const INITIAL_HOURS = 7;
const INITIAL_MINUTES = 19;
const INITIAL_SECONDS = 27;
const INITIAL_DONATIONS = 847;
const INITIAL_KITS = 153;

class CampaignHeader {
  constructor() {
    this.timerElement = document.getElementById('countdown-timer');
    this.donationsElement = document.getElementById('donations-count');
    this.kitsElement = document.getElementById('kits-remaining');

    const now = Date.now();
    const endTime = now + (INITIAL_HOURS * 3600 + INITIAL_MINUTES * 60 + INITIAL_SECONDS) * 1000;

    this.sessionData = this.loadSessionData();

    if (!this.sessionData.startTime) {
      this.sessionData = {
        startTime: now,
        endTime: endTime,
        donations: INITIAL_DONATIONS,
        kits: INITIAL_KITS,
        minKits: Math.max(50, INITIAL_KITS - 30)
      };
      this.saveSessionData();
    }

    this.init();
  }

  loadSessionData() {
    try {
      const data = sessionStorage.getItem('campaignData');
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }

  saveSessionData() {
    try {
      sessionStorage.setItem('campaignData', JSON.stringify(this.sessionData));
    } catch (e) {
      console.error('Failed to save session data:', e);
    }
  }

  init() {
    this.startTimer();

    if (this.donationsElement) {
      this.startDonationsCounter();
    }

    if (this.kitsElement) {
      this.startKitsCounter();
    }
  }

  startTimer() {
    const updateTimer = () => {
      const now = Date.now();
      const remaining = Math.max(0, this.sessionData.endTime - now);

      const hours = Math.floor(remaining / 3600000);
      const minutes = Math.floor((remaining % 3600000) / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);

      this.timerElement.textContent =
        `${String(hours).padStart(2, '0')}h : ${String(minutes).padStart(2, '0')}m : ${String(seconds).padStart(2, '0')}s`;

      if (remaining > 0) {
        requestAnimationFrame(updateTimer);
      }
    };

    updateTimer();
  }

  startDonationsCounter() {
    const updateDonations = () => {
      if (Math.random() < 0.15) {
        this.sessionData.donations += Math.floor(Math.random() * 3) + 1;
        this.donationsElement.textContent = this.sessionData.donations.toLocaleString('pt-BR');
        this.saveSessionData();
      }
    };

    this.donationsElement.textContent = this.sessionData.donations.toLocaleString('pt-BR');
    setInterval(updateDonations, 8000);
  }

  startKitsCounter() {
    const updateKits = () => {
      if (this.sessionData.kits > this.sessionData.minKits && Math.random() < 0.25) {
        this.sessionData.kits -= 1;
        this.kitsElement.textContent = this.sessionData.kits;
        this.saveSessionData();

        this.kitsElement.style.animation = 'blink 0.5s ease-in-out';
        setTimeout(() => {
          this.kitsElement.style.animation = '';
        }, 500);
      }
    };

    this.kitsElement.textContent = this.sessionData.kits;
    setInterval(updateKits, 12000);
  }
}

export function initCampaignHeader() {
  if (document.getElementById('campaign-header')) {
    new CampaignHeader();
  }
}
