import { templateService } from '../services/templateService';

export const templateController = {
  fetchProjects: async (setProjects, setLoading, showToast) => {
    setLoading(true);
    try {
      const json = await templateService.getProjects();
      if (json.status === 'success') setProjects(json.data);
    } catch (err) {
      showToast("Network interruption.");
    } finally {
      setLoading(false);
    }
  },
  
  handleProjectUpdate: async (id, updates, fetchProjects, showToast) => {
    try {
      const data = await templateService.updateProject(id, updates);
      if (data.status === 'success') {
        showToast("Meta updated.");
        fetchProjects();
      } else {
        showToast("Sync failure.");
      }
    } catch {
      showToast("Network block.");
    }
  }
};
