import { parseCheckout } from '../domain/checkout';
import type { CheckoutData } from '../domain/types';
import { createStore } from './store';

/* Dados pessoais ficam só em sessionStorage: são apagados quando a aba é fechada (minimização, LGPD). */
const store = createStore('session', 'saborbrasa.checkout.v1', parseCheckout);

export function useCheckout() {
  const { ready, value } = store.useStore();
  return { ready, data: value };
}

export const updateCheckout = (patch: Partial<CheckoutData>) => store.set((d) => ({ ...d, ...patch }));
