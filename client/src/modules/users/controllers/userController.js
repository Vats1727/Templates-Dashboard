import { userService } from '../services/userService';

export const userController = {
  fetchUsers: async (setUsers, setLoading, showToast) => {
    setLoading(true);
    try {
      const json = await userService.getUsers();
      if (json.status === 'success') setUsers(json.data);
    } catch (err) {
      showToast("Failed to fetch users.");
    } finally {
      setLoading(false);
    }
  },

  deleteUser: async (id, fetchUsers, showToast) => {
    try {
      const data = await userService.deleteUser(id);
      if (data.status === 'success') {
        showToast("User removed.");
        fetchUsers();
      } else {
        showToast(data.message);
      }
    } catch {
      showToast("Could not remove user.");
    }
  }
};
