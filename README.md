# Sabor & Brasa — pedidos pelo WhatsApp

Site estático (React + TypeScript). O cliente monta o pedido e o WhatsApp abre com a mensagem pronta para **(82) 98203-9903**.

## Comandos (Node 20 ou superior)

```bash
npm install
npm run build      # gera dist/ (o site) e preview/ (prévia em um único arquivo)
npm start          # http://localhost:4173
npm test           # regras de negócio
npm run typecheck
python3 tests/e2e.py   # navegador; exige Playwright e `npm start` em outro terminal
```

Defina `SITE_URL=https://seu-dominio.com.br` no build para gerar canonical, imagem de compartilhamento e sitemap.

## Onde editar

| O quê | Arquivo |
|---|---|
| Nome, WhatsApp, taxa de entrega, prazo, horários | `src/config/restaurant.ts` |
| Produtos, preços, adicionais, disponibilidade | `src/data/menu.ts` |
| Fotos (160, 400 e 720 px em WebP) | `public/images/` |
| Cores | `src/styles/tokens.css` |

O nome também aparece em `scripts/build.mjs` (título da prévia).

## Publicação

Envie a pasta `dist/` para uma hospedagem estática, na **raiz** do domínio. Configure `404.html` como página de erro.
Recomendado nos cabeçalhos do servidor: `X-Content-Type-Options: nosniff` e `Content-Security-Policy: frame-ancestors 'none'`.

## Limitações (não há backend)

- O pedido só chega se o cliente tocar em **Enviar** no WhatsApp.
- Preços e total vão como texto, que o cliente pode editar antes de enviar. **Confira os valores** antes de preparar.
- Sem painel administrativo, histórico, status do pedido, pagamento online ou controle de estoque.
- Taxa de entrega única; não há cálculo por bairro.
- Dados do cliente ficam só no navegador dele (aba atual) e vão para o restaurante pelo WhatsApp.
