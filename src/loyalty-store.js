import {useSyncExternalStore} from 'react';

const key = 'sipchaos.stamps';
const listeners = new Set();
function read() {
  try {
    const n = Number(localStorage.getItem(key));
    return Number.isInteger(n) && n >= 0 && n <= 5 ? n : 0;
  } catch { return 0; }
}
let count = read();
function publish(value) {
  count = value;
  listeners.forEach(fn => fn());
}
function sync(event) {
  if (!event.key || event.key === key) publish(read());
}
function subscribe(fn) {
  if (!listeners.size) window.addEventListener('storage', sync);
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
    if (!listeners.size) window.removeEventListener('storage', sync);
  };
}
const snapshot = () => count;
export const useStamps = () => useSyncExternalStore(subscribe, snapshot, snapshot);

export function stampOrder() {
  const next = count === 5 ? 0 : count + 1;
  try { localStorage.setItem(key, String(next)); } catch { /* Keep this visit's card in memory. */ }
  publish(next);
  return next;
}
