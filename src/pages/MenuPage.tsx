import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { ProductCard } from '../components/ProductCard';
import { Screen } from '../components/Screen';
import { SmartImage } from '../components/SmartImage';
import { restaurant } from '../config/restaurant';
import { categories, products } from '../data/menu';
import { isOpen, searchProducts } from '../domain/menu';
import { subtotal } from '../domain/pricing';
import type { CategoryId } from '../domain/types';
import { Link } from '../router/router';
import { useCart } from '../state/cart';
import { formatMoney } from '../utils/format';

/**
 * Tela 2 (Figma 1:25): busca, categorias, promoção e produtos.
 * As categorias levam até a seção correspondente e acompanham a rolagem.
 */
export function MenuPage() {
  const { lines, count } = useCart();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<CategoryId>(categories[0].id);
  const [open, setOpen] = useState(true);
  const body = useRef<HTMLDivElement>(null);
  /* Impede que a rolagem automática troque a categoria que o cliente acabou de tocar. */
  const locked = useRef(false);

  useEffect(() => setOpen(isOpen(restaurant.openingHours, new Date())), []);

  const found = searchProducts(products, query);
  const promo = found.find((p) => p.category === null);
  const groups = categories
    .map((c) => ({ ...c, items: found.filter((p) => p.category === c.id) }))
    .filter((g) => g.items.length);

  /* O alvo é o primeiro cartão da categoria: ele tem caixa própria em qualquer layout. */
  const firstCard = (id: CategoryId) => body.current?.querySelector<HTMLElement>(`#cat-${id} li`) ?? null;

  const select = (id: CategoryId) => {
    locked.current = true;
    setActive(id);
    const target = firstCard(id);
    if (!target) return;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    /* A primeira categoria volta ao topo, para a promoção continuar visível. */
    if (id === groups[0]?.id) body.current?.scrollTo({ top: 0, behavior });
    else target.scrollIntoView({ block: 'start', behavior });
    target.classList.remove('is-highlighted');
    void target.offsetWidth; // reinicia a animação de destaque
    target.classList.add('is-highlighted');
  };

  const onScroll = () => {
    const el = body.current;
    if (locked.current || !el) return;
    const limit = el.getBoundingClientRect().top + 90;
    const atEnd = el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
    const passed = groups.filter((g) => (firstCard(g.id)?.getBoundingClientRect().top ?? Infinity) <= limit);
    const current = atEnd ? groups.at(-1) : passed.at(-1) ?? groups[0];
    if (current) setActive(current.id);
  };

  const header = (
    <header className="menu-header">
      <div className="screen__inner">
        <h1>{restaurant.name}</h1>
        <p className={`status ${open ? '' : 'status--closed'}`}>
          <span className="status__dot" aria-hidden="true" />
          {open ? 'Aberto agora' : 'Fechado agora'}<span aria-hidden="true">•</span>Entrega em {restaurant.deliveryEstimate}
        </p>
        <div className="search" role="search">
          <Icon name="search" size={15} />
          <input type="search" value={query} maxLength={60} placeholder="Buscar no cardápio"
            aria-label="Buscar no cardápio" onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>
    </header>
  );

  const footer = count > 0 && (
    <Link to="/carrinho" className="btn btn--cart">
      <span key={count} className="bump">
        Ver carrinho <i aria-hidden="true">•</i> {count} {count === 1 ? 'item' : 'itens'} <i aria-hidden="true">•</i> {formatMoney(subtotal(lines))}
      </span>
    </Link>
  );

  return (
    <Screen variant="menu" header={header} footer={footer || undefined} bodyRef={body}
      onBodyScroll={onScroll} onBodyInteract={() => { locked.current = false; }}>
      <nav className="chips" aria-label="Categorias">
        {categories.map((c) => (
          <button key={c.id} type="button" className="chip" aria-pressed={active === c.id}
            disabled={!groups.some((g) => g.id === c.id)} onClick={() => select(c.id)}>
            {c.label}
          </button>
        ))}
      </nav>

      {promo && (
        <Link to={`/produto/${promo.slug}`} className="promo">
          <span className="promo__text">
            <strong>{promo.name}</strong>
            <span>{promo.summary}<br />por {formatMoney(promo.price)}</span>
          </span>
          <SmartImage className="promo__photo" image={promo.image} alt="" sizes="84px" eager />
        </Link>
      )}

      <div className="menu-list">
        {groups.map((g) => (
          <section key={g.id} id={`cat-${g.id}`} aria-labelledby={`titulo-${g.id}`}>
            <h2 id={`titulo-${g.id}`} className="sr-only">{g.label}</h2>
            <ul>{g.items.map((p) => <ProductCard key={p.slug} product={p} />)}</ul>
          </section>
        ))}
      </div>

      {!found.length && (
        <div className="empty" role="status">
          <p>Nada encontrado para “{query.trim()}”.</p>
          <button type="button" className="link-button" onClick={() => setQuery('')}>Limpar busca</button>
        </div>
      )}
    </Screen>
  );
}
