import type { InputHTMLAttributes } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  error?: string;
}

/** Campo com rótulo visível e mensagem de erro ligada ao input para leitores de tela. */
export function TextField({ label, name, error, ...input }: Props) {
  const errorId = `${name}-erro`;
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} aria-invalid={!!error} aria-describedby={error ? errorId : undefined} {...input} />
      {error && <p id={errorId} className="field__error">{error}</p>}
    </div>
  );
}
