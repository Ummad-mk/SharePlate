import { createContext, useCallback, useContext, useState } from 'react';
import { DEFAULT_USERS, ROLE_DASHBOARD_ROUTES, ROLES, STORAGE_KEYS } from '@/shared/data/seedData';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(readStoredUser);

  const loginAs = useCallback((roleKey, customData = {}) => {
    const baseUser = DEFAULT_USERS[roleKey] || DEFAULT_USERS.donor;
    const user = {
      ...baseUser,
      ...customData,
      role: roleKey,
      loggedInAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    setCurrentUser(user);
    return { user, redirectPath: ROLE_DASHBOARD_ROUTES[roleKey] || '/' };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.USER);
    setCurrentUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role: currentUser?.role || null,
        ROLES,
        DEFAULT_USERS,
        ROLE_DASHBOARD_ROUTES,
        loginAs,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
