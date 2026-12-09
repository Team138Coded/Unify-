const splitList = (value) => {
  if (value === undefined || value === null || value === '') return [];
  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

// Supports a single category (?category=food) and multi-select (?category=food,crafts).
const applyCategoryFilter = (filter, value) => {
  const categories = splitList(value);
  if (!categories.length) return filter;
  filter.category = categories.length > 1 ? { $in: categories } : categories[0];
  return filter;
};

module.exports = { splitList, applyCategoryFilter };