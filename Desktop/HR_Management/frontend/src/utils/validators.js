export const validateUsername = (value) => {
  if (!value.trim()) return 'Username is required.';
  if (/\d/.test(value)) return 'Username cannot contain numbers.';
  if (value.trim().length < 2) return 'Username must be at least 2 characters.';
  return null;
};

export const validatePassword = (value) => {
  if (!value) return 'Password is required.';
  if (value.length < 6) return 'Password must be at least 6 characters.';
  return null;
};