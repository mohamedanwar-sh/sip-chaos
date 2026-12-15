// One tiny shared bag for the whole site: header, shop and menu all read the same counts.
import {useSyncExternalStore} from 'react';

export const PRODUCTS = {
  'bag-brew': {name: 'The Daily Grind · 250g', price: 420},
  'bag-brew-500': {name: 'The Daily Grind · 500g', price: 790},
  'bag-brew-1kg': {name: 'The Daily Grind · 1kg', price: 1450},
  brew: {name: 'The Daily Grind', price: 95},
  house: {name: 'House Latte', price: 90},
  espresso: {name: 'Espresso', price: 60},
  'double-shot': {name: 'Double shot', price: 75},
  takeaway: {name: 'Americano', price: 70},
  cappuccino: {name: 'Cappuccino', price: 85},
  'flat-white': {name: 'Flat white', price: 90},
  'iced-latte': {name: 'Iced latte', price: 95},
  'cold-brew': {name: 'Cold brew', price: 100},
  mocha: {name: 'Mocha', price: 100},
  'french-press': {name: 'French press', price: 120},
};

let counts = {};
const listeners = new Set();
const emit = () => listeners.forEach(l => l());

// Custom cups from "Build your cup": each recipe is its own line.
const CUSTOM = {};
export function cartAddCustom({key, name, price, detail}) {
  CUSTOM[key] = {name, price, grind: detail};
  counts = {...counts, [key]: (counts[key] || 0) + 1};
  emit();
}

// Keep each grind on its own line while sharing the size's catalogue price.
export function cartLine(key) {
  if (CUSTOM[key]) return CUSTOM[key];
  const [id, grind] = key.split('|');
  const product = PRODUCTS[id];
  return {name: product.name, price: product.price, grind};
}

export function cartAdd(productId, grind) {
  const id = grind ? productId + '|' + grind : productId;
  counts = {...counts, [id]: (counts[id] || 0) + 1};
  emit();
}
export function cartRemove(id) {
  if (!counts[id]) return;
  const next = {...counts};
  if (--next[id] <= 0) {
    delete next[id];
    delete CUSTOM[id];
  }
  counts = next;
  emit();
}
const subscribe = l => { listeners.add(l); return () => listeners.delete(l); };
export const useCart = () => useSyncExternalStore(subscribe, () => counts, () => counts);
export const cartCount = c => Object.values(c).reduce((s, n) => s + n, 0);
export const cartTotal = c => Object.entries(c).reduce((s, [id, n]) => s + cartLine(id).price * n, 0);
export const egp = n => `${n} EGP`;
