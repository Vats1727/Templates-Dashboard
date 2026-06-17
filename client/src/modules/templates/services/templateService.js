import { apiService } from '../../../shared/services/api';

export const templateService = {
  getProjects: () => apiService.getProjects(),
  updateProject: (id, updates) => apiService.updateProject(id, updates),
  deleteProject: (id) => apiService.deleteProject(id),
  uploadProject: (formData) => apiService.uploadProject(formData)
};
