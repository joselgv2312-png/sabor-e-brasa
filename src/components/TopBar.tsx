import { goBack } from '../router/router';
import { Icon } from './Icon';

/** Barra amarela com voltar e título (carrinho e finalização). */
export function TopBar({ title, fallback }: { title: string; fallback: string }) {
  return (
    <header className="topbar">
      <div className="screen__inner topbar__inner">
        <button type="button" className="topbar__back" aria-label="Voltar" onClick={() => goBack(fallback)}>
          <Icon name="back" size={22} />
        </button>
        <h1 className="topbar__title">{title}</h1>
      </div>
    </header>
  );
}
