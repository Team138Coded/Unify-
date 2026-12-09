export const formatPrice = (amount) => {
  const value = Number(amount);
  if (Number.isNaN(value)) return 'PKR —';
  return `PKR ${value.toLocaleString('en-PK', { maximumFractionDigits: 0 })}`;
};