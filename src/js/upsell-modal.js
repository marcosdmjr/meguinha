export class UpsellModal {
  constructor() {
    this.modal = document.getElementById('modal-upsell');
    this.closeBtn = document.getElementById('modal-upsell-close');
    this.acceptBtn = document.getElementById('btn-upsell-accept');
    this.declineBtn = document.getElementById('btn-upsell-decline');

    this.diffElement = this.modal.querySelector('.modal-upsell-diff');
    this.currentElement = this.modal.querySelector('.modal-upsell-current');
    this.upgradeElement = this.modal.querySelector('.modal-upsell-upgrade');
    this.acceptValueElement = document.getElementById('btn-upsell-value');
    this.originalValueElement = document.getElementById('btn-upsell-original');

    this.donationValues = [20, 25, 30, 40, 60, 100, 150, 250, 500];
    this.currentValue = null;
    this.upgradeValue = null;
    this.callback = null;

    this.init();
  }

  init() {
    this.closeBtn.addEventListener('click', () => this.close());

    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) {
        this.close();
      }
    });

    this.acceptBtn.addEventListener('click', () => {
      if (this.callback && this.upgradeValue) {
        this.callback(this.upgradeValue);
      }
      this.close();
    });

    this.declineBtn.addEventListener('click', () => {
      if (this.callback && this.currentValue) {
        this.callback(this.currentValue);
      }
      this.close();
    });
  }

  getNextValue(currentValue) {
    const currentIndex = this.donationValues.indexOf(currentValue);

    if (currentIndex === -1) {
      return this.donationValues.find(v => v > currentValue) || currentValue;
    }

    if (currentIndex < this.donationValues.length - 1) {
      return this.donationValues[currentIndex + 1];
    }

    return null;
  }

  show(selectedValue, callback) {
    this.currentValue = selectedValue;
    this.upgradeValue = this.getNextValue(selectedValue);
    this.callback = callback;

    if (!this.upgradeValue) {
      if (callback) {
        callback(selectedValue);
      }
      return;
    }

    const difference = this.upgradeValue - this.currentValue;

    this.diffElement.textContent = `R$ ${difference},00`;
    this.currentElement.textContent = `R$ ${this.currentValue},00`;
    this.upgradeElement.textContent = `R$ ${this.upgradeValue},00`;
    this.acceptValueElement.textContent = `R$ ${this.upgradeValue},00`;
    this.originalValueElement.textContent = `R$ ${this.currentValue},00`;

    this.modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.modal.classList.add('hidden');
    document.body.style.overflow = '';
  }
}
