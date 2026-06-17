// Client-side schema representation for a Project/Template.
export const createTemplateModel = (data = {}) => {
  return {
    id: data.id || '',
    displayName: data.displayName || '',
    price: data.price || 19.99,
    adminEmail: data.adminEmail || '',
    adminPassword: data.adminPassword || '',
    category: data.category || '',
    path: data.path || '',
    adminPath: data.adminPath || '',
    icon: data.icon || '',
    previewImage: data.previewImage || ''
  };
};
