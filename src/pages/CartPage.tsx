import { useState } from 'react';
import { CartItem } from '../components/CartItem';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Screen } from '../components/Screen';
import { SummaryRow } from '../components/SummaryRow';
import { TopBar } from '../components/TopBar';
import { findProduct } from '../data/menu';
import { deliveryFee, orderTotal, subtotal } from '../domain/pricing';
import { Link } from '../router/router';
import { cartActions, useCart } from '../state/cart';
import { useCheckout } from '../state/checkout';
import { showToast } from '../state/toast';

const LEAVE_MS = 220;

/** Tela 4 (Figma 1:120). Remover um item sempre pede confirmação. */
export function CartPage() {
  const { ready, lines } = useCart();
  const { data } = useCheckout();
  const [asking, setAsking] = useState<string | null>(null);
  const [leaving, setLeaving] = useState<string | null>(null);
  const askingName = findProduct(lines.find((l) => l.id === asking)?.slug ?? '')?.name ?? 'este item';

  const confirmRemove = () => {
    const id = asking!;
    setAsking(null);
    setLeaving(id);
    setTimeout(() => { cartActions.remove(id); showToast('Item removido'); }, LEAVE_MS);
  };

  const footer = !ready ? undefined : lines.length === 0 ? (
    <Link to="/cardapio" className="btn">Ver cardápio</Link>
  ) : (
    <>
      <SummaryRow label="Subtotal" cents={subtotal(lines)} />
      {data.mode === 'entrega'
        ? <SummaryRow label="Taxa de entrega" cents={deliveryFee(data.mode)} />
        : <div className="row"><span>Retirada no local</span><span>sem taxa</span></div>}
      <SummaryRow label="Total" cents={orderTotal(lines, data.mode)} variant="total" />
      <Link to="/finalizar" className="btn">Continuar</Link>
    </>
  );

  return (
    <Screen variant="cart" header={<TopBar title="Seu carrinho" fallback="/cardapio" />} footer={footer}>
      {!ready && <div className="skeletons" aria-label="Carregando carrinho" role="status"><span /><span /><span /></div>}
      {ready && lines.length === 0 && <p className="empty">Seu carrinho está vazio.</p>}
      {ready && lines.length > 0 && (
        <>
          <ul className="item-list">
            {lines.map((line) => (
              <CartItem key={line.id} line={line} leaving={leaving === line.id} onRemove={() => setAsking(line.id)} />
            ))}
          </ul>
          <Link to="/cardapio" className="link-button link-button--start">+ Adicionar mais itens</Link>
        </>
      )}
      <ConfirmDialog open={asking !== null} title="Remover item?" message={`${askingName} sairá do seu pedido.`}
        confirmLabel="Remover" cancelLabel="Manter no carrinho"
        onConfirm={confirmRemove} onCancel={() => setAsking(null)} />
    </Screen>
  );
}
