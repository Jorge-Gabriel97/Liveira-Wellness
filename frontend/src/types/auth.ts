export type UserRole = 'MEMBER' | 'ADMIN';

export interface AuthUser {
  id?: string;
  email: string;
  fullName?: string;
  role: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  tokenType?: string;
  expiresIn?: number;
  user?: AuthUser;
}
