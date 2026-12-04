import { menu } from '../data/menu.mjs';

function normalized(value) {
  return value.toLocaleLowerCase('ru').replaceAll('ё', 'е');
}

export function setupCatalog() {
  const toolbar = document.querySelector('[data-filters]');
  if (!toolbar) return;

  const search = toolbar.querySelector('[data-search]');
  const characteristic = toolbar.querySelector('[data-characteristic]');
  const buttons = [...toolbar.querySelectorAll('[data-category]')];
  const cards = new Map([...document.querySelectorAll('[data-card]')].map((element) => [element.dataset.card, element]));
  const indexed = menu.map((item) => ({
    ...item, text: normalized([item.name, item.description, ...(item.ingredients ?? [])].join(' ')),
  }));
  const noResults = document.querySelector('[data-no-results]');
  const results = document.querySelector('[data-results]');
  let category = 'all';

  function filter() {
    const terms = normalized(search.value).trim().split(/\s+/).filter(Boolean);
    const trait = characteristic?.value;
    let visible = 0;
    for (const item of indexed) {
      const match = (category === 'all' || item.category === category)
        && (!trait || item.characteristics?.includes(trait))
        && terms.every((term) => item.text.includes(term));
      cards.get(item.id).hidden = !match;
      if (match) visible++;
    }
    noResults.hidden = visible > 0;
    results.textContent = visible ? `Результатов: ${visible}` : 'Блюда не найдены.';
  }

  function setCategory(value) {
    category = value;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.category === category));
    filter();
  }

  for (const button of buttons) button.addEventListener('click', () => setCategory(button.dataset.category));
  search.addEventListener('input', filter);
  characteristic?.addEventListener('change', filter);
  noResults.querySelector('[data-reset]').addEventListener('click', () => {
    search.value = '';
    if (characteristic) characteristic.value = '';
    search.focus();
    setCategory('all');
  });
  toolbar.hidden = false;
}
