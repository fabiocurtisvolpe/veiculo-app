import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { TokenResponse, LoginRequest } from '../models/veiculo.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'veiculo_token';
  private readonly ROLE_KEY = 'veiculo_role';
  private readonly USER_KEY = 'veiculo_user';

  private loggedIn$ = new BehaviorSubject<boolean>(this.hasToken());
  isLoggedIn$ = this.loggedIn$.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  login(credentials: LoginRequest): Observable<TokenResponse> {
    return this.http
      .post<TokenResponse>(`${environment.apiUrl}/auth/login`, credentials)
      .pipe(
        tap((resp) => {
          this.saveToken(resp.token);
          this.decodeAndSaveRole(resp.token);
          this.loggedIn$.next(true);
        })
      );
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

  private saveToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  private decodeAndSaveRole(token: string): void {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const roles: string[] = payload.roles ?? payload.authorities ?? [];
      const role = roles.includes('ROLE_ADMIN') || roles.includes('ADMIN') ? 'ADMIN' : 'USER';
      localStorage.setItem(this.ROLE_KEY, role);
      localStorage.setItem(this.USER_KEY, payload.sub ?? payload.email ?? '');
    } catch {
      localStorage.setItem(this.ROLE_KEY, 'USER');
    }
  }
}
