export const BASKET_KEY = "khirka_basket";
export const BASKET_EVENT = "khirka-basket";

export type BasketItem = {
  id: string;
  title: string;
  price: number;
  qty: number;
};

export function readBasket(): BasketItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BASKET_KEY);
    const parsed = raw ? (JSON.parse(raw) as BasketItem[]) : [];
    return Array.isArray(parsed) ? parsed.filter((item) => item && item.id && item.qty > 0) : [];
  } catch {
    return [];
  }
}

export function writeBasket(items: BasketItem[]) {
  window.localStorage.setItem(BASKET_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(BASKET_EVENT));
}

export function addToBasket(item: Omit<BasketItem, "qty">, qty: number) {
  const items = readBasket();
  const existing = items.find((line) => line.id === item.id);
  if (existing) existing.qty += qty;
  else items.push({ ...item, qty });
  writeBasket(items);
}

export function basketCount(items: BasketItem[]) {
  return items.reduce((sum, item) => sum + item.qty, 0);
}
