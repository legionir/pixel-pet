import { useSyncExternalStore } from 'react';

const query = '(prefers-reduced-motion: reduce)';
const read = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia(query).matches;
const subscribe = (notify: () => void) => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {};
  const media = window.matchMedia(query);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
};

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, read, () => false);
}
