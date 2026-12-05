# Regras do projeto para integrar designs do Figma

Referência: arquivo Figma `LKoxLTVDYoCQx3mMSmBIa9` ("Restaurante - Pedidos via WhatsApp"), seção "Telas para aprovação".
O design aprovado não deve ser redesenhado. Telas novas são desenhadas e aprovadas no Figma antes do código.

## 1. Tokens
`src/styles/tokens.css`, variáveis CSS que espelham as variáveis `cor/*` do Figma (sem ferramenta de transformação):

```css
--amarelo: #ffc412;  --laranja: #f26b0f;  --amarelo-claro: #fff4cc;
--texto: #2b2118;    --cinza: #7a6f66;    --borda: #f0e6d6;  --fundo: #fffdf7;
```
`--erro` existe só no código. Tipografia: Poppins 400/500/600/700, `line-height: normal`. Espaçamento lateral: `--pad-x` (20px). Não escreva cores em hexadecimal fora dos tokens.

## 2. Componentes
`src/components/` (um componente de função por arquivo, props tipadas, sem Storybook). Documentação em comentários JSDoc.
Antes de criar, reutilize: `Screen` (topo/conteúdo/rodapé), `TopBar`, `.btn`, `QuantityStepper`, `OptionRow`, `TextField`, `SmartImage`, `SummaryRow`, `ConfirmDialog`, `Icon`.
Figma `Botão/Primário` = classe `.btn` em `<button>` ou `<Link>`.

```tsx
<Screen variant="cart" header={<TopBar title="Seu carrinho" fallback="/cardapio" />}
  footer={<Link to="/finalizar" className="btn">Continuar</Link>}>…</Screen>
```

## 3. Stack
React 19, TypeScript, esbuild (`scripts/build.mjs`), CSS puro. Roteador próprio (`src/router/`). Sem bibliotecas de UI, animação ou estado; não use Tailwind.

## 4. Assets
`public/images/{chave}-{160|400|720}.webp`, exibidos com `<SmartImage image="burger" …>` (srcset, lazy, estado de carregamento). Caminhos passam por `assetUrl()`. Sem CDN próprio; só a fonte vem do Google Fonts. Nunca use URLs temporárias do Figma.

## 5. Ícones
SVG em traço, dentro de `src/components/Icon.tsx`, nomes curtos em inglês (`back`, `search`, `check`). São decorativos: o rótulo acessível fica no botão. Não use emoji como ícone.

## 6. Estilos
Classes globais no formato `bloco__elemento--variação`. `base.css`, `components.css`, `pages.css`, `motion.css`.
Mobile primeiro (390px); quebras em 700px e 900px; ajustes em ≤360px. Sem atributo `style` (a CSP bloqueia no HTML pré-renderizado).
Animações só com CSS e sempre cobertas por `prefers-reduced-motion`.

## 7. Estrutura
```
src/config  dados do restaurante      src/state   carrinho, formulário, avisos
src/data    cardápio                  src/router  rotas e metadados
src/domain  regras puras (testadas)   src/components, src/pages  interface
src/services WhatsApp e armazenamento src/utils   formatação e limpeza de texto
```
Valores em centavos. Regra de negócio vai em `domain/` com teste em `tests/domain.test.ts`.
Nova rota: `routes.ts` (caminho + metadados) e `App.tsx`.
