const paths = {
  back: 'M20 12H5m6-6-6 6 6 6',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4.5 4.5',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  cutlery: 'M7 3v6a2 2 0 0 0 2 2v10M11 3v6a2 2 0 0 1-2 2M9 3v5M17 21v-8h-2.5V8c0-2.8 1-4.5 2.5-5v18Z',
};

/** Ícone em traço único. Sempre decorativo: o nome acessível fica no botão ou link que o contém. */
export function Icon({ name, size = 18 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg className={`icon icon--${name}`} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={name === 'cutlery' ? 1.8 : 2.6} strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={paths[name]} pathLength={1} />
    </svg>
  );
}
