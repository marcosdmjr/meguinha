import { config, validateConfig } from './config.js';

export class GenesysAPI {
  constructor() {
    if (!validateConfig()) {
      throw new Error('Supabase configuration is required. Please check the console for details.');
    }

    this.edgeFunctionUrl = `${config.supabase.url}/functions/v1`;
    this.supabaseKey = config.supabase.anonKey;

    console.log('=== GENESYS API INITIALIZED ===');
    console.log('Edge Function URL:', this.edgeFunctionUrl);
    console.log('================================');
  }

  async createTransaction(checkoutData) {
    try {
      const items = this.buildItems(checkoutData);
      const customer = this.buildCustomer(checkoutData);
      const externalId = this.generateExternalId();
      const webhookUrl = `${this.edgeFunctionUrl}/genesys-webhook`;

      const payload = {
        external_id: externalId,
        total_amount: Number(checkoutData.totalAmount.toFixed(2)),
        payment_method: 'PIX',
        webhook_url: webhookUrl,
        items: items,
        ip: await this.getClientIP(),
        customer: customer
      };

      console.log('Creating transaction with payload:', payload);

      const response = await fetch(`${this.edgeFunctionUrl}/create-genesys-pix`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.supabaseKey}`,
          'apikey': this.supabaseKey
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Transaction creation failed:', errorData);
        throw new Error(errorData.error || 'Failed to create transaction');
      }

      const data = await response.json();
      console.log('Transaction created successfully:', data);

      return data;
    } catch (error) {
      console.error('Error creating transaction:', error);
      throw error;
    }
  }

  buildItems(checkoutData) {
    const items = [];

    items.push({
      id: 'donation-base',
      title: 'Doação Campanha Patriota',
      description: 'Kit Patriota completo com 2 camisetas e 2 bonés personalizados',
      price: Number(checkoutData.baseAmount.toFixed(2)),
      quantity: 1,
      is_physical: true
    });

    if (checkoutData.extras && checkoutData.extras.length > 0) {
      checkoutData.extras.forEach((extra, index) => {
        items.push({
          id: `extra-${index + 1}`,
          title: extra.name,
          description: extra.name,
          price: Number(extra.value.toFixed(2)),
          quantity: 1,
          is_physical: true
        });
      });
    }

    return items;
  }

  buildCustomer(checkoutData) {
    const { identification, delivery } = checkoutData;

    const cleanPhone = identification.phone.replace(/\D/g, '');
    const cleanCPF = identification.cpf.replace(/\D/g, '');
    const cleanCEP = delivery.cep.replace(/\D/g, '');

    return {
      name: `${identification.firstName} ${identification.lastName}`,
      email: identification.email,
      phone: cleanPhone,
      document_type: 'CPF',
      document: cleanCPF,
      address: {
        cep: cleanCEP,
        street: delivery.street,
        number: delivery.number,
        complement: delivery.complement || '',
        neighborhood: delivery.neighborhood,
        city: delivery.city,
        state: delivery.state
      },
      utm_source: this.getUTMParam('utm_source') || '',
      utm_medium: this.getUTMParam('utm_medium') || '',
      utm_campaign: this.getUTMParam('utm_campaign') || '',
      utm_content: this.getUTMParam('utm_content') || '',
      utm_term: this.getUTMParam('utm_term') || ''
    };
  }

  generateExternalId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  async getClientIP() {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch (error) {
      console.warn('Could not fetch client IP:', error);
      return '0.0.0.0';
    }
  }

  getUTMParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param) || '';
  }
}
