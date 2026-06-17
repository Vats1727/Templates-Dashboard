import { useState, useEffect } from 'react';
import { getAuthStatus, setAuthStatus, clearAuth } from '../utils/storage';

export default function useAuth() {
  const [isAuth, setIsAuthState] = useState(getAuthStatus());

  const login = () => {
    setAuthStatus(true);
    setIsAuthState(true);
  };

  const logout = () => {
    clearAuth();
    setIsAuthState(false);
  };

  // Sync state with localStorage if changed externally
  useEffect(() => {
    const handleStorageChange = () => {
      setIsAuthState(getAuthStatus());
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return {
    isAuth,
    login,
    logout
  };
}
