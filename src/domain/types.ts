export type CategoryId = 'lanches' | 'pizzas' | 'porcoes' | 'bebidas';
export type ImageKey = 'burger' | 'pizza' | 'fries' | 'drink';

export interface Extra { id: string; name: string; price: number }

export interface Product {
  slug: string;
  name: string;
  /** `null` = promoção exibida no destaque, fora da lista por categoria. */
  category: CategoryId | null;
  summary: string;
  description: string;
  /** Linha curta mostrada no carrinho quando não há adicionais. */
  cartNote: string;
  price: number;
  image: ImageKey;
  extras: Extra[];
  available: boolean;
}

/** Linha do carrinho. Guarda só referências: preços vêm sempre do cardápio atual. */
export interface CartLine {
  id: string;
  slug: string;
  extraIds: string[];
  note: string;
  quantity: number;
}

export type FulfilmentMode = 'entrega' | 'retirada';
export type PaymentMethod = 'pix' | 'cartao' | 'dinheiro';

export interface CheckoutData {
  mode: FulfilmentMode;
  name: string;
  phone: string;
  street: string;
  neighborhood: string;
  reference: string;
  payment: PaymentMethod;
  /** Texto digitado em "Troco para quanto?"; vazio = sem troco. */
  changeFor: string;
}
