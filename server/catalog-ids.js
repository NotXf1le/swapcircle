export const CATEGORY_IDS = ['books', 'board-games', 'audio', 'photo', 'home', 'sports', 'music', 'clothing', 'other'];
export const CONDITION_IDS = ['new', 'like-new', 'excellent', 'good', 'fair'];
export const UNSPECIFIED_CONDITION = 'unspecified';

// Stored values from before the switch to English IDs. Old clients can still
// send them until they reload, so new commands are normalised too.
const legacyCategories = {
  'Книги и учебники': 'books',
  'Настольные игры': 'board-games',
  'Аудио и гаджеты': 'audio',
  'Фото и оптика': 'photo',
  'Дом и кофе': 'home',
  'Спорт и хобби': 'sports',
  'Музыкальные инструменты': 'music',
  'Одежда и аксессуары': 'clothing',
  'Прочее': 'other',
};
const legacyConditions = {
  'Новое': 'new',
  'Как новое': 'like-new',
  'Отличное': 'excellent',
  'Хорошее': 'good',
  'Удовлетворительное': 'fair',
  'Не указано': UNSPECIFIED_CONDITION,
};

export const categoryId = value => legacyCategories[value] || value;
export const conditionId = value => legacyConditions[value] || value;
