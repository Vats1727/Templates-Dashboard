// Client-side representation of Auth model schema.
export const createAuthModel = (email = '', password = '') => {
  return {
    email,
    password
  };
};
