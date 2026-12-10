const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PERSON_NAME_PATTERN = /^[A-Za-z ]+$/;

// Mirrors middleware/validate.js so the client fails fast on the same rules.
export const PAK_CONTACT_PATTERN = /^(03\d{2}-?\d{7}|\+923\d{9})$/;
export const PAK_CONTACT_HINT = 'Use 03XX-XXXXXXX or +923XXXXXXXXX';

export const PASSWORD_HINT =
  'At least 8 characters with one uppercase letter, one lowercase letter and one number.';

export const PASSWORD_RULES = [
  { id: 'length', label: '8 characters minimum', test: (value) => String(value).length >= 8 },
  { id: 'uppercase', label: 'One uppercase letter', test: (value) => /[A-Z]/.test(String(value)) },
  { id: 'lowercase', label: 'One lowercase letter', test: (value) => /[a-z]/.test(String(value)) },
  { id: 'number', label: 'One number', test: (value) => /\d/.test(String(value)) },
];

export const isValidEmail = (value) => EMAIL_PATTERN.test(String(value).trim());

export const isValidPersonName = (value) => PERSON_NAME_PATTERN.test(String(value).trim());

export const isStrongPassword = (value) => {
  const password = String(value);
  return password.length >= 8 && password.length <= 72 && PASSWORD_RULES.every((rule) => rule.test(password));
};

export const passwordChecks = (value) =>
  PASSWORD_RULES.map((rule) => ({ ...rule, met: rule.test(value) }));

export const isValidPakContact = (value) => {
  const contact = String(value).trim().replace(/[\s()]/g, '');
  return PAK_CONTACT_PATTERN.test(contact);
};

export const normalizePakContact = (value) => String(value).trim().replace(/[\s()]/g, '');
