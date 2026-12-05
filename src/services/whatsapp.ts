import { restaurant } from '../config/restaurant';
import { findProduct } from '../data/menu';
import { fieldLimits } from '../domain/checkout';
import { deliveryFee, lineTotal, orderTotal, subtotal } from '../domain/pricing';
import type { CartLine, CheckoutData } from '../domain/types';
import { formatMoney, parseMoney } from '../utils/format';
import { cleanText } from '../utils/sanitize';

const paymentLabels = { pix: 'Pix', cartao: 'Cartão na entrega', dinheiro: 'Dinheiro' };

/**
 * Monta o texto do pedido enviado ao restaurante (e exibido na prévia).
 * @param lines itens do carrinho
 * @param data dados de entrega e pagamento já validados
 * @returns mensagem em texto puro
 */
export function buildOrderMessage(lines: CartLine[], data: CheckoutData): string {
  const items = lines.flatMap((line) => {
    const product = findProduct(line.slug);
    if (!product) return [];
    const extras = product.extras.filter((e) => line.extraIds.includes(e.id)).map((e) => e.name);
    const head = `${line.quantity}x ${product.name}${extras.length ? ` (+ ${extras.join(', ')})` : ''} — ${formatMoney(lineTotal(line))}`;
    return line.note ? [head, `   Obs.: ${line.note}`] : [head];
  });
  const field = (key: keyof typeof fieldLimits) => cleanText(data[key], fieldLimits[key]);
  const delivering = data.mode === 'entrega';

  let payment = paymentLabels[data.payment];
  if (data.payment === 'dinheiro') {
    const change = parseMoney(data.changeFor);
    payment += change ? ` (troco para ${formatMoney(change)})` : ' (sem troco)';
  }

  return [
    '🧾 NOVO PEDIDO',
    '',
    ...items,
    '',
    `Subtotal: ${formatMoney(subtotal(lines))}`,
    ...(delivering ? [`Entrega: ${formatMoney(deliveryFee(data.mode))}`] : []),
    `Total: ${formatMoney(orderTotal(lines, data.mode))}`,
    '',
    `Cliente: ${field('name')}`,
    `Telefone: ${field('phone')}`,
    ...(delivering
      ? [`Endereço: ${field('street')} - ${field('neighborhood')}`,
         ...(field('reference') ? [`Referência: ${field('reference')}`] : [])]
      : ['Retirada no local']),
    `Pagamento: ${payment}`,
  ].join('\n');
}

/**
 * Link oficial "clique para conversar". O WhatsApp abre com o texto preenchido;
 * o envio depende de o cliente tocar em "Enviar".
 */
export const whatsappLink = (message: string): string =>
  `https://wa.me/${restaurant.whatsappNumber}?text=${encodeURIComponent(message)}`;
