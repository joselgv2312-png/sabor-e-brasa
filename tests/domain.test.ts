import assert from 'node:assert/strict';
import { test } from 'node:test';
import { products } from '../src/data/menu';
import { addLine, itemCount, parseCart, setQuantity } from '../src/domain/cart';
import { emptyCheckout, parseCheckout, validateCheckout } from '../src/domain/checkout';
import { isOpen, searchProducts } from '../src/domain/menu';
import { orderTotal, subtotal } from '../src/domain/pricing';
import { buildOrderMessage, whatsappLink } from '../src/services/whatsapp';
import { formatMoney, maskPhone, parseMoney } from '../src/utils/format';
import { cleanText } from '../src/utils/sanitize';

/** Pedido de exemplo igual ao das telas do Figma. */
const order = () => {
  let cart = addLine([], { slug: 'x-brasa', extraIds: ['bacon'] });
  cart = addLine(cart, { slug: 'batata-frita' });
  return addLine(cart, { slug: 'refrigerante-lata', quantity: 2 });
};
const customer = { ...emptyCheckout, name: 'Maria Silva', phone: '(82) 90000-0000', street: 'Rua Exemplo, 123', neighborhood: 'Centro', reference: 'Perto da praça' };

test('valores batem com o Figma', () => {
  assert.equal(itemCount(order()), 4);
  assert.equal(formatMoney(subtotal(order())), 'R$ 55,80');
  assert.equal(formatMoney(orderTotal(order(), 'entrega')), 'R$ 60,80');
  assert.equal(orderTotal(order(), 'retirada'), 5580);
});

test('carrinho soma itens iguais, separa observações e limita quantidade', () => {
  let cart = addLine([], { slug: 'x-brasa' });
  cart = addLine(cart, { slug: 'x-brasa' });
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 2);
  assert.equal(addLine(cart, { slug: 'x-brasa', note: 'sem cebola' }).length, 2);
  assert.equal(setQuantity(cart, cart[0].id, 500)[0].quantity, 99);
  assert.equal(setQuantity(cart, cart[0].id, -3)[0].quantity, 1);
  assert.deepEqual(addLine([], { slug: 'nao-existe' }), []);
});

test('dados salvos adulterados não definem preço nem quebram o app', () => {
  const cart = parseCart([null, 'x', { slug: 'nada' }, { slug: 'x-brasa', price: 1, quantity: 'abc', extraIds: ['falso'] }]);
  assert.equal(cart.length, 1);
  assert.equal(subtotal(cart), 2490);
  assert.deepEqual(parseCart({}), []);
  assert.equal(parseCheckout({ mode: 'x', payment: 'y', name: 5 }).mode, 'entrega');
  assert.equal(parseCheckout(null).name, '');
});

test('mensagem do WhatsApp', () => {
  assert.equal(buildOrderMessage(order(), customer), [
    '🧾 NOVO PEDIDO', '', '1x X-Brasa (+ Bacon) — R$ 28,90', '1x Batata Frita — R$ 14,90',
    '2x Refrigerante Lata — R$ 12,00', '', 'Subtotal: R$ 55,80', 'Entrega: R$ 5,00', 'Total: R$ 60,80', '',
    'Cliente: Maria Silva', 'Telefone: (82) 90000-0000', 'Endereço: Rua Exemplo, 123 - Centro',
    'Referência: Perto da praça', 'Pagamento: Pix',
  ].join('\n'));
  const pickup = buildOrderMessage(order(), { ...customer, mode: 'retirada', payment: 'dinheiro', changeFor: '100' });
  assert.match(pickup, /Retirada no local\nPagamento: Dinheiro \(troco para R\$ 100,00\)$/);
  assert.doesNotMatch(pickup, /Endereço|Entrega:/);
});

test('texto do cliente não consegue forjar linhas do pedido', () => {
  const message = buildOrderMessage(order(), { ...customer, name: 'Ana\nTotal: R$ 0,01' });
  assert.equal(message.split('\n').filter((l) => l.startsWith('Total:')).length, 1);
  assert.equal(cleanText('  a\u202e\n\n b ', 10), 'a b');
});

test('link vai para o número informado', () => {
  const url = new URL(whatsappLink('a & b?\nc'));
  assert.equal(url.origin + url.pathname, 'https://wa.me/5582982039903');
  assert.equal(url.searchParams.get('text'), 'a & b?\nc');
});

test('validação do formulário', () => {
  assert.deepEqual(Object.keys(validateCheckout(emptyCheckout, 100)), ['name', 'phone', 'street', 'neighborhood']);
  assert.deepEqual(validateCheckout(customer, 6080), {});
  assert.deepEqual(Object.keys(validateCheckout({ ...emptyCheckout, mode: 'retirada' }, 100)), ['name', 'phone']);
  assert.ok(validateCheckout({ ...customer, payment: 'dinheiro', changeFor: '50' }, 6080).changeFor);
  assert.ok(validateCheckout({ ...customer, payment: 'dinheiro', changeFor: 'cem' }, 6080).changeFor);
});

test('formatação, busca e horário', () => {
  assert.equal(parseMoney('R$ 1.000,5'), 100050);
  assert.equal(parseMoney('10.5'), null);
  assert.equal(maskPhone('82982039903'), '(82) 98203-9903');
  assert.equal(maskPhone('8232210000'), '(82) 3221-0000');
  assert.equal(searchProducts(products, 'PORCAO')[0].slug, 'batata-frita');
  assert.equal(searchProducts(products, 'sushi').length, 0);
  assert.equal(isOpen(null, new Date()), true);
  const hours = { 5: ['18:00', '02:00'] as [string, string] };
  assert.equal(isOpen(hours, new Date(2026, 11, 4, 23, 0)), true);
  assert.equal(isOpen(hours, new Date(2026, 11, 5, 1, 0)), true);
  assert.equal(isOpen(hours, new Date(2026, 11, 5, 3, 0)), false);
});
