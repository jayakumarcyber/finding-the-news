import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfileResponse, UserRegisterPayload, UserLoginPayload } from '../types/verification';
import { registerUser, loginUser, getAuthenticatedUserProfile, logoutUser } from '../services/api';

interface AuthContextType {
  user: UserProfileResponse | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (payload: UserLoginPayload) => Promise<{ success: boolean; error: string | null }>;
  register: (payload: UserRegisterPayload) => Promise<{ success: boolean; error: string | null }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'finding_the_news_auth_token';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfileResponse | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState<boolean>(true);

  // Validate token on mount
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem(TOKEN_KEY);
      if (savedToken) {
        const { data } = await getAuthenticatedUserProfile(savedToken);
        if (data) {
          setUser(data);
          setToken(savedToken);
        } else {
          // Token expired or invalid
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (payload: UserLoginPayload) => {
    setLoading(true);
    const { data, error } = await loginUser(payload);
    if (data && data.access_token) {
      const newToken = data.access_token;
      localStorage.setItem(TOKEN_KEY, newToken);
      setToken(newToken);

      const { data: profile } = await getAuthenticatedUserProfile(newToken);
      if (profile) {
        setUser(profile);
      }
      setLoading(false);
      return { success: true, error: null };
    }

    setLoading(false);
    return { success: false, error: error || 'Authentication failed' };
  };

  const register = async (payload: UserRegisterPayload) => {
    setLoading(true);
    const { data, error } = await registerUser(payload);
    if (data) {
      // Auto-login after registration
      const loginRes = await login({ email: payload.email, password: payload.password });
      setLoading(false);
      return loginRes;
    }

    setLoading(false);
    return { success: false, error: error || 'Registration failed' };
  };

  const logout = () => {
    if (token) {
      logoutUser(token);
    }
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        loading,
        login,
        register,
        logout,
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
