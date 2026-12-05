import { useEffect, useState, type FormEvent } from 'react';
import { OptionRow } from '../components/OptionRow';
import { Screen } from '../components/Screen';
import { SummaryRow } from '../components/SummaryRow';
import { TextField } from '../components/TextField';
import { TopBar } from '../components/TopBar';
import { fieldLimits, validateCheckout } from '../domain/checkout';
import { orderTotal } from '../domain/pricing';
import type { FulfilmentMode, PaymentMethod } from '../domain/types';
import { navigate } from '../router/router';
import { useCart } from '../state/cart';
import { updateCheckout, useCheckout } from '../state/checkout';
import { maskPhone } from '../utils/format';

const modes: [FulfilmentMode, string][] = [['entrega', 'Entrega'], ['retirada', 'Retirar no local']];
const payments: [PaymentMethod, string][] = [
  ['pix', 'Pix'], ['cartao', 'Cartão na entrega'], ['dinheiro', 'Dinheiro (informar troco)'],
];

/** Tela 5 (Figma 1:171): entrega ou retirada, dados do cliente e pagamento. */
export function CheckoutPage() {
  const { ready: cartReady, lines } = useCart();
  const { ready, data } = useCheckout();
  const [submitted, setSubmitted] = useState(false);
  const total = orderTotal(lines, data.mode);
  const errors = submitted ? validateCheckout(data, total) : {};

  useEffect(() => { if (cartReady && !lines.length) navigate('/carrinho', true); }, [cartReady, lines.length]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateCheckout(data, total);
    setSubmitted(true);
    const first = Object.keys(found)[0];
    if (first) document.getElementById(first)?.focus();
    else navigate('/enviar');
  };

  const text = (key: 'name' | 'street' | 'neighborhood' | 'reference') => ({
    name: key,
    value: data[key],
    maxLength: fieldLimits[key],
    error: errors[key],
    onChange: (e: { target: { value: string } }) => updateCheckout({ [key]: e.target.value }),
  });

  const footer = (
    <>
      <SummaryRow label="Total" cents={total} variant="total" />
      <button type="submit" form="pedido" className="btn" disabled={!ready || !lines.length}>
        Enviar pedido no WhatsApp
      </button>
    </>
  );

  return (
    <Screen variant="checkout" header={<TopBar title="Finalizar pedido" fallback="/carrinho" />} footer={footer}>
      <form id="pedido" noValidate onSubmit={submit}>
        <fieldset className={`segmented segmented--${data.mode}`}>
          <legend className="sr-only">Como receber o pedido</legend>
          {modes.map(([value, label]) => (
            <label key={value}>
              <input type="radio" name="mode" value={value} checked={data.mode === value}
                onChange={() => updateCheckout({ mode: value })} />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>

        <TextField label="Seu nome" autoComplete="name" placeholder="Maria Silva" {...text('name')} />
        <TextField label="Telefone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national"
          placeholder="(82) 90000-0000" maxLength={fieldLimits.phone} value={data.phone} error={errors.phone}
          onChange={(e) => updateCheckout({ phone: maskPhone(e.target.value) })} />
        {data.mode === 'entrega' && (
          <div className="address">
            <TextField label="Rua e número" autoComplete="address-line1" placeholder="Rua Exemplo, 123" {...text('street')} />
            <TextField label="Bairro" autoComplete="address-level3" placeholder="Centro" {...text('neighborhood')} />
            <TextField label="Ponto de referência" placeholder="Perto da praça" {...text('reference')} />
          </div>
        )}

        <fieldset className="options">
          <legend>Pagamento</legend>
          {payments.map(([value, label]) => (
            <OptionRow key={value} type="radio" name="payment" value={value} label={label}
              checked={data.payment === value} onChange={() => updateCheckout({ payment: value })} />
          ))}
        </fieldset>
        {data.payment === 'dinheiro' && (
          <TextField label="Troco para quanto? (deixe vazio se não precisar)" name="changeFor" inputMode="decimal"
            placeholder="100,00" maxLength={fieldLimits.changeFor} value={data.changeFor} error={errors.changeFor}
            onChange={(e) => updateCheckout({ changeFor: e.target.value })} />
        )}
      </form>
    </Screen>
  );
}
