export type UserRole = 'CUSTOMER' | 'PROVIDER';

/** User returned by the LocalConnect API. */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
  phoneNumber?: string;
  gender?: string;
  profileImageUrl?: string;
}

/** Successful response of POST /auth/login and POST /auth/register. */
export interface AuthSession {
  user: AuthUser;
  token: string;
}

export interface LoginInput {
  email: string;
  password: string;
  role?: UserRole;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}
