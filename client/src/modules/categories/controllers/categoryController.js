import { categoryService } from '../services/categoryService';

export const categoryController = {
  fetchCategories: async (setCategories, setLoading, showToast) => {
    setLoading(true);
    try {
      const json = await categoryService.getCategories();
      if (json.status === 'success') {
        setCategories(json.data);
      } else {
        showToast("Failed to fetch categories.", "error");
      }
    } catch {
      showToast("Network error fetching categories.", "error");
    } finally {
      setLoading(false);
    }
  }
};
