/* Minimal client-side cart, persisted in localStorage.
   No backend exists yet; this is the single owner of cart state so a
   future checkout can swap the storage layer without touching the UI. */

const KEY = 'drift-cart-v1';

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(raw?.items) ? raw.items : [];
  } catch {
    return [];
  }
}

function save(items) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ items }));
  } catch {
    /* storage unavailable (private mode): cart lives for the session */
  }
}

let items = load();
const listeners = new Set();

function emit() {
  listeners.forEach((fn) => fn(snapshot()));
}

export function snapshot() {
  const count = items.reduce((n, it) => n + it.qty, 0);
  const total = items.reduce((n, it) => n + it.qty * it.price, 0);
  return { items: [...items], count, total };
}

export function addItem({ sku, name, colorway, size, price }) {
  const found = items.find((it) => it.sku === sku);
  if (found) found.qty += 1;
  else items.push({ sku, name, colorway, size, price, qty: 1 });
  save(items);
  emit();
  return snapshot();
}

export function onChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
