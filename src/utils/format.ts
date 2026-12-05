/**
 * Formata centavos como moeda brasileira.
 * Implementação própria (sem Intl) para o HTML pré-renderizado e o navegador gerarem o mesmo texto.
 * @param cents valor inteiro em centavos
 * @returns ex.: "R$ 1.234,50"
 */
export function formatMoney(cents: number): string {
  const [int, dec] = (cents / 100).toFixed(2).split('.');
  return `R$ ${int.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${dec}`;
}

/**
 * Converte o que o cliente digitou ("100", "R$ 100,50", "1.000") em centavos.
 * @returns centavos, ou `null` se não for um valor reconhecível
 */
export function parseMoney(text: string): number | null {
  const clean = text.replace(/R\$|\s/g, '');
  if (!/^(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean.replace(/\./g, '').replace(',', '.')) * 100);
}

/** Aplica a máscara (DD) 90000-0000 enquanto o cliente digita. */
export function maskPhone(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d;
  const split = d.length > 10 ? 7 : 6;
  if (d.length <= split) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, split)}-${d.slice(split)}`;
}
