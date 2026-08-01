import { Injectable, computed, signal } from '@angular/core';
import { AuthResult, LoginPayload, RegisterPayload, StoredUser, UserProfile } from '../models/user.model';

const USERS_KEY = 'wildtrail_users';
const SESSION_KEY = 'wildtrail_session';

/**
 * Mock authentication - there is no backend. Everything lives in
 * localStorage on the visitor's own device.
 *
 * IMPORTANT: `hash()` below is NOT cryptographically secure. It exists only
 * so we're not storing plaintext passwords in an obvious string in
 * localStorage during the demo. A real application must never authenticate
 * purely on the client: passwords need to be verified server-side over
 * HTTPS with a proper algorithm (bcrypt/argon2/scrypt), and sessions should
 * use httpOnly cookies or short-lived tokens rather than localStorage.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _currentUser = signal<UserProfile | null>(this.loadSession());
  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUser() !== null);

  register(payload: RegisterPayload): AuthResult {
    const email = payload.email.trim().toLowerCase();
    const users = this.loadUsers();

    if (users.some((u) => u.email === email)) {
      return { success: false, errorKey: 'auth.errors.emailTaken' };
    }

    const newUser: StoredUser = {
      id: crypto.randomUUID(),
      name: payload.name.trim(),
      email,
      passwordHash: this.hash(payload.password),
      createdAt: Date.now(),
    };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    return this.login({ email, password: payload.password });
  }

  login(payload: LoginPayload): AuthResult {
    const email = payload.email.trim().toLowerCase();
    const users = this.loadUsers();
    const found = users.find((u) => u.email === email && u.passwordHash === this.hash(payload.password));

    if (!found) {
      return { success: false, errorKey: 'auth.errors.invalidCredentials' };
    }

    const profile: UserProfile = { id: found.id, name: found.name, email: found.email, createdAt: found.createdAt };
    this._currentUser.set(profile);
    localStorage.setItem(SESSION_KEY, JSON.stringify(profile));
    return { success: true };
  }

  logout(): void {
    this._currentUser.set(null);
    localStorage.removeItem(SESSION_KEY);
  }

  private loadSession(): UserProfile | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as UserProfile) : null;
    } catch {
      return null;
    }
  }

  private loadUsers(): StoredUser[] {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      return raw ? (JSON.parse(raw) as StoredUser[]) : [];
    } catch {
      return [];
    }
  }

  /** DEMO-ONLY string hash. Not for production use - see class comment above. */
  private hash(input: string): string {
    let h = 0;
    for (let i = 0; i < input.length; i++) {
      h = (h << 5) - h + input.charCodeAt(i);
      h |= 0;
    }
    return `demo_${h}_${input.length}`;
  }
}
