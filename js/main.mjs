import { venue } from '../data/venue.mjs';
import { setupCart } from './cart.mjs';
import { setupCatalog } from './catalog.mjs';
import { createOpeningStatus } from './opening.mjs';

if (venue.modules.catalog) setupCatalog();
if (venue.modules.catalog && venue.modules.cart && venue.modules.whatsapp) setupCart();

if (venue.modules.openingStatus) {
  const status = createOpeningStatus(venue.schedule, venue.timeZone);
  const marker = document.querySelector('[data-opening]');
  function updateStatus() {
    const { open, text } = status();
    marker.textContent = text;
    marker.parentElement.dataset.open = String(open);
  }
  updateStatus();
  setInterval(updateStatus, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updateStatus(); });
}

const navigation = document.querySelector('.mobile-nav');
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) navigation.open = false;
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navigation.open) {
    navigation.open = false;
    if (!document.querySelector('#cart').open) navigation.querySelector('summary').focus();
  }
});
document.addEventListener('click', (event) => {
  if (navigation.open && !navigation.contains(event.target)) navigation.open = false;
});

const art = document.querySelector('.hero-art');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    art.classList.toggle('is-visible', entry.isIntersecting);
  }, { threshold: 0.15 }).observe(art);
}
