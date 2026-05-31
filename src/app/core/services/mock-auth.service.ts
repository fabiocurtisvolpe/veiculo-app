/**
 * MockAuthService — use only in development / demos.
 * Simulates token generation without a real backend.
 *
 * To activate, swap the provider in app.config.ts:
 *   { provide: AuthService, useClass: MockAuthService }
 */
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { TokenResponse, LoginRequest } from '../models/veiculo.model';

const MOCK_USERS: Record<string, { senha: string; role: string }> = {
  admin: { senha: 'admin123', role: 'ADMIN' },
  user: { senha: 'user123', role: 'USER' },
};

function buildFakeJwt(sub: string, role: string): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub,
      roles: [role],
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  );
  return `${header}.${payload}.fakesig`;
}

@Injectable()
export class MockAuthService {
  private readonly TOKEN_KEY = 'veiculo_token';
  private readonly ROLE_KEY = 'veiculo_role';
  private readonly USER_KEY = 'veiculo_user';

  private loggedIn$ = new BehaviorSubject<boolean>(this.hasToken());
  isLoggedIn$ = this.loggedIn$.asObservable();

  constructor(private router: Router) {}

  login(credentials: LoginRequest): Observable<TokenResponse> {
    const found = MOCK_USERS[credentials.email.toLowerCase()];
    if (!found || found.senha !== credentials.senha) {
      return throwError(() => ({ status: 401, error: 'Unauthorized' }));
    }
    const token = buildFakeJwt(credentials.email, found.role);
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.ROLE_KEY, found.role);
    localStorage.setItem(this.USER_KEY, credentials.email);
    this.loggedIn$.next(true);
    return of({ token: token, token_type: 'Bearer', expires_in: 3600 });
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.ROLE_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.loggedIn$.next(false);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }
  getRole(): string {
    return localStorage.getItem(this.ROLE_KEY) ?? 'USER';
  }
  getemail(): string {
    return localStorage.getItem(this.USER_KEY) ?? '';
  }
  isAdmin(): boolean {
    return this.getRole() === 'ADMIN';
  }
  hasToken(): boolean {
    return !!localStorage.getItem(this.TOKEN_KEY);
  }
}
