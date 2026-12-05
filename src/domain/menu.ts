import type { Product } from './types';

const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/**
 * Filtra o cardápio pela busca, sem diferenciar acentos ou maiúsculas.
 * @param list produtos
 * @param query texto digitado na busca
 * @returns produtos cujo nome ou descrição contém todas as palavras
 */
export function searchProducts(list: Product[], query: string): Product[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return list.filter((p) => {
    const haystack = normalize(`${p.name} ${p.summary} ${p.description}`);
    return words.every((w) => haystack.includes(w));
  });
}

/**
 * Diz se o restaurante está aberto. Sem horário configurado, considera aberto.
 * Horários que atravessam a meia-noite (ex.: 18:00–02:00) são suportados.
 */
export function isOpen(hours: Partial<Record<number, [string, string]>> | null, now: Date): boolean {
  if (!hours) return true;
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const today = hours[now.getDay()];
  const yesterday = hours[(now.getDay() + 6) % 7];
  const spillover = !!yesterday && yesterday[1] < yesterday[0] && time < yesterday[1];
  if (!today) return spillover;
  const [from, to] = today;
  return spillover || (to > from ? time >= from && time < to : time >= from);
}
