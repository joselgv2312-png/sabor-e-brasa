import { formatMoney } from '../utils/format';

/** Linha "rótulo ........ valor" dos rodapés; o valor anima quando muda. */
export function SummaryRow({ label, cents, variant }: { label: string; cents: number; variant?: 'total' }) {
  return (
    <div className={`row ${variant ? `row--${variant}` : ''}`}>
      <span>{label}</span>
      <span key={cents} className="value">{formatMoney(cents)}</span>
    </div>
  );
}
