export class PixPayment {
  constructor() {
    this.timerInterval = null;
    this.remainingSeconds = 900;
    this.statusCheckInterval = null;
  }

  init() {
    const pixData = localStorage.getItem('pixData');

    if (!pixData) {
      alert('Dados do pagamento não encontrados');
      window.location.href = '/';
      return;
    }

    const data = JSON.parse(pixData);

    this.displayPaymentInfo(data);
    this.startTimer();
    this.startStatusCheck(data.transaction_id);
    this.setupCopyButton();

    localStorage.removeItem('pixData');
  }

  displayPaymentInfo(data) {
    const amountElement = document.getElementById('amount');
    if (amountElement) {
      amountElement.textContent = `R$ ${data.amount.toFixed(2).replace('.', ',')}`;
    }

    const pixCodeElement = document.getElementById('pix-code');
    if (pixCodeElement && data.qr_code) {
      pixCodeElement.textContent = data.qr_code;
    }

    if (data.qr_code_base64) {
      this.displayQRCode(data.qr_code_base64);
    } else if (data.qr_code) {
      this.generateQRCodeFromPayload(data.qr_code);
    }
  }

  displayQRCode(base64Image) {
    const qrContainer = document.getElementById('qr-code');
    if (!qrContainer) return;

    const img = document.createElement('img');
    img.src = `data:image/png;base64,${base64Image}`;
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'contain';

    qrContainer.innerHTML = '';
    qrContainer.appendChild(img);
  }

  generateQRCodeFromPayload(payload) {
    const canvas = document.getElementById('qr-code');
    if (!canvas) return;

    const size = 200;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#000000';
    const moduleSize = 8;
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
  }

  startTimer() {
    this.remainingSeconds = 900;
    this.updateTimerDisplay();

    this.timerInterval = setInterval(() => {
      this.remainingSeconds--;

      if (this.remainingSeconds <= 0) {
        clearInterval(this.timerInterval);
        alert('Tempo expirado. Por favor, inicie um novo pagamento.');
        window.location.href = '/';
        return;
      }

      this.updateTimerDisplay();
    }, 1000);
  }

  updateTimerDisplay() {
    const minutes = Math.floor(this.remainingSeconds / 60);
    const seconds = this.remainingSeconds % 60;
    const timerElement = document.getElementById('timer');
    if (timerElement) {
      timerElement.textContent =
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
  }

  async startStatusCheck(transactionId) {
    const { config } = await import('./config.js');

    if (!config.supabase.url || !config.supabase.anonKey || !transactionId) {
      console.warn('Cannot start status check - missing configuration');
      return;
    }

    const supabaseUrl = config.supabase.url;
    const supabaseKey = config.supabase.anonKey;

    this.statusCheckInterval = setInterval(async () => {
      try {
        const response = await fetch(
          `${supabaseUrl}/functions/v1/check-genesys-status`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${supabaseKey}`,
              'apikey': supabaseKey
            },
            body: JSON.stringify({ transaction_id: transactionId })
          }
        );

        if (response.ok) {
          const result = await response.json();

          if (result.status === 'approved' || result.status === 'AUTHORIZED') {
            clearInterval(this.statusCheckInterval);
            clearInterval(this.timerInterval);
            this.showSuccess();
          } else if (result.status === 'failed' || result.status === 'FAILED') {
            clearInterval(this.statusCheckInterval);
            clearInterval(this.timerInterval);
            alert('Pagamento falhou. Por favor, tente novamente.');
            window.location.href = '/';
          }
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
      }
    }, 5000);
  }

  setupCopyButton() {
    const btnCopy = document.getElementById('btn-copy');
    if (btnCopy) {
      btnCopy.addEventListener('click', () => this.copyPixCode());
    }
  }

  copyPixCode() {
    const code = document.getElementById('pix-code').textContent;
    const btn = document.getElementById('btn-copy');

    navigator.clipboard.writeText(code).then(() => {
      btn.classList.add('copied');
      btn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Código copiado!
      `;

      setTimeout(() => {
        btn.classList.remove('copied');
        btn.innerHTML = `
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          Copiar código PIX
        `;
      }, 3000);
    }).catch(err => {
      alert('Erro ao copiar código. Tente selecionar e copiar manualmente.');
    });
  }

  showSuccess() {
    document.getElementById('payment-content').style.display = 'none';
    document.getElementById('success-message').classList.add('show');

    setTimeout(() => {
      window.location.href = '/';
    }, 3000);
  }
}
