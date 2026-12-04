import { menu } from '../data/menu.mjs';
import { venue } from '../data/venue.mjs';

export const MAX_QUANTITY = 99;
export const products = new Map(menu.filter((item) => !item.overview).map((item) => [item.id, item]));
const storageKey = 'roll-s-toboy-demo.cart.v1';
export const priceFormat = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', minimumFractionDigits: 0, maximumFractionDigits: 2,
});

export function readCart(storage) {
  try {
    const entries = JSON.parse(storage().getItem(storageKey));
    if (!Array.isArray(entries)) return new Map();
    return new Map(entries.filter((entry) => Array.isArray(entry) && products.has(entry[0])
      && Number.isInteger(entry[1]) && entry[1] > 0 && entry[1] <= MAX_QUANTITY));
  } catch {
    return new Map();
  }
}

export function saveCart(storage, cart) {
  try {
    storage().setItem(storageKey, JSON.stringify([...cart]));
  } catch {
    // The current selection can still be used when storage is disabled.
  }
}

const hasPrice = ({ price }) => Number.isFinite(price) && price >= 0;
const amount = (price, quantity) => Math.round(price * 100) * quantity;

export function cartTotal(cart, prices = venue.modules.prices) {
  if (!prices || !cart.size) return null;
  let cents = 0;
  for (const [id, quantity] of cart) {
    const product = products.get(id);
    if (!hasPrice(product)) return null;
    cents += amount(product.price, quantity);
  }
  return cents / 100;
}

export function orderMessage(cart, fulfillment, prices = venue.modules.prices) {
  const lines = [...cart].map(([id, quantity]) => {
    const product = products.get(id);
    const price = prices && hasPrice(product) ? ` — ${priceFormat.format(amount(product.price, quantity) / 100)}` : '';
    return `• ${product.name} × ${quantity}${price}`;
  });
  const total = cartTotal(cart, prices);
  const method = venue.fulfillment.find(({ id }) => id === fulfillment);
  return [
    'Здравствуйте! Хочу уточнить заказ в «Ролл с тобой».', '', ...lines, '',
    ...(method ? [`Как получить: ${method.name.toLowerCase()}.`] : []),
    ...(total === null ? [] : [`Стоимость блюд: ${priceFormat.format(total)}.`]),
    total === null ? 'Подскажите, пожалуйста, наличие и актуальные цены.' : 'Подскажите, пожалуйста, наличие блюд.',
  ].join('\n');
}
