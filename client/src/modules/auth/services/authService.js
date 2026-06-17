import { apiService } from '../../../shared/services/api';

export const authService = {
  login: (email, password) => apiService.login(email, password),
  register: (name, email, password) => apiService.register(name, email, password),
  forgotPassword: (email) => apiService.forgotPassword(email),
  changePasswordDirect: (email, oldPassword, newPassword) => apiService.changePasswordDirect(email, oldPassword, newPassword),
  resetPassword: (email, otp, password) => apiService.resetPassword(email, otp, password)
};
