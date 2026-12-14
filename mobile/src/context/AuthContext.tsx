import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { apiService } from '@/services/api';
import { tokenStorage } from '@/services/tokenStorage';
import type { User } from '@/types/marketplace';

interface RegisterInput {
  email: string;
  password: string;
  password_confirmation: string;
  first_name: string;
  last_name: string;
  role: 'customer' | 'vendor';
  business_name?: string;
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const hydrate = useCallback(async () => {
    try {
      const [storedToken, storedUser] = await Promise.all([
        tokenStorage.getToken(),
        tokenStorage.getUser(),
      ]);
      if (storedToken && storedUser) {
        setUser(storedUser);
      } else if (!storedToken) {
        await tokenStorage.clear();
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const login = useCallback(async (email: string, password: string) => {
    const response = await apiService.auth.login(email, password);
    const data = response.data;
    const token: string | undefined = data?.token || data?.access_token;
    const nextUser: User | undefined = data?.user;

    if (!token || !nextUser) {
      throw new Error(data?.error || 'Invalid login response from server.');
    }

    await Promise.all([tokenStorage.setToken(token), tokenStorage.setUser(nextUser)]);
    setUser(nextUser);
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const response = await apiService.auth.register(input);
    const data = response.data;
    const token: string | undefined = data?.token || data?.access_token;
    const nextUser: User | undefined = data?.user;

    if (token && nextUser) {
      await Promise.all([tokenStorage.setToken(token), tokenStorage.setUser(nextUser)]);
      setUser(nextUser);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiService.auth.logout();
    } catch {
      // Proceed with local token cleanup even if server logout fails
    } finally {
      await tokenStorage.clear();
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const current = user ?? (await tokenStorage.getUser());
      if (!current?.id) return;
      const response = await apiService.users.getById(current.id);
      const profileUser = response.data?.user ?? response.data;
      if (profileUser?.id) {
        await tokenStorage.setUser(profileUser);
        setUser(profileUser);
      }
    } catch {
      // Ignore refresh failure if offline
    }
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUser,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
