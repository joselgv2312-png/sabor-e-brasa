import { useState } from 'react';
import { Icon } from '../components/Icon';
import { OptionRow } from '../components/OptionRow';
import { QuantityStepper } from '../components/QuantityStepper';
import { Screen } from '../components/Screen';
import { SmartImage } from '../components/SmartImage';
import { findProduct } from '../data/menu';
import { MAX_NOTE, MAX_QUANTITY } from '../domain/cart';
import { unitPrice } from '../domain/pricing';
import { goBack } from '../router/router';
import { cartActions } from '../state/cart';
import { showToast } from '../state/toast';
import { formatMoney } from '../utils/format';

/** Tela 3 (Figma 1:86): adicionais, observação e quantidade. */
export function ProductPage({ slug }: { slug: string }) {
  const product = findProduct(slug)!;
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [quantity, setQuantity] = useState(1);
  const total = unitPrice(product, extraIds) * quantity;

  const add = () => {
    cartActions.add({ slug, extraIds, note, quantity });
    showToast(`${product.name} no carrinho`);
    goBack('/cardapio');
  };

  const footer = (
    <>
      <div className="row row--quantity">
        <span>Quantidade</span>
        <QuantityStepper value={quantity} label={product.name} max={MAX_QUANTITY} onChange={setQuantity} />
      </div>
      <button type="button" className="btn" onClick={add} disabled={!product.available}>
        {product.available ? <>Adicionar <i aria-hidden="true">•</i> {formatMoney(total)}</> : 'Indisponível no momento'}
      </button>
    </>
  );

  return (
    <Screen variant="product" footer={footer}>
      <div className="product-hero">
        <SmartImage image={product.image} alt={product.name} eager sizes="(min-width: 900px) 480px, 100vw" />
        <button type="button" className="back-floating" aria-label="Voltar" onClick={() => goBack('/cardapio')}>
          <Icon name="back" size={20} />
        </button>
      </div>
      <div className="product-details">
        <h1>{product.name}</h1>
        <p className="product-details__text">{product.description}</p>
        <p className="price price--large">{formatMoney(product.price)}</p>
        {product.extras.length > 0 && (
          <fieldset className="options">
            <legend>Adicionais</legend>
            {product.extras.map((extra) => (
              <OptionRow key={extra.id} type="checkbox" name="adicional" value={extra.id} label={extra.name}
                extra={`+ ${formatMoney(extra.price)}`} checked={extraIds.includes(extra.id)}
                onChange={(on) => setExtraIds((ids) => (on ? [...ids, extra.id] : ids.filter((id) => id !== extra.id)))} />
            ))}
          </fieldset>
        )}
        <div className="field">
          <label htmlFor="observacao">Observação</label>
          <input id="observacao" value={note} maxLength={MAX_NOTE} placeholder="Ex.: sem cebola"
            onChange={(e) => setNote(e.target.value)} />
        </div>
      </div>
    </Screen>
  );
}
