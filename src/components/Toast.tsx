import { useToast } from '../state/toast';
import { Icon } from './Icon';

/** Região de avisos; permanece na página para que leitores de tela anunciem as mensagens. */
export function Toast() {
  const toast = useToast();
  return (
    <div className="toast-region" role="status">
      {toast && <p key={toast.id} className="toast"><Icon name="check" size={14} />{toast.text}</p>}
    </div>
  );
}
