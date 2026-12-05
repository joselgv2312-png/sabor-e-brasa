import type { CategoryId, Product } from '../domain/types';

/** Cardápio de EXEMPLO (mesmo conteúdo das telas do Figma). Substituir pelos itens reais. */
export const categories: { id: CategoryId; label: string }[] = [
  { id: 'lanches', label: 'Lanches' },
  { id: 'pizzas', label: 'Pizzas' },
  { id: 'porcoes', label: 'Porções' },
  { id: 'bebidas', label: 'Bebidas' },
];

export const products: Product[] = [
  {
    slug: 'x-brasa', name: 'X-Brasa', category: 'lanches',
    summary: 'Burger na brasa, queijo e salada',
    description: 'Pão brioche, burger 150 g na brasa, queijo, alface, tomate e molho da casa.',
    cartNote: 'Burger 150 g', price: 2490, image: 'burger', available: true,
    extras: [
      { id: 'bacon', name: 'Bacon', price: 400 },
      { id: 'queijo', name: 'Queijo extra', price: 300 },
      { id: 'ovo', name: 'Ovo', price: 200 },
    ],
  },
  {
    slug: 'pizza-calabresa', name: 'Pizza Calabresa', category: 'pizzas',
    summary: 'Média, 6 fatias, com cebola',
    description: 'Pizza média de 6 fatias com calabresa e cebola.',
    cartNote: 'Média, 6 fatias', price: 4200, image: 'pizza', available: true, extras: [],
  },
  {
    slug: 'batata-frita', name: 'Batata Frita', category: 'porcoes',
    summary: 'Porção crocante de 300 g',
    description: 'Porção de 300 g de batata frita crocante.',
    cartNote: 'Porção 300 g', price: 1490, image: 'fries', available: true, extras: [],
  },
  {
    slug: 'refrigerante-lata', name: 'Refrigerante Lata', category: 'bebidas',
    summary: '350 ml, bem gelado',
    description: 'Lata de 350 ml, servida bem gelada.',
    cartNote: 'Lata 350 ml', price: 600, image: 'drink', available: true, extras: [],
  },
  {
    slug: 'combo-da-casa', name: 'Combo da casa', category: null,
    summary: 'X-Brasa + batata + refri',
    description: 'X-Brasa, porção de batata frita e refrigerante em lata.',
    cartNote: 'X-Brasa + batata + refri', price: 3990, image: 'fries', available: true, extras: [],
  },
];

/** Busca um produto pelo identificador de URL. @returns o produto ou `undefined`. */
export const findProduct = (slug: string): Product | undefined => products.find((p) => p.slug === slug);
