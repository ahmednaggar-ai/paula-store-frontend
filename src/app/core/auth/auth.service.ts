import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, delay, of, throwError, tap, finalize } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MOCK_ADMIN, MOCK_ADMIN_PASSWORD } from '../data/mock-data';
import { AdminUser, AuthResponse, LoginCredentials } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly userSignal = signal<AdminUser | null>(this.readUser());
  private readonly tokenSignal = signal<string | null>(this.readToken());
  private logoutInFlight = false;

  readonly user = this.userSignal.asReadonly();
  readonly token = this.tokenSignal.asReadonly();
  readonly isAuthenticated = computed(() => !!this.tokenSignal());
  readonly isAdmin = computed(
    () => this.userSignal()?.role === 'admin' || this.userSignal()?.role === 'manager',
  );

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    if (!environment.useMockApi) {
      return this.http
        .post<AuthResponse>(`${environment.apiUrl}/auth/login`, credentials)
        .pipe(tap((res) => this.persistSession(res)));
    }

    const valid =
      credentials.email.toLowerCase() === MOCK_ADMIN.email &&
      credentials.password === MOCK_ADMIN_PASSWORD;

    if (!valid) {
      return throwError(() => new Error('Invalid email or password'));
    }

    const response: AuthResponse = {
      accessToken: `mock-jwt.${btoa(MOCK_ADMIN.email)}.${Date.now()}`,
      user: MOCK_ADMIN,
      expiresIn: 3600,
    };

    return of(response).pipe(
      delay(400),
      tap((res) => this.persistSession(res)),
    );
  }

  logout(): void {
    if (this.logoutInFlight) {
      return;
    }

    const token = this.tokenSignal();
    const clearLocal = () => {
      localStorage.removeItem(environment.tokenStorageKey);
      localStorage.removeItem(environment.userStorageKey);
      this.tokenSignal.set(null);
      this.userSignal.set(null);
      void this.router.navigate(['/admin/login']);
    };

    if (!environment.useMockApi && token) {
      this.logoutInFlight = true;
      this.http
        .post<{ message: string }>(
          `${environment.apiUrl}/auth/logout`,
          {},
          { headers: { Authorization: `Bearer ${token}` } },
        )
        .pipe(finalize(() => (this.logoutInFlight = false)))
        .subscribe({ next: clearLocal, error: clearLocal });
      return;
    }

    clearLocal();
  }

  getAccessToken(): string | null {
    return this.tokenSignal();
  }

  private persistSession(response: AuthResponse): void {
    localStorage.setItem(environment.tokenStorageKey, response.accessToken);
    localStorage.setItem(
      environment.userStorageKey,
      JSON.stringify(response.user),
    );
    this.tokenSignal.set(response.accessToken);
    this.userSignal.set(response.user);
  }

  private readToken(): string | null {
    return localStorage.getItem(environment.tokenStorageKey);
  }

  private readUser(): AdminUser | null {
    try {
      const raw = localStorage.getItem(environment.userStorageKey);
      return raw ? (JSON.parse(raw) as AdminUser) : null;
    } catch {
      return null;
    }
  }
}
