import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService, type User, type Address } from '../../services/manal/authService';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  role: 'shopper' | 'seller' | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    role: 'shopper' | 'seller';
    phone?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<boolean>;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  addAddress: (address: Omit<Address, 'id'>) => Promise<boolean>;
  updateAddress: (id: string, address: Partial<Address>) => Promise<boolean>;
  deleteAddress: (id: string) => Promise<boolean>;
  setDefaultAddress: (id: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const current = authService.getCurrentUser();
    setUser(current);
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const res = authService.login(email, password);
    if (res.success && res.user) {
      setUser(res.user);
      return { success: true };
    }
    return { success: false, error: res.error || 'Login failed' };
  };

  const register = async (data: {
    name: string;
    email: string;
    password: string;
    role: 'shopper' | 'seller';
    phone?: string;
  }) => {
    const res = authService.register(data);
    if (res.success && res.user) {
      setUser(res.user);
      return { success: true };
    }
    return { success: false, error: res.error || 'Registration failed' };
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const updateProfile = async (data: Partial<User>) => {
    if (!user) return false;
    const updated = authService.updateProfile(user.id, data);
    if (updated) {
      setUser({ ...updated });
      return true;
    }
    return false;
  };

  const updatePassword = async (currentPassword: string, newPassword: string) => {
    if (!user) return { success: false, error: 'User not logged in' };
    if (user.password && user.password !== currentPassword) {
      return { success: false, error: 'Current password is incorrect' };
    }
    const success = authService.updatePassword(user.id, newPassword);
    if (success) {
      const current = authService.getCurrentUser();
      setUser(current);
      return { success: true };
    }
    return { success: false, error: 'Failed to update password' };
  };

  const addAddress = async (address: Omit<Address, 'id'>) => {
    if (!user) return false;
    const added = authService.addAddress(user.id, address);
    if (added) {
      const current = authService.getCurrentUser();
      setUser(current ? { ...current } : null);
      return true;
    }
    return false;
  };

  const updateAddress = async (id: string, address: Partial<Address>) => {
    if (!user) return false;
    const success = authService.updateAddress(user.id, id, address);
    if (success) {
      const current = authService.getCurrentUser();
      setUser(current ? { ...current } : null);
      return true;
    }
    return false;
  };

  const deleteAddress = async (id: string) => {
    if (!user) return false;
    const success = authService.deleteAddress(user.id, id);
    if (success) {
      const current = authService.getCurrentUser();
      setUser(current ? { ...current } : null);
      return true;
    }
    return false;
  };

  const setDefaultAddress = async (id: string) => {
    if (!user) return false;
    const success = authService.setDefaultAddress(user.id, id);
    if (success) {
      const current = authService.getCurrentUser();
      setUser(current ? { ...current } : null);
      return true;
    }
    return false;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        role: user ? user.role : null,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        updatePassword,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
