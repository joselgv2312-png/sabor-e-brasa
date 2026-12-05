import { useEffect, useRef } from 'react';

interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Confirmação antes de ações destrutivas. Usa `<dialog>` nativo, que já prende o foco,
 * fecha com Esc e devolve o foco ao elemento de origem.
 */
export function ConfirmDialog({ open, title, message, confirmLabel, cancelLabel, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} className="dialog" aria-labelledby="dialogo-titulo"
      onCancel={(e) => { e.preventDefault(); onCancel(); }}>
      <h2 id="dialogo-titulo">{title}</h2>
      <p>{message}</p>
      <button type="button" className="btn" onClick={onConfirm}>{confirmLabel}</button>
      <button type="button" className="link-button" onClick={onCancel}>{cancelLabel}</button>
    </dialog>
  );
}
