export function trackEvent(eventData) {
  console.log('[TRACKING MOCK]', eventData);

  if (window.dataLayer) {
    window.dataLayer.push(eventData);
  }
}

export async function mockViaCEP(cep) {
  console.log('[VIA CEP MOCK] Fetching address for:', cep);

  return new Promise((resolve) => {
    setTimeout(() => {
      const addresses = {
        '01310100': {
          street: 'Avenida Paulista',
          neighborhood: 'Bela Vista',
          city: 'São Paulo',
          state: 'SP'
        },
        '20040020': {
          street: 'Praça Floriano',
          neighborhood: 'Centro',
          city: 'Rio de Janeiro',
          state: 'RJ'
        },
        '30130100': {
          street: 'Avenida Afonso Pena',
          neighborhood: 'Centro',
          city: 'Belo Horizonte',
          state: 'MG'
        }
      };

      const address = addresses[cep] || {
        street: 'Rua Exemplo',
        neighborhood: 'Centro',
        city: 'São Paulo',
        state: 'SP'
      };

      resolve(address);
    }, 500);
  });
}

export function initTracking() {
  console.log('[TRACKING] Initialized (mock mode)');

  if (!window.dataLayer) {
    window.dataLayer = [];
  }

  trackEvent({
    event: 'page_view',
    page: 'donation_campaign',
    timestamp: new Date().toISOString()
  });
}
