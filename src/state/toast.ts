import { useSyncExternalStore } from 'react';

/** Aviso curto de confirmação (ex.: item adicionado). Um por vez; some sozinho. */
let current: { id: number; text: string } | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let nextId = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function showToast(text: string): void {
  current = { id: ++nextId, text };
  clearTimeout(timer);
  timer = setTimeout(() => { current = null; emit(); }, 2200);
  emit();
}

export const useToast = () =>
  useSyncExternalStore(
    (l) => { listeners.add(l); return () => { listeners.delete(l); }; },
    () => current,
    () => null,
  );
