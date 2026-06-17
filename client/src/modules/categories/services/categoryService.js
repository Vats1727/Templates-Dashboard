import { apiService } from '../../../shared/services/api';

export const categoryService = {
  getCategories: () => apiService.getCategories()
};
