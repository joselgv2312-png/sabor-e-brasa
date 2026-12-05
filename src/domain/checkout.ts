import { parseMoney } from '../utils/format';
import { cleanText } from '../utils/sanitize';
import type { CheckoutData } from './types';

export const emptyCheckout: CheckoutData = {
  mode: 'entrega', name: '', phone: '', street: '', neighborhood: '',
  reference: '', payment: 'pix', changeFor: '',
};

export const fieldLimits = { name: 60, phone: 16, street: 100, neighborhood: 60, reference: 100, changeFor: 12 };

export type CheckoutErrors = Partial<Record<keyof CheckoutData, string>>;

/**
 * Valida os dados de entrega e pagamento.
 * Usada pela tela "Finalizar pedido" e, de novo, pela tela de envio (acesso direto pela URL).
 * @param data dados do formulário
 * @param total valor do pedido em centavos, para conferir o troco
 * @returns mensagens por campo; objeto vazio = válido
 */
export function validateCheckout(data: CheckoutData, total: number): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (cleanText(data.name, fieldLimits.name).length < 2) errors.name = 'Informe seu nome.';
  const digits = data.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 11) errors.phone = 'Informe o telefone com DDD.';
  if (data.mode === 'entrega') {
    if (cleanText(data.street, fieldLimits.street).length < 3) errors.street = 'Informe a rua e o número.';
    if (cleanText(data.neighborhood, fieldLimits.neighborhood).length < 2) errors.neighborhood = 'Informe o bairro.';
  }
  if (data.payment === 'dinheiro' && data.changeFor.trim()) {
    const value = parseMoney(data.changeFor);
    if (value === null) errors.changeFor = 'Digite um valor, por exemplo 100 ou 100,00.';
    else if (value < total) errors.changeFor = 'O valor precisa ser igual ou maior que o total.';
  }
  return errors;
}

/** Converte dados salvos (não confiáveis) em um `CheckoutData` completo e válido em formato. */
export function parseCheckout(raw: unknown): CheckoutData {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const text = (key: keyof typeof fieldLimits) =>
    typeof r[key] === 'string' ? (r[key] as string).slice(0, fieldLimits[key]) : '';
  return {
    mode: r.mode === 'retirada' ? 'retirada' : 'entrega',
    payment: r.payment === 'cartao' || r.payment === 'dinheiro' ? r.payment : 'pix',
    name: text('name'), phone: text('phone'), street: text('street'),
    neighborhood: text('neighborhood'), reference: text('reference'), changeFor: text('changeFor'),
  };
}
