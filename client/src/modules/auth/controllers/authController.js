import { authService } from '../services/authService';

export const useAuthController = ({ showToast, setAuthView, setLoginPass, setNewPass, setOtp }) => {
  const handleLoginSubmit = async (email, password, setProcessing) => {
    setProcessing(true);
    try {
      const data = await authService.login(email, password);
      if (data.status === 'success') {
        localStorage.setItem('dash_auth', 'true');
        showToast("Access Granted.");
        setTimeout(() => {
          window.location.href = './index.html';
        }, 800);
      } else {
        showToast(data.message || "Invalid credentials.");
      }
    } catch (err) {
      showToast("Connection lost.");
    } finally {
      setProcessing(false);
    }
  };

  const handleRegisterSubmit = async (name, email, password, setProcessing) => {
    setProcessing(true);
    try {
      const data = await authService.register(name, email, password);
      if (data.status === 'success') {
        localStorage.setItem('dash_auth', 'true');
        showToast("Account created! Welcome.");
        setTimeout(() => {
          window.location.href = './index.html';
        }, 800);
      } else {
        showToast(data.message || "Registration failed.");
      }
    } catch (err) {
      showToast("Transmission error.");
    } finally {
      setProcessing(false);
    }
  };

  const handleForgotSubmit = async (email, setProcessing) => {
    setProcessing(true);
    try {
      const data = await authService.forgotPassword(email);
      if (data.status === 'success') {
        showToast("Verification code sent.");
        setAuthView('reset');
      } else {
        showToast(data.message);
      }
    } catch (err) {
      showToast("Failed to connect.");
    } finally {
      setProcessing(false);
    }
  };

  const handleDirectChangeSubmit = async (email, oldPassword, newPassword, setProcessing) => {
    setProcessing(true);
    try {
      const data = await authService.changePasswordDirect(email, oldPassword, newPassword);
      if (data.status === 'success') {
        showToast("Password updated successfully.");
        setAuthView('login');
        setLoginPass('');
        setNewPass('');
      } else {
        showToast(data.message || "Invalid email or old password.", "error");
      }
    } catch (err) {
      showToast("Network failure.", "error");
    } finally {
      setProcessing(false);
    }
  };

  const handleResetSubmit = async (email, otp, password, setProcessing) => {
    setProcessing(true);
    try {
      const data = await authService.resetPassword(email, otp, password);
      if (data.status === 'success') {
        showToast("Password updated. You can now login.");
        setAuthView('login');
        setLoginPass('');
        setNewPass('');
        setOtp('');
      } else {
        showToast(data.message);
      }
    } catch (err) {
      showToast("Network failure.");
    } finally {
      setProcessing(false);
    }
  };

  return {
    handleLoginSubmit,
    handleRegisterSubmit,
    handleForgotSubmit,
    handleDirectChangeSubmit,
    handleResetSubmit
  };
};
