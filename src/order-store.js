// The last cup you built. Kept on this device, so the wall, the footer receipt and
// Build your cup all remember you when you come back.
import {useSyncExternalStore} from 'react';
const KEY = 'sipchaos.lastOrder';
// A stale or partial demo order must never prevent the page from mounting.
function read() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY));
    if (!o || ![o.who, o.drink, o.summary].every(v => typeof v === 'string' && v.trim())
      || o.who.length > 18 || !['A', 'S'].includes(o.cup) || !Number.isFinite(o.total)) return null;
    return o;
  } catch { return null; }
}
let last = read();
export const savedOnArrival = last;
const subs = new Set();
export const setLastOrder = o => {
  last = o; subs.forEach(f => f());
  try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* private mode: remember for this visit only */ }
};
export const useLastOrder = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, () => last, () => last);
