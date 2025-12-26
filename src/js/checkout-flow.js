export class CheckoutFlow {
  constructor() {
    this.checkoutPage = document.getElementById('checkout-page');
    this.appContainer = document.getElementById('app');
    this.campaignHeader = document.getElementById('campaign-header');

    if (!this.checkoutPage) {
      console.error('❌ CheckoutFlow: Página de checkout não encontrada!');
      return;
    }

    this.currentStep = 1;
    this.baseAmount = 0;
    this.upsellsTotal = 0;
    this.checkoutData = {};

    this.init();
  }

  init() {
    this.initPersonalizationForm();
    this.initDeliveryForm();
    this.initBackButtons();
  }

  start(initialAmount) {
    if (!this.checkoutPage) {
      return;
    }

    this.baseAmount = parseFloat(initialAmount);
    this.upsellsTotal = 0;
    this.currentStep = 1;
    this.checkoutData = {
      amount: this.baseAmount,
      upsells: []
    };

    this.updateFinalAmount();
    this.showStep(1);

    if (this.appContainer) {
      this.appContainer.style.display = 'none';
    }
    if (this.campaignHeader) {
      this.campaignHeader.style.display = 'none';
    }
    this.checkoutPage.classList.remove('hidden');
    window.scrollTo(0, 0);
  }

  showStep(step) {
    this.currentStep = step;

    const allSteps = this.checkoutPage.querySelectorAll('.checkout-step');
    allSteps.forEach(s => s.classList.add('hidden'));

    const targetStep = this.checkoutPage.querySelector(`.checkout-step[data-step="${step}"]`);
    if (targetStep) {
      targetStep.classList.remove('hidden');
    }

    this.updateProgress();
    window.scrollTo(0, 0);
  }

  updateProgress() {
    const progressSteps = this.checkoutPage.querySelectorAll('.progress-step');
    const progressLines = this.checkoutPage.querySelectorAll('.progress-line');

    progressSteps.forEach((step, index) => {
      const stepNumber = index + 1;

      if (stepNumber < this.currentStep) {
        step.classList.add('completed');
        step.classList.remove('active');
      } else if (stepNumber === this.currentStep) {
        step.classList.add('active');
        step.classList.remove('completed');
      } else {
        step.classList.remove('completed', 'active');
      }
    });

    progressLines.forEach((line, index) => {
      if (index + 1 < this.currentStep) {
        line.classList.add('completed');
      } else {
        line.classList.remove('completed');
      }
    });
  }

  initPersonalizationForm() {
    const form = document.getElementById('form-personalize');
    const capName1 = document.getElementById('cap-name-1');
    const capName2 = document.getElementById('cap-name-2');
    const capCount1 = document.getElementById('cap-count-1');
    const capCount2 = document.getElementById('cap-count-2');

    capName1.addEventListener('input', (e) => {
      capCount1.textContent = e.target.value.length;
    });

    capName2.addEventListener('input', (e) => {
      capCount2.textContent = e.target.value.length;
    });

    const sizeBtns = form.querySelectorAll('.size-btn');
    sizeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const size = btn.dataset.size;
        const sizeSelector = btn.closest('.size-selector');
        const hiddenInput = sizeSelector.nextElementSibling;

        sizeSelector.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        hiddenInput.value = size;
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const shirtSize1 = document.getElementById('shirt-size-1').value;
      const shirtSize2 = document.getElementById('shirt-size-2').value;

      if (!shirtSize1 || !shirtSize2) {
        alert('Por favor, selecione os tamanhos das camisetas');
        return;
      }

      this.checkoutData.personalization = {
        capName1: capName1.value,
        capName2: capName2.value,
        shirtSize1: shirtSize1,
        shirtSize2: shirtSize2
      };

      this.showStep(2);
    });
  }

  updateFinalAmount() {
    const total = this.baseAmount + this.upsellsTotal;
    const finalAmountElement = document.getElementById('final-amount');
    if (finalAmountElement) {
      finalAmountElement.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
    }
  }

  initDeliveryForm() {
    const form = document.getElementById('form-delivery');
    if (!form) {
      console.error('Formulário de entrega não encontrado!');
      return;
    }

    const cepInput = document.getElementById('cep');
    const phoneInput = document.getElementById('phone');
    const cpfInput = document.getElementById('cpf');
    const extraCheckboxes = form.querySelectorAll('input[name="extra"]');

    cepInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length > 8) value = value.slice(0, 8);

      if (value.length > 5) {
        value = value.replace(/^(\d{5})(\d{0,3})/, '$1-$2');
      }

      e.target.value = value;
    });

    cepInput.addEventListener('blur', async () => {
      const cep = cepInput.value.replace(/\D/g, '');
      if (cep.length === 8) {
        try {
          const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
          const data = await response.json();

          if (!data.erro) {
            document.getElementById('street').value = data.logradouro;
            document.getElementById('neighborhood').value = data.bairro;
            document.getElementById('city').value = data.localidade;
            document.getElementById('state').value = data.uf;
            document.getElementById('number').focus();
          }
        } catch (error) {
          console.error('Erro ao buscar CEP:', error);
        }
      }
    });

    phoneInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length > 11) value = value.slice(0, 11);

      if (value.length > 6) {
        value = value.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, '($1) $2-$3');
      } else if (value.length > 2) {
        value = value.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
      } else if (value.length > 0) {
        value = value.replace(/^(\d*)/, '($1');
      }

      e.target.value = value;
    });

    cpfInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length > 11) value = value.slice(0, 11);

      if (value.length > 9) {
        value = value.replace(/^(\d{3})(\d{3})(\d{3})(\d{0,2}).*/, '$1.$2.$3-$4');
      } else if (value.length > 6) {
        value = value.replace(/^(\d{3})(\d{3})(\d{0,3})/, '$1.$2.$3');
      } else if (value.length > 3) {
        value = value.replace(/^(\d{3})(\d{0,3})/, '$1.$2');
      }

      e.target.value = value;
    });

    extraCheckboxes.forEach(checkbox => {
      checkbox.addEventListener('change', () => {
        this.calculateExtras();
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const selectedExtras = [];
      extraCheckboxes.forEach(checkbox => {
        if (checkbox.checked) {
          selectedExtras.push({
            name: checkbox.dataset.name,
            value: parseFloat(checkbox.value)
          });
        }
      });

      this.checkoutData.delivery = {
        cep: document.getElementById('cep').value,
        street: document.getElementById('street').value,
        number: document.getElementById('number').value,
        complement: document.getElementById('complement').value,
        neighborhood: document.getElementById('neighborhood').value,
        city: document.getElementById('city').value,
        state: document.getElementById('state').value
      };

      this.checkoutData.identification = {
        firstName: document.getElementById('first-name').value,
        lastName: document.getElementById('last-name').value,
        email: document.getElementById('email').value,
        phone: phoneInput.value,
        cpf: cpfInput.value
      };

      this.checkoutData.extras = selectedExtras;

      this.finishCheckout();
    });
  }

  calculateExtras() {
    const form = document.getElementById('form-delivery');
    const checkboxes = form.querySelectorAll('input[name="extra"]');

    this.upsellsTotal = 0;
    checkboxes.forEach(checkbox => {
      if (checkbox.checked) {
        this.upsellsTotal += parseFloat(checkbox.value);
      }
    });

    this.updateFinalAmount();
  }

  initBackButtons() {
    const backButtons = this.checkoutPage.querySelectorAll('.btn-checkout-back');
    backButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.currentStep > 1) {
          this.showStep(this.currentStep - 1);
        }
      });
    });
  }

  async finishCheckout() {
    const finalAmount = this.baseAmount + this.upsellsTotal;

    const checkoutDataWithAmount = {
      ...this.checkoutData,
      baseAmount: this.baseAmount,
      totalAmount: finalAmount
    };

    try {
      const { GenesysAPI } = await import('./genesys-api.js');
      const genesysAPI = new GenesysAPI();

      const loadingOverlay = this.showLoadingOverlay('Gerando seu código PIX...');

      const transaction = await genesysAPI.createTransaction(checkoutDataWithAmount);

      localStorage.setItem('pixData', JSON.stringify({
        qr_code: transaction.qr_code,
        qr_code_base64: transaction.qr_code_base64,
        amount: finalAmount,
        transaction_id: transaction.transaction_id,
        external_id: transaction.external_id
      }));

      this.hideLoadingOverlay(loadingOverlay);

      window.location.href = '/pagamento.html';
    } catch (error) {
      console.error('Erro ao processar pagamento:', error);
      alert('Erro ao gerar código PIX. Por favor, tente novamente.');
    }
  }

  showLoadingOverlay(message) {
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.8);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      color: white;
      font-size: 18px;
    `;

    overlay.innerHTML = `
      <div style="margin-bottom: 20px;">
        <div style="border: 3px solid #f3f3f3; border-top: 3px solid #22c55e; border-radius: 50%; width: 50px; height: 50px; animation: spin 1s linear infinite;"></div>
      </div>
      <div>${message}</div>
    `;

    const style = document.createElement('style');
    style.textContent = `
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(overlay);

    return overlay;
  }

  hideLoadingOverlay(overlay) {
    if (overlay && overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }
  }
}
