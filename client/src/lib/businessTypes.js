export const BUSINESS_TYPES = [
  { value: 'individual_home', label: 'Home-Based Individual' },
  { value: 'cottage_workshop', label: 'Cottage Workshop' },
  { value: 'registered_business', label: 'Registered Business' },
];

export const businessTypeLabel = (value) =>
  BUSINESS_TYPES.find((type) => type.value === value)?.label ?? 'Home-Based Individual';
