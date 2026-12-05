/** Acesso ao armazenamento do navegador que nunca lança erro (modo privado, cota, bloqueio). */
type Area = 'local' | 'session';
const area = (name: Area) => (name === 'local' ? window.localStorage : window.sessionStorage);

/** Lê e converte um JSON salvo. @returns o valor ou `null`. */
export function readJson(name: Area, key: string): unknown {
  try {
    return JSON.parse(area(name).getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

/** Salva um valor como JSON; se o navegador recusar, o app segue funcionando só em memória. */
export function writeJson(name: Area, key: string, value: unknown): void {
  try {
    area(name).setItem(key, JSON.stringify(value));
  } catch {
    /* armazenamento indisponível */
  }
}
