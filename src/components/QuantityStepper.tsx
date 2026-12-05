import { Icon } from './Icon';

interface Props {
  value: number;
  label: string;
  onChange: (next: number) => void;
  /** Quando informado, "−" em 1 pede a remoção; sem ele, o botão fica desativado. */
  onRemove?: () => void;
  max: number;
}

/** Controle − quantidade +. */
export function QuantityStepper({ value, label, onChange, onRemove, max }: Props) {
  return (
    <div className="stepper" role="group" aria-label={`Quantidade de ${label}`}>
      <button type="button" aria-label={value === 1 && onRemove ? `Remover ${label}` : 'Diminuir quantidade'}
        disabled={value === 1 && !onRemove}
        onClick={() => (value === 1 ? onRemove?.() : onChange(value - 1))}>
        <Icon name="minus" size={14} />
      </button>
      <span key={value} className="stepper__value" aria-live="polite">{value}</span>
      <button type="button" aria-label="Aumentar quantidade" disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Icon name="plus" size={14} />
      </button>
    </div>
  );
}
