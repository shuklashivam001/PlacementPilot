import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { apiRequest } from '../api/client.js';

const AuthContext = createContext(null);
const TOKEN_KEY = 'placementpilot.auth.token';

const readToken = () => {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

const saveToken = (token) => {
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    throw new Error('Browser storage is unavailable. Enable local storage and try again.');
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readToken);
  const initialToken = useRef(token);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      if (!initialToken.current) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await apiRequest('/auth/me', { token: initialToken.current });
        if (!cancelled) setUser(response.data.user);
      } catch {
        try {
          window.localStorage.removeItem(TOKEN_KEY);
        } catch {
      // The in-memory session is cleared even if browser storage is unavailable.
        }
        if (!cancelled) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const authenticate = useCallback(async (path, credentials) => {
    const response = await apiRequest(path, {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    const { user: nextUser, token: nextToken } = response.data;
    saveToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
    return nextUser;
  }, []);

  const login = useCallback(
    (credentials) => authenticate('/auth/login', credentials),
    [authenticate],
  );

  const loginWithGoogle = useCallback(
    (credential) => authenticate('/auth/google', { credential }),
    [authenticate],
  );

  const register = useCallback(
    (credentials) => authenticate('/auth/register', credentials),
    [authenticate],
  );

  const logout = useCallback(() => {
    try {
      window.localStorage.removeItem(TOKEN_KEY);
    } catch {
      // The in-memory session is cleared even if browser storage is unavailable.
    }
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, login, loginWithGoogle, register, logout, isLoading }),
    [user, token, login, loginWithGoogle, register, logout, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
