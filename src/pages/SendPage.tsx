import { useEffect, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Icon } from '../components/Icon';
import { Screen } from '../components/Screen';
import { restaurant } from '../config/restaurant';
import { validateCheckout } from '../domain/checkout';
import { orderTotal } from '../domain/pricing';
import { navigate } from '../router/router';
import { cartActions, useCart } from '../state/cart';
import { useCheckout } from '../state/checkout';
import { buildOrderMessage, whatsappLink } from '../services/whatsapp';

/** Tela 6 (Figma 1:218): prévia da mensagem e abertura do WhatsApp. */
export function SendPage() {
  const { ready: cartReady, lines } = useCart();
  const { ready: dataReady, data } = useCheckout();
  const [opened, setOpened] = useState(false);
  const [asking, setAsking] = useState(false);
  const ready = cartReady && dataReady;
  const valid = ready && lines.length > 0 && !Object.keys(validateCheckout(data, orderTotal(lines, data.mode))).length;

  /* Acesso direto pela URL, sem pedido completo, volta para o passo que falta. */
  useEffect(() => {
    if (ready && !valid) navigate(lines.length ? '/finalizar' : '/carrinho', true);
  }, [ready, valid, lines.length]);

  const message = valid ? buildOrderMessage(lines, data) : '';

  const finish = (clear: boolean) => {
    setAsking(false);
    if (clear) cartActions.clear();
    navigate('/cardapio');
  };

  return (
    <Screen variant="send">
      <div className="send__badge"><Icon name="check" size={44} /></div>
      <h1>Quase lá!</h1>
      <p className="send__help">Toque em "Enviar" na conversa do WhatsApp para o restaurante receber seu pedido.</p>
      {!valid && <div className="skeletons" role="status" aria-label="Preparando pedido"><span /></div>}
      {valid && (
        <>
          <section className="preview" aria-label="Prévia da mensagem">
            <p>Para: {restaurant.whatsappDisplay}</p>
            <p>{message}</p>
          </section>
          <div className="send__actions">
            <a className="btn" href={whatsappLink(message)} target="_blank" rel="noopener noreferrer"
              onClick={() => setOpened(true)}>
              Abrir WhatsApp
            </a>
            <button type="button" className="link-button" onClick={() => (opened ? setAsking(true) : finish(false))}>
              Voltar ao cardápio
            </button>
          </div>
        </>
      )}
      <ConfirmDialog open={asking} title="Você enviou o pedido?"
        message="Se já tocou em Enviar no WhatsApp, podemos esvaziar o carrinho."
        confirmLabel="Sim, esvaziar carrinho" cancelLabel="Ainda não, manter itens"
        onConfirm={() => finish(true)} onCancel={() => finish(false)} />
    </Screen>
  );
}
