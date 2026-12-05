import { findProduct } from '../data/menu';
import { cleanText } from '../utils/sanitize';
import type { CartLine } from './types';

export const MAX_QUANTITY = 99;
export const MAX_NOTE = 140;

const clamp = (n: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.floor(n) || 1));

/**
 * Adiciona um item ao carrinho. Itens idênticos (mesmo produto, adicionais e observação) são somados.
 * Função pura: usada por `state/cart.ts`.
 * @param lines carrinho atual
 * @param input produto, adicionais, observação e quantidade
 * @returns novo carrinho; o mesmo, se o produto não existir ou estiver indisponível
 */
export function addLine(
  lines: CartLine[],
  input: { slug: string; extraIds?: string[]; note?: string; quantity?: number },
): CartLine[] {
  const product = findProduct(input.slug);
  if (!product?.available) return lines;
  const extraIds = product.extras.map((e) => e.id).filter((id) => input.extraIds?.includes(id));
  const note = cleanText(input.note ?? '', MAX_NOTE);
  const id = JSON.stringify([product.slug, extraIds, note]);
  const quantity = clamp(input.quantity ?? 1);
  if (lines.some((l) => l.id === id)) {
    return lines.map((l) => (l.id === id ? { ...l, quantity: clamp(l.quantity + quantity) } : l));
  }
  return [...lines, { id, slug: product.slug, extraIds, note, quantity }];
}

/** Define a quantidade de uma linha, limitada entre 1 e 99. Para excluir use `removeLine`. */
export const setQuantity = (lines: CartLine[], id: string, quantity: number): CartLine[] =>
  lines.map((l) => (l.id === id ? { ...l, quantity: clamp(quantity) } : l));

export const removeLine = (lines: CartLine[], id: string): CartLine[] => lines.filter((l) => l.id !== id);

export const itemCount = (lines: CartLine[]): number => lines.reduce((sum, l) => sum + l.quantity, 0);

/**
 * Reconstrói o carrinho a partir do que veio do armazenamento do navegador, que não é confiável.
 * Cada linha passa pelas mesmas regras de `addLine`; entradas inválidas são descartadas.
 * @param raw JSON já convertido, de formato desconhecido
 */
export function parseCart(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 50).reduce<CartLine[]>((lines, item) => {
    if (!item || typeof item.slug !== 'string') return lines;
    return addLine(lines, {
      slug: item.slug,
      extraIds: Array.isArray(item.extraIds) ? item.extraIds : [],
      note: item.note,
      quantity: Number(item.quantity),
    });
  }, []);
}
