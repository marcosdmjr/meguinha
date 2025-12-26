export function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
}

export function formatCurrencyWithCents(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}

export function formatNumber(value) {
  return new Intl.NumberFormat('pt-BR').format(value);
}

export function applyMask(value, pattern) {
  const cleaned = value.replace(/\D/g, '');
  let formatted = '';
  let valueIndex = 0;

  for (let i = 0; i < pattern.length && valueIndex < cleaned.length; i++) {
    if (pattern[i] === '9') {
      formatted += cleaned[valueIndex];
      valueIndex++;
    } else {
      formatted += pattern[i];
    }
  }

  return formatted;
}

export function maskCEP(value) {
  return applyMask(value, '99999-999');
}

export function maskPhone(value) {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length <= 10) {
    return applyMask(value, '(99) 9999-99999');
  }
  return applyMask(value, '(99) 99999-9999');
}

export function smoothScroll(element) {
  element.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
}

export function generateTransactionId() {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `TXN${timestamp}${random}`;
}

export function generatePixCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '00020126';
  for (let i = 0; i < 80; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

export function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1) + min);
}
