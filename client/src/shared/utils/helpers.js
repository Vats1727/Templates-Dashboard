import { API_URL, SUB_PATH, TEMPLATE_BASE_URL } from './constants';

export const getIconUrl = (iconPath) => {
  if (!iconPath) return null;
  if (iconPath.startsWith('http')) return encodeURI(iconPath);

  // Resolve dynamic server screenshots correctly relative to the current API_URL
  if (iconPath.startsWith('/server/public/')) {
    const suffix = iconPath.substring('/server/public'.length);
    return encodeURI(`${API_URL}${suffix}`);
  }

  const fullPath = (SUB_PATH && !iconPath.startsWith(SUB_PATH)) ? `${SUB_PATH}${iconPath}` : iconPath;
  return encodeURI(`${TEMPLATE_BASE_URL}${fullPath}`);
};

export const getDeployedUrl = (path) => {
  if (!path) return '#';
  return encodeURI(`${TEMPLATE_BASE_URL}${SUB_PATH}${path}`);
};

export const getCategoryCount = (catName, projects = [], dbCategories = []) => {
  if (!projects || !Array.isArray(projects)) return 0;
  if (catName === 'All') return projects.length;

  const isGeneral = catName.toLowerCase() === 'general';
  const matchedCat = (dbCategories || []).find(c => c.name && c.name.toLowerCase() === catName.toLowerCase());

  return projects.filter(p => {
    if (!p.category || p.category.trim() === '') {
      return isGeneral;
    }
    const catIds = p.category.split(',').map(c => c.trim());
    if (matchedCat && catIds.includes(String(matchedCat.id))) {
      return true;
    }
    if (isGeneral && catIds.some(id => id.toLowerCase() === 'general' || id === '1')) {
      return true;
    }
    return false;
  }).length;
};

