export interface UserProfile {
  id: string;
  name: string;
  email: string;
  createdAt: number;
}

/** Shape actually persisted in localStorage - never expose passwordHash beyond AuthService. */
export interface StoredUser extends UserProfile {
  passwordHash: string;
  createdAt: number;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResult {
  success: boolean;
  errorKey?: string;
}
