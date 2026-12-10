export const CATEGORIES = [
  { value: 'food', label: 'Food' },
  { value: 'clothing', label: 'Clothing' },
  { value: 'embroidery', label: 'Embroidery' },
  { value: 'clay', label: 'Clay' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'crafts', label: 'Crafts' },
];

export const getCategory = (value) =>
  CATEGORIES.find((category) => category.value === value) ?? null;

export const categoryLabel = (value) => getCategory(value)?.label ?? 'Other';
