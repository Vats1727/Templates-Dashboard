export const validateEmail = (email) => {
  if (!email) return '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Please enter a valid email address.';
  }
  return '';
};

export const validatePassword = (password) => {
  if (!password) return '';
  if (password.length < 6) {
    return 'Password should be at least 6 characters.';
  }
  return '';
};

export const validateName = (name) => {
  if (!name) return '';
  if (name.length < 3) {
    return 'Full name is required (Min 3 chars).';
  }
  return '';
};
