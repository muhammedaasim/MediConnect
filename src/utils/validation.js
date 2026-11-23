// Each validator returns an error message string, or '' when the value is valid.

export const validateEmail = (v) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v || '').trim()) ? '' : 'Enter a valid email address';

export const validatePassword = (v) => {
  if (!v || v.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return 'Use letters and at least one number';
  return '';
};

// Sri Lankan mobile: 07XXXXXXXX, 947XXXXXXXX or +947XXXXXXXX
export const validatePhone = (v) =>
  /^(?:\+94|94|0)?7\d{8}$/.test((v || '').replace(/\s|-/g, '')) ? '' : 'Enter a valid Sri Lankan mobile number';

export const validateName = (v) =>
  (v || '').trim().length >= 3 ? '' : 'Name must be at least 3 characters';

export const validateRequired = (label) => (v) =>
  (v || '').trim() ? '' : `${label} is required`;

// Runs a map of { field: validatorFn } over values, returns { field: message } for failures
export const validateAll = (values, rules) => {
  const errors = {};
  Object.keys(rules).forEach((key) => {
    const msg = rules[key](values[key]);
    if (msg) errors[key] = msg;
  });
  return errors;
};
