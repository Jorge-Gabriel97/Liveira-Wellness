import { api } from './api';
import type { AuthUser, LoginRequest, LoginResponse, UserRole } from '../types/auth';

function parseJwtPayload(token: string): Record<string, unknown> {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return {};
  }
}

export const authService = {
  async login(credentials: LoginRequest): Promise<{ token: string; user: AuthUser }> {
    const { data } = await api.post<LoginResponse>('/auth/login', credentials);
    const token = data.accessToken;
    const claims = parseJwtPayload(token);

    const rawRole = String(data.user?.role ?? claims.role ?? claims.authorities ?? 'MEMBER');
    const role: UserRole = rawRole.includes('ADMIN') ? 'ADMIN' : 'MEMBER';

    const user: AuthUser = {
      id: data.user?.id ?? (claims.sub as string | undefined),
      email: data.user?.email ?? (claims.email as string | undefined) ?? credentials.email,
      fullName: data.user?.fullName ?? (claims.name as string | undefined),
      role,
    };

    return { token, user };
  },
};
