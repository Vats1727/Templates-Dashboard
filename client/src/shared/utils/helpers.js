import { API_URL, SUB_PATH, TEMPLATE_BASE_URL } from './constants';

export const getIconUrl = (iconPath) => {
  if (!iconPath) return null;
  if (iconPath.startsWith('http')) return iconPath;

  // Resolve dynamic server screenshots correctly relative to the current API_URL
  if (iconPath.startsWith('/server/public/')) {
    const suffix = iconPath.substring('/server/public'.length);
    return `${API_URL}${suffix}`;
  }

  const fullPath = (SUB_PATH && !iconPath.startsWith(SUB_PATH)) ? `${SUB_PATH}${iconPath}` : iconPath;
  return `${TEMPLATE_BASE_URL}${fullPath}`;
};

export const getDeployedUrl = (path) => {
  if (!path) return '#';
  return `${TEMPLATE_BASE_URL}${SUB_PATH}${path}`;
};
