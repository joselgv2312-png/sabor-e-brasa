import { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../config/assets';
import type { ImageKey } from '../domain/types';

interface Props { image: ImageKey; alt: string; sizes: string; className?: string; eager?: boolean }

/**
 * Foto responsiva (160/400/720 px) com estado de carregamento.
 * O HTML inicial mostra a imagem normalmente; o efeito de entrada só é usado
 * quando o navegador confirma que ela ainda não terminou de carregar.
 */
export function SmartImage({ image, alt, sizes, className = '', eager }: Props) {
  const ref = useRef<HTMLImageElement>(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => { if (ref.current && !ref.current.complete) setLoading(true); }, [image]);

  const url = (w: number) => assetUrl(`/images/${image}-${w}.webp`);
  const inline = url(400).startsWith('data:');
  return (
    <span className={`photo ${loading ? 'is-loading' : ''} ${className}`}>
      <img ref={ref} src={url(400)} alt={alt} width={400} height={400}
        srcSet={inline ? undefined : `${url(160)} 160w, ${url(400)} 400w, ${url(720)} 720w`}
        sizes={inline ? undefined : sizes}
        loading={eager ? 'eager' : 'lazy'} decoding="async"
        onLoad={() => setLoading(false)} onError={() => setLoading(false)} />
    </span>
  );
}
