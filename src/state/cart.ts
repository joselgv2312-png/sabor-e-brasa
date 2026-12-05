import * as rules from '../domain/cart';
import { createStore } from './store';

const store = createStore('local', 'saborbrasa.cart.v1', rules.parseCart);

/** Carrinho atual. `ready` é falso até o navegador carregar o que estava salvo. */
export function useCart() {
  const { ready, value } = store.useStore();
  return { ready, lines: value, count: rules.itemCount(value) };
}

export const cartActions = {
  add: (input: Parameters<typeof rules.addLine>[1]) => store.set((l) => rules.addLine(l, input)),
  setQuantity: (id: string, quantity: number) => store.set((l) => rules.setQuantity(l, id, quantity)),
  remove: (id: string) => store.set((l) => rules.removeLine(l, id)),
  clear: () => store.set(() => []),
};
