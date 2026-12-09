import { createContext, useCallback, useContext, useState } from 'react';
import { DEFAULT_USERS, ROLE_DASHBOARD_ROUTES, ROLES, STORAGE_KEYS } from '@/shared/data/seedData';
import { authApi, setAuthToken } from '@/shared/api';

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

  const persistUser = useCallback((user) => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    setCurrentUser(user);
  }, []);

  const loginAs = useCallback(
    (roleKey, customData = {}) => {
      const baseUser = DEFAULT_USERS[roleKey] || DEFAULT_USERS.donor;
      const user = {
        ...baseUser,
        ...customData,
        role: roleKey,
        loggedInAt: new Date().toISOString()
      };
      persistUser(user);
      return { user, redirectPath: ROLE_DASHBOARD_ROUTES[roleKey] || '/' };
    },
    [persistUser]
  );

  const loginWithApi = useCallback(
    async (email, password) => {
      const { user, token } = await authApi.login({ email, password });
      if (token) setAuthToken(token);
      persistUser(user);
      const redirectPath =
        user.role === 'volunteer'
          ? '/receiver/feed'
          : ROLE_DASHBOARD_ROUTES[user.role] || '/';
      return { user, redirectPath };
    },
    [persistUser]
  );

  const signupWithApi = useCallback(
    async (payload) => {
      const { user, token } = await authApi.signup(payload);
      if (token) setAuthToken(token);
      persistUser(user);
      const redirectPath =
        user.role === 'volunteer'
          ? '/receiver/feed'
          : ROLE_DASHBOARD_ROUTES[user.role] || '/';
      return { user, redirectPath };
    },
    [persistUser]
  );

  const updateProfile = useCallback(
    async (updates) => {
      try {
        if (localStorage.getItem('shareplate_jwt_v1')) {
          const { user } = await authApi.updateProfile(updates);
          persistUser(user);
          return user;
        }
      } catch {
        // fallback to local update
      }
      const next = { ...(currentUser || {}), ...updates };
      persistUser(next);
      return next;
    },
    [currentUser, persistUser]
  );

  const logout = useCallback(() => {
    setAuthToken(null);
    localStorage.removeItem(STORAGE_KEYS.USER);
    setCurrentUser(null);
    authApi.logout().catch(() => {});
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
        loginWithApi,
        signupWithApi,
        updateProfile,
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
