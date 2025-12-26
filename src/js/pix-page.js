class PixPage {
  constructor() {
    this.pixModal = document.getElementById('pix-modal');
    this.loadingScreen = document.getElementById('pix-loading-screen');
    this.pixScreen = document.getElementById('pix-screen');
    this.successScreen = document.getElementById('pix-success-screen');
    this.errorScreen = document.getElementById('pix-error-screen');

    this.pixQrImage = document.getElementById('pix-qr-image');
    this.pixCodeText = document.getElementById('pix-code-text');
    this.pixAmount = document.getElementById('pix-amount');
    this.pixTimer = document.getElementById('pix-timer');
    this.btnCopyPix = document.getElementById('btn-copy-pix');
    this.errorMessage = document.getElementById('pix-error-message');

    this.pixCloseBtn = document.getElementById('pix-close');
    this.successCloseBtn = document.getElementById('pix-success-close');
    this.errorCloseBtn = document.getElementById('pix-error-close');

    this.timerInterval = null;
    this.remainingSeconds = 900;
    this.paymentSimulationTimeout = null;

    this.init();
  }

  init() {
    this.btnCopyPix.addEventListener('click', () => this.copyPixCode());
    this.pixCloseBtn.addEventListener('click', () => this.closeModal());
    this.successCloseBtn.addEventListener('click', () => this.closeModal());
    this.errorCloseBtn.addEventListener('click', () => this.closeModal());
  }

  openWithData(checkoutData) {
    console.log('openWithData chamado com:', checkoutData);
    console.log('pixModal:', this.pixModal);
    this.pixModal.classList.remove('hidden');
    this.showLoadingScreen();
    this.createMockTransaction(checkoutData);
  }

  closeModal() {
    this.pixModal.classList.add('hidden');
    this.stopTimer();
    this.clearPaymentSimulation();
    this.resetScreens();
  }

  resetScreens() {
    this.loadingScreen.classList.remove('hidden');
    this.pixScreen.classList.add('hidden');
    this.successScreen.classList.add('hidden');
    this.errorScreen.classList.add('hidden');
  }

  showLoadingScreen() {
    this.loadingScreen.classList.remove('hidden');
    this.pixScreen.classList.add('hidden');
    this.successScreen.classList.add('hidden');
    this.errorScreen.classList.add('hidden');
  }

  createMockTransaction(data) {
    setTimeout(() => {
      const mockQrCode = this.generateMockPixCode(data.totalAmount);
      const mockQrImage = this.generateMockQrImage();

      this.displayPix({
        qr_code: mockQrCode,
        qr_code_base64: mockQrImage
      }, data.totalAmount);

      this.simulatePaymentAfterDelay(8000);
    }, 1500);
  }

  displayPix(transactionData, amount) {
    this.pixQrImage.src = transactionData.qr_code_base64 || '';
    this.pixCodeText.textContent = transactionData.qr_code || '';
    this.pixAmount.textContent = `R$ ${amount.toFixed(2).replace('.', ',')}`;

    this.loadingScreen.classList.add('hidden');
    this.pixScreen.classList.remove('hidden');

    this.startTimer();
  }

  generateMockPixCode(value) {
    const randomId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const formattedValue = value.toFixed(2);
    return `00020126580014BR.GOV.BCB.PIX0136${randomId}520400005303986540${formattedValue}5802BR5913Campanha Apoio6008BRASILIA62070503***63041D3D`;
  }

  generateMockQrImage() {
    const canvas = document.createElement('canvas');
    const size = 300;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#000000';
    const moduleSize = 10;
    const modules = size / moduleSize;

    for (let i = 0; i < modules; i++) {
      for (let j = 0; j < modules; j++) {
        if (Math.random() > 0.5) {
          ctx.fillRect(i * moduleSize, j * moduleSize, moduleSize, moduleSize);
        }
      }
    }

    const finderSize = moduleSize * 7;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, finderSize, finderSize);
    ctx.fillRect(size - finderSize, 0, finderSize, finderSize);
    ctx.fillRect(0, size - finderSize, finderSize, finderSize);

    ctx.fillStyle = '#FFFFFF';
    const innerSize = moduleSize * 5;
    const innerOffset = moduleSize;
    ctx.fillRect(innerOffset, innerOffset, innerSize, innerSize);
    ctx.fillRect(size - finderSize + innerOffset, innerOffset, innerSize, innerSize);
    ctx.fillRect(innerOffset, size - finderSize + innerOffset, innerSize, innerSize);

    ctx.fillStyle = '#000000';
    const dotSize = moduleSize * 3;
    const dotOffset = moduleSize * 2;
    ctx.fillRect(dotOffset, dotOffset, dotSize, dotSize);
    ctx.fillRect(size - finderSize + dotOffset, dotOffset, dotSize, dotSize);
    ctx.fillRect(dotOffset, size - finderSize + dotOffset, dotSize, dotSize);

    return canvas.toDataURL('image/png');
  }

  copyPixCode() {
    const code = this.pixCodeText.textContent;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code)
        .then(() => {
          this.btnCopyPix.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            Código copiado!
          `;
          setTimeout(() => {
            this.btnCopyPix.innerHTML = `
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Copiar código PIX
            `;
          }, 3000);
        })
        .catch(err => {
          console.error('Erro ao copiar código:', err);
          this.fallbackCopyCode(code);
        });
    } else {
      this.fallbackCopyCode(code);
    }
  }

  fallbackCopyCode(code) {
    const textArea = document.createElement('textarea');
    textArea.value = code;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      textArea.remove();
      this.btnCopyPix.textContent = 'Código copiado!';
      setTimeout(() => {
        this.btnCopyPix.textContent = 'Copiar código PIX';
      }, 3000);
    } catch (err) {
      console.error('Erro ao copiar código:', err);
      alert('Erro ao copiar código. Tente selecionar e copiar manualmente.');
    }
  }

  startTimer() {
    this.remainingSeconds = 900;
    this.updateTimerDisplay();

    this.timerInterval = setInterval(() => {
      this.remainingSeconds--;

      if (this.remainingSeconds <= 0) {
        this.stopTimer();
        this.showError('Tempo expirado. Por favor, inicie um novo pagamento.');
        return;
      }

      this.updateTimerDisplay();
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  updateTimerDisplay() {
    const minutes = Math.floor(this.remainingSeconds / 60);
    const seconds = this.remainingSeconds % 60;
    this.pixTimer.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  simulatePaymentAfterDelay(delayMs) {
    this.paymentSimulationTimeout = setTimeout(() => {
      this.stopTimer();
      this.showSuccess();
    }, delayMs);
  }

  clearPaymentSimulation() {
    if (this.paymentSimulationTimeout) {
      clearTimeout(this.paymentSimulationTimeout);
      this.paymentSimulationTimeout = null;
    }
  }

  showSuccess() {
    this.pixScreen.classList.add('hidden');
    this.successScreen.classList.remove('hidden');
  }

  showError(message) {
    this.errorMessage.textContent = message;
    this.loadingScreen.classList.add('hidden');
    this.pixScreen.classList.add('hidden');
    this.errorScreen.classList.remove('hidden');
  }
}

export default PixPage;
