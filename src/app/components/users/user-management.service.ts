// services/user-management.service.ts
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@env/env';
import { Observable } from 'rxjs';
import {
  CreateUserRequest,
  UpdateUserRequest,
  UserFilter,
  UserListResponse,
  UserPermission,
} from './models/user.model';

@Injectable({
  providedIn: 'root',
})
export class UserManagementService {
  private apiUrl = `${environment.API_URL}/admin/users`;

  constructor(private http: HttpClient) {}

  createUser(userData: CreateUserRequest): Observable<any> {
    return this.http.post(this.apiUrl, userData);
  }

  updateUser(userData: UpdateUserRequest): Observable<any> {
    return this.http.put(this.apiUrl, userData);
  }

  updatePermissions(
    userId: string,
    permissions: UserPermission[]
  ): Observable<any> {
    return this.http.put(`${this.apiUrl}/permissions`, { userId, permissions });
  }

  toggleUserStatus(userId: string, isActive: boolean): Observable<any> {
    return this.http.put(`${this.apiUrl}/status`, { userId, isActive });
  }

  deleteUser(userId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${userId}`);
  }

  getUserById(userId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${userId}`);
  }

  getAllUsers(filter: UserFilter): Observable<UserListResponse> {
    let params = new HttpParams()
      .set('page', filter.page.toString())
      .set('pageSize', filter.pageSize.toString())
      .set('sortBy', filter.sortBy)
      .set('sortDescending', filter.sortDescending.toString());

    if (filter.search) {
      params = params.set('search', filter.search);
    }
    if (filter.permissions && filter.permissions.length > 0) {
      params = params.set('permissions', filter.permissions.join(','));
    }
    if (filter.ongId) {
      params = params.set('ongId', filter.ongId);
    }
    if (filter.isActive !== undefined) {
      params = params.set('isActive', filter.isActive.toString());
    }

    return this.http.get<UserListResponse>(this.apiUrl, { params });
  }

  resendWelcomeEmail(userId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${userId}/resend-welcome`, {});
  }

  getPermissionLabel(permission: UserPermission): string {
    const labels: Record<UserPermission, string> = {
      [UserPermission.ADMIN]: 'Administrador',
      [UserPermission.ONG]: 'ONG',
      [UserPermission.ADOTANTE]: 'Adotante',
      [UserPermission.GESTOR_ONG]: 'Gestor ONG',
      [UserPermission.USUARIO_COMUM]: 'Usuário Comum',
    };
    return labels[permission] || permission;
  }

  getPermissionColor(permission: UserPermission): string {
    const colors: Record<UserPermission, string> = {
      [UserPermission.ADMIN]: 'bg-red-100 text-red-800',
      [UserPermission.ONG]: 'bg-blue-100 text-blue-800',
      [UserPermission.ADOTANTE]: 'bg-green-100 text-green-800',
      [UserPermission.GESTOR_ONG]: 'bg-purple-100 text-purple-800',
      [UserPermission.USUARIO_COMUM]: 'bg-gray-100 text-gray-800',
    };
    return colors[permission] || 'bg-gray-100 text-gray-800';
  }
}
