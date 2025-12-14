import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { GenericResponse } from '@components/ongs/models/GenericResponse';
import { environment } from '@env/env';
import { Observable, tap } from 'rxjs';
import { LoginDto, LoginResponse, UserDTO } from './models/login';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private api = `${environment.API_URL}`;
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'auth_user';

  /** Salva o token */
  public saveToken(token: string): void {
    sessionStorage.setItem(this.TOKEN_KEY, token);
  }

  /** Retorna o token */
  public getToken(): string | null {
    return sessionStorage.getItem(this.TOKEN_KEY);
  }

  /** Salva o usuário logado */
  public saveUser(user: UserDTO): void {
    sessionStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  /** Retorna o usuário logado */
  public getUser(): UserDTO | null {
    const user = sessionStorage.getItem(this.USER_KEY);
    return user ? JSON.parse(user) : null;
  }

  /** Verifica se há token */
  public isLoggedIn(): boolean {
    return !!this.getToken();
  }

  /** Logout: limpa dados e redireciona */
  public logout(): void {
    sessionStorage.removeItem(this.TOKEN_KEY);
    sessionStorage.removeItem(this.USER_KEY);
    this.router.navigate(['/']);
  }

  /** Verifica se tem a permissão */
  public hasPermission(permission: string | string[]): boolean {
    const user = this.getUser();
    if (!user?.permissions) return false;

    if (Array.isArray(permission)) {
      return permission.some((p) => user.permissions.includes(p));
    }

    return user.permissions.includes(permission);
  }

  /** Login */
  public login(
    credentials: LoginDto
  ): Observable<GenericResponse<LoginResponse>> {
    return this.http
      .post<GenericResponse<LoginResponse>>(
        `${this.api}/auth/login`,
        credentials
      )
      .pipe(
        tap((response) => {
          if (response.success && response.data) {
            this.saveToken(response.data?.token);
            this.saveUser(response.data.user);
          }
        })
      );
  }

  public forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.api}/auth/forgot-password`, { email });
  }

  /** Redefinir senha com token */
  public resetPassword(data: {
    email: string;
    token: string;
    newPassword: string;
  }): Observable<GenericResponse<any>> {
    return this.http.post<GenericResponse<any>>(
      `${this.api}/auth/reset-password`,
      data
    );
  }

  /** Validar token de reset */
  public validateResetToken(
    email: string,
    token: string
  ): Observable<{ valid: boolean }> {
    return this.http.post<{ valid: boolean }>(
      `${this.api}/auth/validate-reset-token`,
      { email, token }
    );
  }

  public changePassword(data: {
    currentPassword: string;
    newPassword: string;
  }): Observable<GenericResponse<any>> {
    return this.http.post<GenericResponse<any>>(
      `${this.api}/auth/change-password`,
      data
    );
  }
  public register(data: any): Observable<GenericResponse<any>> {
    return this.http.post<GenericResponse<any>>(
      `${this.api}/auth/register`,
      data
    );
  }

  getUserProfilePhoto(): string {
    var user = this.getUser();
    return user?.photo ?? '@assets/img/default-avatar.png';
  }
}
