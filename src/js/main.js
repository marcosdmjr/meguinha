import '../css/reset.css';
import '../css/variables.css';
import '../css/base.css';
import '../css/components.css';
import '../css/sections.css';
import '../css/donation.css';
import '../css/upsell.css';
import '../css/checkout.css';
import '../css/pix-page.css';

import { VideoController } from './video.js';
import { initTracking } from './tracking-mock.js';
import { initCampaignHeader } from './campaign-header.js';
import { DonationSelector } from './donation-selector.js';
import { UpsellModal } from './upsell-modal.js';
import { CheckoutFlow } from './checkout-flow.js';
import PixPage from './pix-page.js';
import { validateConfig } from './config.js';

console.log('');
console.log('========================================');
console.log('🎯 INICIANDO APLICAÇÃO');
console.log('========================================');
console.log('');

validateConfig();

class App {
  constructor() {
    console.log('📦 Criando instância da App...');

    this.videoController = null;
    this.donationSelector = null;
    this.upsellModal = null;
    this.checkoutFlow = null;
    this.pixPage = null;

    this.init();
  }

  init() {
    console.log('⚙️ Inicializando módulos...');

    initTracking();
    initCampaignHeader();

    this.videoController = new VideoController();
    this.donationSelector = new DonationSelector();
    this.upsellModal = new UpsellModal();
    this.checkoutFlow = new CheckoutFlow();
    this.pixPage = new PixPage();

    window.pixPage = this.pixPage;

    this.initDonationFlow();
    this.initFAQ();

    console.log('');
    console.log('✅ Aplicação inicializada com sucesso!');
    console.log('');
  }

  initDonationFlow() {
    const btnDonate = document.getElementById('btn-donate');

    if (!btnDonate) {
      console.error('❌ Botão doar não encontrado!');
      return;
    }

    btnDonate.addEventListener('click', () => {
      const selectedValue = this.donationSelector.getSelectedValue();

      if (selectedValue) {
        this.upsellModal.show(selectedValue, (finalValue) => {
          this.checkoutFlow.start(finalValue);
        });
      }
    });
  }

  initFAQ() {
    const faqHeaders = document.querySelectorAll('.accordion-header');

    faqHeaders.forEach(header => {
      header.addEventListener('click', () => {
        const content = header.nextElementSibling;
        const isExpanded = header.getAttribute('aria-expanded') === 'true';

        faqHeaders.forEach(h => {
          h.setAttribute('aria-expanded', 'false');
          if (h.nextElementSibling) {
            h.nextElementSibling.classList.add('hidden');
          }
        });

        if (!isExpanded) {
          header.setAttribute('aria-expanded', 'true');
          if (content) {
            content.classList.remove('hidden');
          }
        }
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  console.log('📄 DOM carregado, criando App...');
  new App();
});
