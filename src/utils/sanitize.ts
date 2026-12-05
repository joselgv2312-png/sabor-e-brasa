/**
 * Limpa texto livre antes de guardar ou colocar na mensagem do pedido:
 * remove caracteres de controle e quebras de linha (que permitiriam forjar linhas como "Total:"),
 * junta espaços repetidos e limita o tamanho.
 * @param value texto digitado pelo cliente
 * @param max número máximo de caracteres
 */
export function cleanText(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F\u2028\u2029\u202a-\u202e\u2066-\u2069]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, max);
}
