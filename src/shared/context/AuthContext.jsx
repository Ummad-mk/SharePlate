import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_USERS, ROLE_DASHBOARD_ROUTES, ROLES } from '@/shared/data/seedData';
import { authApi, setAuthToken } from '@/shared/api';

const AuthContext = createContext(null);

function normalizeUser(rawUser, preferredRole) {
  if (!rawUser) return null;
  const org = rawUser.orgName || rawUser.organization || rawUser.name;
  const email = String(rawUser.email || '').toLowerCase();
  const explicitAccountType =
    rawUser.accountType === 'donor' ||
    rawUser.accountType === 'receiver' ||
    rawUser.accountType === 'volunteer'
      ? rawUser.accountType
      : '';
  const inferredUiRole =
    rawUser.role === 'admin'
      ? 'admin'
      : explicitAccountType ||
        preferredRole ||
        (rawUser.role === 'volunteer' &&
        (rawUser.orgDomain || email.includes('edhi') || email.includes('saylani'))
          ? 'receiver'
          : rawUser.role);

  return {
    ...rawUser,
    organization: org,
    backendRole: rawUser.role,
    role: inferredUiRole || rawUser.role,
  };
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const token =
      typeof localStorage !== 'undefined' ? localStorage.getItem('shareplate_jwt_v1') : null;
    if (!token) {
      setAuthReady(true);
      return;
    }

    authApi
      .me()
      .then(({ user }) => {
        if (user) setCurrentUser(normalizeUser(user));
      })
      .catch(() => {
        setAuthToken(null);
      })
      .finally(() => setAuthReady(true));
  }, []);

  const loginAs = useCallback((roleKey, customData = {}) => {
    const baseUser = DEFAULT_USERS[roleKey] || DEFAULT_USERS.donor;
    const optimisticUser = normalizeUser(
      {
        ...baseUser,
        ...customData,
        role: roleKey,
        loggedInAt: new Date().toISOString(),
      },
      roleKey
    );
    setCurrentUser(optimisticUser);

    // Upgrade to a real MongoDB-backed user + JWT session
    authApi
      .demoLogin(roleKey)
      .then(({ user }) => {
        if (user) {
          setCurrentUser(normalizeUser({ ...user, ...customData }, roleKey));
        }
      })
      .catch(() => {});

    return { user: optimisticUser, redirectPath: ROLE_DASHBOARD_ROUTES[roleKey] || '/' };
  }, []);

  const loginWithApi = useCallback(async (email, password) => {
    const { user, token, requiresVerification } = await authApi.login({ email, password });
    if (token) setAuthToken(token);
    const normalized = normalizeUser(user);
    setCurrentUser(normalized);
    const redirectPath = ROLE_DASHBOARD_ROUTES[normalized.role] || '/';
    return { user: normalized, redirectPath, requiresVerification: Boolean(requiresVerification) };
  }, []);

  const loginWithGoogle = useCallback(async (idToken, role, accountType) => {
    const payload = { idToken };
    if (role) payload.role = role;
    if (accountType) payload.accountType = accountType;
    const res = await authApi.googleLogin(payload);
    if (res?.requiresRole) {
      return { requiresRole: true, googleProfile: res.googleProfile || null };
    }
    const { user, token } = res;
    if (token) setAuthToken(token);
    const normalized = normalizeUser(user);
    setCurrentUser(normalized);
    const redirectPath = ROLE_DASHBOARD_ROUTES[normalized.role] || '/';
    return { user: normalized, redirectPath, requiresRole: false };
  }, []);

  const signupWithApi = useCallback(async (payload) => {
    const { user, token, requiresVerification, verificationEmailSent } = await authApi.signup(payload);
    if (token) setAuthToken(token);
    const normalized = normalizeUser(user);
    setCurrentUser(normalized);
    const redirectPath = ROLE_DASHBOARD_ROUTES[normalized.role] || '/';
    return {
      user: normalized,
      redirectPath,
      requiresVerification: Boolean(requiresVerification),
      verificationEmailSent: Boolean(verificationEmailSent),
    };
  }, []);

  const verifyEmail = useCallback(async (payload) => {
    const { user } = await authApi.verifyEmail(payload);
    const normalized = normalizeUser(user);
    setCurrentUser(normalized);
    return { user: normalized, redirectPath: ROLE_DASHBOARD_ROUTES[normalized.role] || '/' };
  }, []);

  const refreshUser = useCallback(async () => {
    const { user } = await authApi.me();
    if (!user) return null;
    const normalized = normalizeUser(user);
    setCurrentUser(normalized);
    return normalized;
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      const { user } = await authApi.updateProfile(updates);
      const normalized = normalizeUser(user, currentUser?.role);
      setCurrentUser(normalized);
      return normalized;
    },
    [currentUser?.role]
  );

  const logout = useCallback(() => {
    setAuthToken(null);
    setCurrentUser(null);
    authApi.logout().catch(() => {});
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authReady,
        role: currentUser?.role || null,
        ROLES,
        DEFAULT_USERS,
        ROLE_DASHBOARD_ROUTES,
        loginAs,
        loginWithApi,
        loginWithGoogle,
        signupWithApi,
        verifyEmail,
        refreshUser,
        resendVerification: authApi.resendVerification,
        isEmailVerified: currentUser ? currentUser.emailVerified !== false : false,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
