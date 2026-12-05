"""Teste de ponta a ponta no Chromium. Uso: `npm run build && npm start`, depois `python3 tests/e2e.py [pasta-de-capturas]`."""
import pathlib, sys, urllib.parse
from playwright.sync_api import sync_playwright

BASE = 'http://localhost:4173'
SHOTS = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.shots'); SHOTS.mkdir(parents=True, exist_ok=True)
results, errors = [], []

def check(name, ok, detail=''):
    results.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + (f'  [{detail}]' if detail and not ok else ''))

def watch(page):
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'ERR_' not in m.text and '404' not in m.text else None)

def shot(page, name):
    page.wait_for_timeout(900); page.screenshot(path=str(SHOTS / f'{name}.png'))

def text(page, sel): return ' '.join(page.locator(sel).inner_text().split())

AUDIT = """() => ({
  overflow: Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('.screen__body')].map(e => e.scrollWidth - e.clientWidth + innerWidth)) > innerWidth,
  h1: document.querySelectorAll('h1').length,
  unnamed: [...document.querySelectorAll('button,a[href],input')].filter(e => !(e.getAttribute('aria-label') || e.textContent.trim() || e.labels?.length)).map(e => e.outerHTML.slice(0, 80)),
  noAlt: [...document.images].filter(i => !i.hasAttribute('alt')).length,
  broken: [...document.images].filter(i => i.complete && !i.naturalWidth).length })"""

def audit(page, label):
    page.wait_for_timeout(700); a = page.evaluate(AUDIT)
    check(f'{label}: sem rolagem lateral, 1 h1, controles nomeados, imagens ok',
          not a['overflow'] and a['h1'] == 1 and not a['unnamed'] and not a['noAlt'] and not a['broken'], a)

with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(viewport={'width': 390, 'height': 844})
    ctx.route('https://wa.me/**', lambda r: r.fulfill(body='whatsapp simulado'))
    page = ctx.new_page(); watch(page)

    page.goto(BASE + '/'); shot(page, '1-boas-vindas'); audit(page, 'boas-vindas')
    page.get_by_role('link', name='Ver cardápio').click(); page.wait_for_url(BASE + '/cardapio')
    check('navegação para o cardápio e título', page.title() == 'Cardápio | Sabor & Brasa', page.title())
    check('carrinho vazio não mostra rodapé', page.locator('.screen__footer').count() == 0)

    page.get_by_role('searchbox').fill('pizza')
    check('busca filtra', page.locator('.product').count() == 1)
    page.get_by_role('searchbox').fill('sushi')
    check('busca sem resultado', page.get_by_text('Nada encontrado').is_visible())
    page.get_by_role('button', name='Limpar busca').click()
    check('limpar busca', page.locator('.product').count() == 4)
    page.get_by_role('button', name='Bebidas').click(); page.wait_for_timeout(500)
    check('categoria selecionada fica destacada', page.get_by_role('button', name='Bebidas').get_attribute('aria-pressed') == 'true')

    page.get_by_role('link', name='X-Brasa', exact=True).click(); page.wait_for_url('**/produto/x-brasa')
    shot(page, '3-detalhe'); audit(page, 'detalhe')
    page.get_by_text('Bacon').click()
    check('adicional atualiza o preço', 'R$ 28,90' in text(page, '.screen__footer .btn'))
    page.get_by_role('button', name='Aumentar quantidade').click()
    check('quantidade atualiza o preço', 'R$ 57,80' in text(page, '.screen__footer .btn'))
    page.get_by_role('button', name='Diminuir quantidade').click()
    page.get_by_role('button', name='Adicionar').click(); page.wait_for_url(BASE + '/cardapio')
    check('aviso de item adicionado', page.get_by_role('status').filter(has_text='X-Brasa no carrinho').is_visible())
    page.get_by_role('button', name='Adicionar Batata Frita ao carrinho').click()
    for _ in range(2): page.get_by_role('button', name='Adicionar Refrigerante Lata ao carrinho').click()
    page.wait_for_timeout(2500)
    check('barra do carrinho igual ao Figma', text(page, '.btn--cart') == 'Ver carrinho • 4 itens • R$ 55,80', text(page, '.btn--cart'))
    page.evaluate("document.querySelector('.screen__body').scrollTop = 0")
    shot(page, '2-cardapio'); audit(page, 'cardápio')

    page.locator('.btn--cart').click(); page.wait_for_url('**/carrinho')
    shot(page, '4-carrinho'); audit(page, 'carrinho')
    check('total com entrega', 'R$ 60,80' in text(page, '.row--total'))
    page.get_by_role('button', name='Remover Batata Frita').click()
    check('pede confirmação antes de remover', page.locator('dialog[open]').is_visible())
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('Esc cancela a remoção', page.locator('.item').count() == 3 and page.locator('dialog[open]').count() == 0)
    page.get_by_role('button', name='Remover Batata Frita').click()
    page.get_by_role('button', name='Remover', exact=True).click(); page.wait_for_timeout(500)
    check('remove após confirmar', page.locator('.item').count() == 2)
    page.get_by_role('link', name='+ Adicionar mais itens').click()
    page.get_by_role('button', name='Adicionar Batata Frita ao carrinho').click()
    page.reload(); page.wait_for_timeout(500)
    check('carrinho permanece após recarregar', '4 itens' in text(page, '.btn--cart'))

    page.goto(BASE + '/finalizar'); page.wait_for_selector('#pedido'); page.wait_for_timeout(300)
    shot(page, '5-finalizar'); audit(page, 'finalizar')
    send = page.get_by_role('button', name='Enviar pedido no WhatsApp'); send.click()
    check('valida campos obrigatórios', page.locator('.field__error').count() == 4)
    check('foco no primeiro erro', page.evaluate('document.activeElement.id') == 'name')
    page.get_by_label('Seu nome').fill('Maria Silva')
    page.get_by_label('Telefone').fill('82900000000')
    check('máscara de telefone', page.get_by_label('Telefone').input_value() == '(82) 90000-0000')
    page.get_by_label('Rua e número').fill('Rua Exemplo, 123')
    page.get_by_label('Bairro').fill('Centro')
    page.get_by_label('Ponto de referência').fill('Perto da praça')
    page.get_by_text('Retirar no local').click()
    check('retirada esconde endereço e tira a taxa', page.get_by_label('Bairro').count() == 0 and 'R$ 55,80' in text(page, '.row--total'))
    page.get_by_text('Entrega', exact=True).click()
    page.get_by_text('Dinheiro (informar troco)').click()
    page.get_by_label('Troco para quanto').fill('10'); send.click()
    check('recusa troco menor que o total', 'igual ou maior' in page.locator('.field__error').inner_text())
    page.get_by_text('Pix', exact=True).click(); send.click(); page.wait_for_url('**/enviar')
    page.wait_for_selector('.preview'); shot(page, '6-enviar'); audit(page, 'enviar')
    href = page.get_by_role('link', name='Abrir WhatsApp').get_attribute('href')
    url = urllib.parse.urlparse(href); msg = urllib.parse.parse_qs(url.query)['text'][0]
    check('link do WhatsApp com o número certo', url.netloc + url.path == 'wa.me/5582982039903', href[:60])
    check('mensagem completa', all(s in msg for s in ['1x X-Brasa (+ Bacon) — R$ 28,90', '2x Refrigerante Lata — R$ 12,00', 'Total: R$ 60,80', 'Rua Exemplo, 123 - Centro', 'Pagamento: Pix']), msg)
    with ctx.expect_page() as popup: page.get_by_role('link', name='Abrir WhatsApp').click()
    popup.value.close()
    page.get_by_role('button', name='Voltar ao cardápio').click()
    check('pergunta antes de esvaziar o carrinho', page.locator('dialog[open]').is_visible())
    page.get_by_role('button', name='Sim, esvaziar carrinho').click(); page.wait_for_url(BASE + '/cardapio')
    check('carrinho esvaziado', page.locator('.btn--cart').count() == 0)

    page.goto(BASE + '/enviar'); page.wait_for_url('**/carrinho')
    check('acesso direto sem pedido redireciona', page.get_by_text('Seu carrinho está vazio').is_visible())
    r = page.goto(BASE + '/nao-existe'); page.wait_for_timeout(400)
    check('página 404', r.status == 404 and page.get_by_text('Página não encontrada').is_visible())
    page.goto(BASE + '/produto/combo-da-casa'); check('combo tem página própria', 'R$ 39,90' in text(page, '.screen__footer .btn'))

    for w, h in [(320, 568), (360, 640), (768, 1024), (1366, 768), (1920, 1080)]:
        page.set_viewport_size({'width': w, 'height': h})
        page.goto(BASE + '/cardapio'); page.evaluate("""localStorage.setItem('saborbrasa.cart.v1', JSON.stringify([{slug:'x-brasa',extraIds:['bacon'],quantity:1},{slug:'refrigerante-lata',quantity:2}]))""")
        for route in ['/', '/cardapio', '/produto/x-brasa', '/carrinho', '/finalizar', '/enviar']:
            page.goto(BASE + route); audit(page, f'{w}x{h} {route}')
            if w in (320, 768, 1366): shot(page, f'r{w}{route.replace("/", "-") or "-"}')
        page.evaluate('localStorage.clear()')

    reduced = browser.new_context(reduced_motion='reduce').new_page(); watch(reduced)
    reduced.goto(BASE + '/cardapio')
    check('respeita redução de movimento', reduced.evaluate("parseFloat(getComputedStyle(document.querySelector('.page')).animationDuration)") < 0.001)

    nojs = browser.new_context(java_script_enabled=False).new_page(); nojs.goto(BASE + '/cardapio')
    check('cardápio legível no HTML sem JavaScript (SEO)', nojs.locator('.product').count() == 4)

    single = browser.new_context(viewport={'width': 390, 'height': 844}).new_page(); watch(single)
    single.goto((pathlib.Path('preview/sabor-e-brasa-previa.html').resolve()).as_uri())
    single.get_by_role('link', name='Ver cardápio').click(); single.get_by_role('button', name='Adicionar X-Brasa ao carrinho').click()
    single.locator('.btn--cart').click(); single.wait_for_timeout(600)
    check('prévia em arquivo único funciona', single.url.endswith('#/carrinho') and single.locator('.item').count() == 1)
    browser.close()

check('sem erros no console', not errors, errors[:5])
print(f'\n{sum(results)}/{len(results)} verificações passaram'); sys.exit(0 if all(results) else 1)
