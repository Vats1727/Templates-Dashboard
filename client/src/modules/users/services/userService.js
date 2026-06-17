import { apiService } from '../../../shared/services/api';

export const userService = {
  getUsers: () => apiService.getUsers(),
  deleteUser: (id) => apiService.deleteUser(id)
};
