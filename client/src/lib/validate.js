const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PERSON_NAME_PATTERN = /^[A-Za-z ]+$/;

// Mirrors middleware/validate.js so the client fails fast on the same rules.
export const PAK_CONTACT_PATTERN = /^(03\d{2}-?\d{7}|\+923\d{9})$/;
export const PAK_CONTACT_HINT = 'Use 03XX-XXXXXXX or +923XXXXXXXXX';
export const CNIC_PATTERN = /^\d{5}-\d{7}-\d{1}$/;
export const CNIC_HINT = 'Use the 13-digit CNIC, e.g. 12345-1234567-1';
export const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;
export const USERNAME_HINT = '3 to 20 lowercase letters, numbers or underscores';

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

export const isValidUsername = (value) => USERNAME_PATTERN.test(String(value));

export const formatUsername = (value) =>
  String(value).toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 20);

export const isValidCnic = (value) => CNIC_PATTERN.test(String(value).trim());

export const formatCnic = (value) => {
  const digits = String(value).replace(/\D/g, '').slice(0, 13);
  if (digits.length <= 5) return digits;
  if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
};
