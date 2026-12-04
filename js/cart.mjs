import { venue, whatsappLink } from '../data/venue.mjs';
import { cartTotal, MAX_QUANTITY, orderMessage, priceFormat, products, readCart, saveCart } from './cart-model.mjs';

function makeButton(label, text, action, id) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button button-outline quantity-button';
  button.textContent = text;
  button.setAttribute('aria-label', label);
  button.dataset.action = action;
  button.dataset.product = id;
  return button;
}

export function setupCart() {
  const dialog = document.querySelector('#cart');
  const list = dialog.querySelector('[data-cart-lines]');
  const empty = dialog.querySelector('[data-cart-empty]');
  const fulfillment = dialog.querySelector('[data-fulfillment]');
  const footer = dialog.querySelector('[data-cart-footer]');
  const price = footer.querySelector('[data-cart-price]');
  const send = footer.querySelector('[data-send]');
  const announcement = document.querySelector('[data-announcement]');
  const openers = [...document.querySelectorAll('[data-cart-open]')];
  const addButtons = [...document.querySelectorAll('[data-add]')];
  const storage = () => window.localStorage;
  const cart = readCart(storage);
  let opener;

  function updateMessage() {
    const method = fulfillment.querySelector('input:checked')?.value;
    send.href = whatsappLink(orderMessage(cart, method));
  }

  function render() {
    const items = [...cart];
    list.replaceChildren(...items.map(([id, quantity]) => {
      const { name } = products.get(id);
      const line = document.createElement('li');
      line.className = 'cart-line';
      const title = document.createElement('h3');
      title.textContent = name;
      const controls = document.createElement('div');
      controls.className = 'cart-line-controls';
      const count = document.createElement('span');
      count.textContent = quantity;
      count.setAttribute('aria-label', `Количество: ${quantity}`);
      const increment = makeButton(`Добавить ещё: ${name}`, '+', 'increase', id);
      increment.disabled = quantity >= MAX_QUANTITY;
      controls.append(
        makeButton(`Уменьшить количество: ${name}`, '−', 'decrease', id), count, increment,
        makeButton(`Удалить: ${name}`, 'Удалить', 'remove', id),
      );
      line.append(title, controls);
      return line;
    }));

    const count = items.reduce((sum, [, quantity]) => sum + quantity, 0);
    for (const button of openers) {
      button.querySelector('[data-count]').textContent = count;
    }
    for (const button of addButtons) button.disabled = (cart.get(button.dataset.add) ?? 0) >= MAX_QUANTITY;

    empty.hidden = count > 0;
    footer.hidden = count === 0;
    fulfillment.hidden = count === 0 || !venue.fulfillment.length;
    if (count === 0) for (const field of fulfillment.querySelectorAll('input')) field.checked = false;
    const total = cartTotal(cart);
    price.textContent = total === null ? 'Наличие и цены уточнит кафе.' : `Стоимость блюд: ${priceFormat.format(total)}`;
    updateMessage();
  }

  function change(id, quantity) {
    if (quantity > MAX_QUANTITY || !products.has(id)) return;
    if (quantity > 0) cart.set(id, quantity);
    else cart.delete(id);
    saveCart(storage, cart);
    render();
    announcement.textContent = quantity
      ? `${products.get(id).name}, в корзине: ${quantity}`
      : `${products.get(id).name}: удалено из корзины`;
  }

  for (const button of addButtons) {
    button.addEventListener('click', () => {
      const id = button.dataset.add;
      change(id, (cart.get(id) ?? 0) + 1);
      button.getAnimations().forEach((animation) => animation.cancel());
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        button.animate([{ transform: 'scale(0.94)' }, { transform: 'scale(1)' }], { duration: 200 });
      }
    });
    button.hidden = false;
  }

  for (const button of openers) {
    button.addEventListener('click', () => {
      opener = button;
      dialog.showModal();
    });
    button.hidden = false;
  }

  list.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const { action, product } = button.dataset;
    const quantity = cart.get(product);
    const next = action === 'remove' ? 0 : quantity + (action === 'increase' ? 1 : -1);
    if (next === 0) {
      const sibling = button.closest('li').nextElementSibling ?? button.closest('li').previousElementSibling;
      const neighbor = sibling?.querySelector('button').dataset.product;
      change(product, next);
      const target = neighbor ? list.querySelector(`button[data-product="${CSS.escape(neighbor)}"]`)
        : empty.querySelector('button');
      target?.focus();
    } else {
      change(product, next);
      const buttons = [...list.querySelectorAll(`button[data-product="${CSS.escape(product)}"]`)];
      const target = buttons.find((control) => control.dataset.action === action && !control.disabled) ?? buttons[0];
      target?.focus();
    }
  });

  fulfillment.addEventListener('change', updateMessage);
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'menu') {
      dialog.returnValue = '';
      document.querySelector('[data-search]').focus({ preventScroll: true });
      document.querySelector('#menu').scrollIntoView();
    } else {
      opener?.focus();
    }
  });
  render();
}
