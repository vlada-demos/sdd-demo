import { useState } from 'react';

const STORAGE_KEY = 'shop.cart';
export const MAX_QTY = 99;

export interface CartItem {
  productId: string;
  title: string;
  priceCents: number;
  qty: number;
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(readCart);

  function save(next: CartItem[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setItems(next);
  }

  function add(item: Omit<CartItem, 'qty'>) {
    const current = readCart();
    const existing = current.find(({ productId }) => productId === item.productId);
    const others = current.filter(({ productId }) => productId !== item.productId);
    save([...others, { ...item, qty: clampQty((existing?.qty ?? 0) + 1) }]);
  }

  function setQty(productId: string, qty: number) {
    save(
      readCart().map((item) =>
        item.productId === productId ? { ...item, qty: clampQty(qty) } : item,
      ),
    );
  }

  function remove(productId: string) {
    save(readCart().filter((item) => item.productId !== productId));
  }

  function clear() {
    save([]);
  }

  const totalCents = items.reduce((total, item) => total + item.priceCents * item.qty, 0);

  return { items, totalCents, add, setQty, remove, clear };
}

function clampQty(qty: number): number {
  return Math.min(MAX_QTY, Math.max(1, Math.trunc(qty) || 1));
}

function readCart(): CartItem[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(stored) ? (stored as CartItem[]) : [];
  } catch {
    return [];
  }
}
