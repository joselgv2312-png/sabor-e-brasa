import { findProduct } from '../data/menu';
import { MAX_QUANTITY } from '../domain/cart';
import { lineTotal, unitPrice } from '../domain/pricing';
import type { CartLine } from '../domain/types';
import { cartActions } from '../state/cart';
import { formatMoney } from '../utils/format';
import { QuantityStepper } from './QuantityStepper';
import { SmartImage } from './SmartImage';

interface Props { line: CartLine; leaving: boolean; onRemove: () => void }

/** Linha do carrinho: foto, adicionais, total da linha e quantidade. */
export function CartItem({ line, leaving, onRemove }: Props) {
  const product = findProduct(line.slug);
  if (!product) return null;
  const extras = product.extras.filter((e) => line.extraIds.includes(e.id)).map((e) => e.name);
  const detail = [
    extras.length ? `+ ${extras.join(', ')}` : '',
    line.quantity > 1 ? `${line.quantity} × ${formatMoney(unitPrice(product, line.extraIds))}` : '',
  ].filter(Boolean).join(' · ') || product.cartNote;

  return (
    <li className={`card item ${leaving ? 'is-leaving' : ''}`}>
      <SmartImage className="item__photo" image={product.image} alt="" sizes="72px" />
      <div className="item__info">
        <h2>{product.name}</h2>
        <p className="item__detail">{detail}</p>
        {line.note && <p className="item__detail">Obs.: {line.note}</p>}
        <p className="price">{formatMoney(lineTotal(line))}</p>
      </div>
      <QuantityStepper value={line.quantity} label={product.name} max={MAX_QUANTITY}
        onChange={(q) => cartActions.setQuantity(line.id, q)} onRemove={onRemove} />
    </li>
  );
}
