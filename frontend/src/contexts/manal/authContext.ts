// Import createContext from React to create a shared context container
import { createContext } from 'react';
// Import the TypeScript type for the auth context value
import type { AuthContextValue } from '../../types/manal';

// Create the AuthContext (starts as null until AuthProvider wraps the app)
export const AuthContext = createContext<AuthContextValue | null>(null);
