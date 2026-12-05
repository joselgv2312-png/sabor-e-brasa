/**
 * Resolve o caminho de um arquivo público.
 * A prévia em arquivo único injeta `__INLINE_ASSETS__` com as imagens em data URL;
 * no site normal o próprio caminho é devolvido.
 * @param path caminho absoluto dentro de /public, ex.: "/images/burger-400.webp"
 * @returns URL utilizável em `src`/`srcSet`
 */
export function assetUrl(path: string): string {
  const inline = (globalThis as { __INLINE_ASSETS__?: Record<string, string> }).__INLINE_ASSETS__;
  return inline?.[path] ?? path;
}
