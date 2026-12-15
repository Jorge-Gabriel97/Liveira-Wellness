import { createContext, useContext, useState, type ReactNode } from 'react';
import { authService } from '../services/authService';
import type { AuthUser, LoginRequest } from '../types/auth';

interface AuthContextData {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (credentials: LoginRequest) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const storedUser = localStorage.getItem('livera_user');
    const token = localStorage.getItem('livera_access_token');
    if (storedUser && token) {
      try {
        return JSON.parse(storedUser) as AuthUser;
      } catch {
        return null;
      }
    }
    return null;
  });

  async function login(credentials: LoginRequest): Promise<AuthUser> {
    const { token, user: loggedUser } = await authService.login(credentials);
    localStorage.setItem('livera_access_token', token);
    localStorage.setItem('livera_user', JSON.stringify(loggedUser));
    setUser(loggedUser);
    return loggedUser;
  }

  function logout() {
    localStorage.removeItem('livera_access_token');
    localStorage.removeItem('livera_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
