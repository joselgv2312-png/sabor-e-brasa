import { useSyncExternalStore } from 'react';
import { readJson, writeJson } from '../services/storage';

/**
 * Cria um estado global persistido, compatível com HTML pré-renderizado:
 * no servidor e na hidratação o valor é o inicial com `ready: false`; depois vem o salvo.
 * @param area `local` (permanece) ou `session` (some ao fechar a aba)
 * @param key chave de armazenamento
 * @param parse converte o JSON salvo em um valor válido
 * @returns hook de leitura e função de atualização
 */
export function createStore<T>(area: 'local' | 'session', key: string, parse: (raw: unknown) => T) {
  const server = { ready: false, value: parse(null) };
  let snapshot: typeof server | null = null;
  const listeners = new Set<() => void>();

  const get = () => (snapshot ??= { ready: true, value: parse(readJson(area, key)) });

  const set = (update: (current: T) => T) => {
    snapshot = { ready: true, value: update(get().value) };
    writeJson(area, key, snapshot.value);
    listeners.forEach((notify) => notify());
  };

  const subscribe = (notify: () => void) => {
    listeners.add(notify);
    return () => { listeners.delete(notify); };
  };

  const useStore = () => useSyncExternalStore(subscribe, get, () => server);

  return { useStore, set };
}
