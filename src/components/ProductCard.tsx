import type { Product } from '../domain/types';
import { Link } from '../router/router';
import { cartActions } from '../state/cart';
import { showToast } from '../state/toast';
import { formatMoney } from '../utils/format';
import { Icon } from './Icon';
import { SmartImage } from './SmartImage';

/** Cartão do cardápio. O cartão abre o detalhe; o "+" adiciona direto, sem adicionais. */
export function ProductCard({ product }: { product: Product }) {
  const add = () => {
    cartActions.add({ slug: product.slug });
    showToast(`${product.name} no carrinho`);
  };
  return (
    <li className={`card product ${product.available ? '' : 'product--off'}`}>
      <SmartImage className="product__photo" image={product.image} alt="" sizes="66px" />
      <div className="product__info">
        <h3><Link to={`/produto/${product.slug}`} className="product__link">{product.name}</Link></h3>
        <p className="product__summary">{product.summary}</p>
        <p className="price">{product.available ? formatMoney(product.price) : 'Indisponível'}</p>
      </div>
      <button type="button" className="product__add" onClick={add} disabled={!product.available}
        aria-label={`Adicionar ${product.name} ao carrinho`}>
        <Icon name="plus" size={16} />
      </button>
    </li>
  );
}
