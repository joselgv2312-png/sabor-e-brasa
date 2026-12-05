import type { ReactNode, Ref, UIEventHandler } from 'react';

interface ScreenProps {
  variant: string;
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  bodyRef?: Ref<HTMLDivElement>;
  onBodyScroll?: UIEventHandler<HTMLDivElement>;
  onBodyInteract?: () => void;
}

/**
 * Esqueleto comum a todas as telas, como no Figma: topo fixo, conteúdo rolável e rodapé fixo.
 * Em telas largas o CSS reorganiza o conteúdo sem mudar a hierarquia.
 */
export function Screen({ variant, header, footer, children, bodyRef, onBodyScroll, onBodyInteract }: ScreenProps) {
  return (
    <div className={`screen screen--${variant}`}>
      {header}
      <main className="screen__main" id="conteudo" tabIndex={-1}>
        <div className="screen__body" ref={bodyRef} onScroll={onBodyScroll}
          onWheel={onBodyInteract} onTouchStart={onBodyInteract}>
          <div className="screen__inner">{children}</div>
        </div>
      </main>
      {footer && <footer className="screen__footer"><div className="screen__inner">{footer}</div></footer>}
    </div>
  );
}
