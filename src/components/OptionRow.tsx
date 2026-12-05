import { Icon } from './Icon';

interface Props {
  type: 'checkbox' | 'radio';
  name: string;
  value: string;
  label: string;
  extra?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** Linha selecionável (adicional ou forma de pagamento) sobre um input nativo, acessível por teclado. */
export function OptionRow({ type, name, value, label, extra, checked, onChange }: Props) {
  return (
    <label className={`option option--${type}`}>
      <input type={type} name={name} value={value} checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="option__mark"><Icon name="check" size={12} /></span>
      <span className="option__label">{label}</span>
      {extra && <span className="option__extra">{extra}</span>}
    </label>
  );
}
