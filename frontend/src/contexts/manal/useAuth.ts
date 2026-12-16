// Import useContext from React to read values from AuthContext
import { useContext } from 'react';
// Import the AuthContext object
import { AuthContext } from './authContext';

// Custom hook so any component can easily access user, login, logout, etc.
export function useAuth() {
  // Read the current value provided by AuthProvider
  const context = useContext(AuthContext);
  // Show a clear error if someone uses useAuth() outside <AuthProvider>
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  // Return the auth state and actions
  return context;
}
