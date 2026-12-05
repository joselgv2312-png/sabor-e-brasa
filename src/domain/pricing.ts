import { restaurant } from '../config/restaurant';
import { findProduct } from '../data/menu';
import type { CartLine, FulfilmentMode, Product } from './types';

/**
 * Preço de uma unidade com os adicionais escolhidos.
 * @param product item do cardápio
 * @param extraIds adicionais marcados (ids desconhecidos são ignorados)
 * @returns centavos
 */
export function unitPrice(product: Product, extraIds: string[]): number {
  return product.extras.reduce((sum, e) => (extraIds.includes(e.id) ? sum + e.price : sum), product.price);
}

/** Total de uma linha do carrinho em centavos (0 se o produto saiu do cardápio). */
export function lineTotal(line: CartLine): number {
  const product = findProduct(line.slug);
  return product ? unitPrice(product, line.extraIds) * line.quantity : 0;
}

/** Soma de todas as linhas, sem taxa. */
export const subtotal = (lines: CartLine[]): number => lines.reduce((sum, l) => sum + lineTotal(l), 0);

/** Taxa aplicada conforme o modo: retirada no local não paga entrega. */
export const deliveryFee = (mode: FulfilmentMode): number => (mode === 'entrega' ? restaurant.deliveryFee : 0);

/** Valor final do pedido (subtotal + taxa). */
export const orderTotal = (lines: CartLine[], mode: FulfilmentMode): number => subtotal(lines) + deliveryFee(mode);
