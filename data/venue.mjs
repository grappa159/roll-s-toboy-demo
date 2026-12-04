export const venue = {
  name: 'Ролл с тобой',
  city: 'Ставрополь',
  address: 'Российский проспект, 13',
  description: 'Паназиатское кафе с открытой кухней в Ставрополе.',
  phone: '+79340229600',
  displayPhone: '+7 934 022-96-00',
  whatsapp: '79340229600',
  map: 'https://2gis.ru/stavropol/firm/70000001118734246',
  timeZone: 'Europe/Moscow',
  schedule: [
    { days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], label: 'Ежедневно', open: '11:00', close: '22:00' },
  ],
  fulfillment: [
    { id: 'delivery', name: 'Доставка', description: 'Район доставки, стоимость и время уточняйте у кафе в WhatsApp.' },
    { id: 'pickup', name: 'Самовывоз', description: 'Забрать заказ можно на Российском проспекте, 13. Время готовности уточняйте в WhatsApp.' },
  ],
  modules: { catalog: true, cart: true, prices: false, openingStatus: true, whatsapp: true },
};

export function whatsappLink(message) {
  return `https://wa.me/${venue.whatsapp}?text=${encodeURIComponent(message)}`;
}
