export const CATEGORIES = [
  { value: 'food', label: 'Food', emoji: '🍲' },
  { value: 'clothing', label: 'Clothing', emoji: '👗' },
  { value: 'embroidery', label: 'Embroidery', emoji: '🧵' },
  { value: 'clay', label: 'Clay', emoji: '🏺' },
  { value: 'freelance', label: 'Freelance', emoji: '💻' },
  { value: 'crafts', label: 'Crafts', emoji: '🎨' },
];

export const getCategory = (value) =>
  CATEGORIES.find((category) => category.value === value) ?? null;

export const categoryLabel = (value) => getCategory(value)?.label ?? 'Other';

export const categoryEmoji = (value) => getCategory(value)?.emoji ?? '🏷️';