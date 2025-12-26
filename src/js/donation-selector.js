export class DonationSelector {
  constructor() {
    console.log('🚀 DONATION SELECTOR INICIANDO...');

    this.selectedValue = null;
    this.donationCards = document.querySelectorAll('.donation-card');
    this.comparisonBtns = document.querySelectorAll('.comparison-btn');
    this.btnDonate = document.getElementById('btn-donate');
    this.upgradeMessage = document.getElementById('upgrade-message');
    this.upgradeMessageText = document.getElementById('upgrade-message-text');
    this.upgradeBtn = document.getElementById('upgrade-btn');

    console.log('📊 Elementos encontrados:');
    console.log('- Cards:', this.donationCards.length);
    console.log('- Botões comparação:', this.comparisonBtns.length);
    console.log('- Botão doar:', this.btnDonate ? 'SIM' : 'NÃO');
    console.log('- Mensagem upgrade:', this.upgradeMessage ? 'SIM' : 'NÃO');

    this.init();
  }

  init() {
    console.log('⚙️ Inicializando listeners...');

    this.donationCards.forEach((card, index) => {
      const value = card.dataset.value;
      console.log(`Card ${index + 1}: valor = ${value}`);

      card.addEventListener('click', (e) => {
        console.log('🖱️ CLICK! Card valor:', value);
        e.preventDefault();
        this.selectValue(parseInt(value));
      });
    });

    this.comparisonBtns.forEach((btn, index) => {
      const value = btn.dataset.value;
      console.log(`Botão ${index + 1}: valor = ${value}`);

      btn.addEventListener('click', (e) => {
        console.log('🖱️ CLICK! Botão valor:', value);
        e.preventDefault();
        this.selectValue(parseInt(value));
        this.scrollToDonationGrid();
      });
    });

    if (this.upgradeBtn) {
      this.upgradeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        console.log('🔼 Upgrade para R$ 30');
        this.selectValue(30);
      });
    }

    console.log('✅ Inicialização completa!');
  }

  selectValue(value) {
    console.log('');
    console.log('===================');
    console.log('📌 SELECIONANDO:', value);
    console.log('Valor anterior:', this.selectedValue);

    this.selectedValue = value;

    this.donationCards.forEach(card => {
      const cardValue = parseInt(card.dataset.value);
      if (cardValue === value) {
        console.log('✅ Adicionando classe "selected" ao card', cardValue);
        card.classList.add('selected');
      } else {
        card.classList.remove('selected');
      }
    });

    this.updateUpgradeMessage();
    this.updateDonateButton();
    console.log('===================');
    console.log('');
  }

  updateUpgradeMessage() {
    if (!this.upgradeMessage) return;

    if (this.selectedValue && this.selectedValue < 30) {
      const difference = 30 - this.selectedValue;
      this.upgradeMessageText.textContent = `Faltam apenas R$ ${difference} para você ganhar o Kit Patriota completo!`;
      this.upgradeMessage.classList.remove('hidden');
    } else {
      this.upgradeMessage.classList.add('hidden');
    }
  }

  updateDonateButton() {
    if (!this.btnDonate) {
      console.log('❌ Botão doar não encontrado!');
      return;
    }

    if (this.selectedValue) {
      console.log('🔘 Atualizando botão para:', this.selectedValue);
      this.btnDonate.disabled = false;
      this.btnDonate.textContent = `DOAR R$ ${this.selectedValue} AGORA`;
    } else {
      console.log('🔘 Desabilitando botão');
      this.btnDonate.disabled = true;
      this.btnDonate.textContent = 'SELECIONE UM VALOR';
    }
  }

  scrollToDonationGrid() {
    const donationGrid = document.getElementById('donation-grid');
    if (donationGrid) {
      donationGrid.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  getSelectedValue() {
    return this.selectedValue;
  }
}
