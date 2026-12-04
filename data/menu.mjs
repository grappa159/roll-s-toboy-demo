export const categories = [
  { id: 'rolls', name: 'Роллы', art: 'rings', color: 'red' },
  { id: 'sets', name: 'Сеты', art: 'rings', color: 'sand' },
  { id: 'wok', name: 'Вок', art: 'waves', color: 'ink' },
  { id: 'onigiri', name: 'Онигири', art: 'peaks', color: 'sand' },
  { id: 'poke', name: 'Поке', art: 'waves', color: 'red' },
  { id: 'salads', name: 'Салаты', art: 'peaks', color: 'ink' },
];

export const menu = [
  { id: 'mango-avocado', category: 'rolls', name: 'Ролл с манго и авокадо', ingredients: ['манго', 'авокадо'] },
  { id: 'wok-chicken', category: 'wok', name: 'Вок с курицей', ingredients: ['курица'] },
  { id: 'onigiri-crab', category: 'onigiri', name: 'Онигири с крабом', ingredients: ['краб'] },
  { id: 'onigiri-salmon', category: 'onigiri', name: 'Онигири с лососем', ingredients: ['лосось'] },
  { id: 'onigiri-shrimp', category: 'onigiri', name: 'Онигири с креветкой', ingredients: ['креветка'] },
  { id: 'wok-builder', category: 'wok', name: 'Собери свой вок', overview: true,
    description: 'Удон, соба, яичная или рисовая лапша, рамен либо рис. Начинку можно выбрать отдельно.',
    ingredients: ['курица', 'говядина', 'креветки', 'кальмар', 'морской коктейль'] },
  { id: 'sets-overview', category: 'sets', name: 'Сеты роллов', overview: true },
  { id: 'poke-overview', category: 'poke', name: 'Поке', overview: true },
  { id: 'salads-overview', category: 'salads', name: 'Салаты с морепродуктами', overview: true },
];
