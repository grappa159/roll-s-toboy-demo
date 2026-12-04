import { readFile, writeFile } from 'node:fs/promises';
import { categories, menu } from '../data/menu.mjs';
import { venue, whatsappLink } from '../data/venue.mjs';

const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);
const priceFormat = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', minimumFractionDigits: 0, maximumFractionDigits: 2,
});
const url = (text) => escape(whatsappLink(text));
const generalMessage = url('Здравствуйте! Подскажите, пожалуйста, актуальное меню и цены.');
const link = (href, label, className) =>
  `<a class="${className}" href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`;

const { modules } = venue;
const canOrder = modules.catalog && modules.cart && modules.whatsapp;
const contactMethod = modules.whatsapp ? 'по ссылке WhatsApp' : 'по телефону';
const cardList = menu.map((item) => {
  const category = categories.find(({ id }) => id === item.category);
  const description = item.description || (item.ingredients?.length
    ? item.overview ? item.ingredients.join(', ') : `В составе ${item.ingredients.join(', ')}.` : '');
  const price = modules.prices && Number.isFinite(item.price)
    ? priceFormat.format(item.price)
    : item.overview ? '' : modules.whatsapp ? 'Цена в WhatsApp' : 'Цену уточняйте у кафе';
  const inquiry = url(`Здравствуйте! Подскажите, пожалуйста, наличие и цены. Интересует: ${item.name.toLowerCase()}.`);
  const action = item.overview
    ? modules.whatsapp ? link(inquiry, 'Уточнить', 'button button-outline') : ''
    : canOrder
      ? `<button class="button button-outline add-button" type="button" data-add="${escape(item.id)}" aria-label="Добавить в корзину: ${escape(item.name)}" hidden><span aria-hidden="true">+</span> Добавить</button>`
      : '';
  return `<article class="menu-card" data-card="${escape(item.id)}">
      <div class="card-art card-art-${escape(category.color)}" aria-hidden="true">
        <svg viewBox="0 0 240 110"><use href="./assets/menu-art.svg#${escape(category.art)}"></use></svg>
      </div>
      <div class="card-content">
        <p class="card-category">${escape(category.name)}${item.weight ? ` · ${escape(item.weight)}` : ''}</p>
        <h3>${escape(item.name)}</h3>
        ${description ? `<p class="card-description">${escape(description)}</p>` : ''}
        ${item.description && item.ingredients?.length ? `<p class="card-description">${escape(item.ingredients.join(', '))}.</p>` : ''}
        ${action || price ? `<div class="card-actions">
          ${price ? `<span class="${modules.prices && Number.isFinite(item.price) ? 'price' : 'price-note'}">${escape(price)}</span>` : ''}
          ${action}
        </div>` : ''}
      </div>
    </article>`;
}).join('\n');

const filters = [
  { id: 'all', name: 'Всё меню' },
  ...categories.filter(({ id }) => menu.some(({ category }) => category === id)),
].map(({ id, name }) => `<button class="filter-chip" type="button" data-category="${escape(id)}" aria-pressed="${id === 'all'}">${escape(name)}</button>`).join('\n');

const characteristics = [...new Set(menu.flatMap((item) => item.characteristics ?? []))];
const characteristicFilter = characteristics.length
  ? `<label class="characteristic">Характеристика<select data-characteristic><option value="">Все</option>
      ${characteristics.map((name) => `<option value="${escape(name)}">${escape(name)}</option>`).join('')}
    </select></label>`
  : '';

const catalogSection = `<section class="catalog shell section-pad" id="menu" aria-labelledby="menu-title">
  <div class="section-intro">
    <h2 id="menu-title">Меню</h2>
    <p>Выберите блюда и уточните наличие и цены у кафе. В каталоге собраны позиции из открытых источников.</p>
  </div>
  <div class="catalog-toolbar" data-filters hidden>
    <div class="filter-chips" role="group" aria-label="Категории блюд">${filters}</div>
    <div class="catalog-inputs">
      ${characteristicFilter}
      <label class="search">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.25"/><path d="m15 15 4 4"/></svg>
        <span class="visually-hidden">Поиск по названию и составу</span>
        <input type="search" data-search placeholder="Название или состав" autocomplete="off">
      </label>
    </div>
  </div>
  <noscript><p class="catalog-note">Для поиска${canOrder ? ' и корзины' : ''} включите JavaScript. Связаться с кафе можно ${contactMethod}.</p></noscript>
  <p class="visually-hidden" data-results role="status"></p>
  <div class="menu-grid">${cardList}</div>
  <div class="no-results" data-no-results hidden><p>Блюда не найдены.</p><button class="button button-outline" data-reset type="button">Сбросить фильтры</button></div>
</section>`;

const values = {
  name: escape(venue.name),
  city: escape(venue.city),
  address: escape(venue.address),
  description: escape(venue.description),
  map: escape(venue.map),
  phone: escape(venue.phone),
  displayPhone: escape(venue.displayPhone),
  hours: venue.schedule.map(({ label, open, close }) => `${escape(label)} ${escape(open)}–${escape(close)}`).join(' · '),
  services: venue.fulfillment.map(({ name }) => escape(name.toLowerCase())).join(' и ').replace(/^./u, (first) => first.toUpperCase()),
  catalogNav: modules.catalog ? '<a href="#menu">Меню</a>' : '',
  heroMenu: modules.catalog ? '<a class="button button-primary" href="#menu">Смотреть меню</a>' : '',
  heroMessage: modules.whatsapp ? link(generalMessage, 'Написать в WhatsApp', 'button button-outline') : '',
  catalogSection: modules.catalog ? catalogSection : '',
  orderIntro: canOrder
    ? 'Соберите список блюд и откройте WhatsApp. Отправьте сообщение кафе, чтобы уточнить наличие, цены и детали заказа.'
    : `Уточните наличие, цены и детали заказа у кафе ${contactMethod}.`,
  orderMessage: modules.whatsapp ? link(generalMessage, 'Открыть WhatsApp', 'button button-light') : '',
  orderOptions: venue.fulfillment.map(({ id, name, description }) =>
    `<article class="order-option">
      <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><use href="./assets/mark.svg#${escape(id)}"></use></svg>
      <div><h3>${escape(name)}</h3><p>${escape(description)}</p></div>
    </article>`).join('\n'),
  contactMessage: modules.whatsapp
    ? `<div><dt>Сообщения</dt><dd>${link(generalMessage, 'WhatsApp', 'contact-link')}</dd></div>` : '',
  mobileMessage: modules.whatsapp ? link(generalMessage, 'WhatsApp', 'mobile-message') : '<a href="#contacts">Контакты</a>',
  fulfillmentInputs: venue.fulfillment.map(({ id, name }) =>
    `<label><input name="fulfillment" type="radio" value="${escape(id)}"> ${escape(name)}</label>`).join('\n'),
  cartMessage: modules.whatsapp
    ? `<a class="button button-primary" href="${generalMessage}" data-send target="_blank" rel="noopener noreferrer">Открыть WhatsApp</a>
       <p>Сообщение отправляется вручную в WhatsApp.</p>` : '',
};

const template = await readFile(new URL('../src/index.html.in', import.meta.url), 'utf8');
const output = template.replace(/{{(\w+)}}/g, (placeholder, key) => {
  if (!Object.hasOwn(values, key)) throw new Error(`Unknown placeholder: ${placeholder}`);
  return values[key];
});
await writeFile(new URL('../index.html', import.meta.url), output.replace(/[ \t]+$/gm, ''));
