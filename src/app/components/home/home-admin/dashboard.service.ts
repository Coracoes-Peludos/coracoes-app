import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { GenericResponse } from '@components/ongs/models/GenericResponse';
import { environment } from '@env/env';
import { Observable } from 'rxjs';
import { AdminDashboardStats, OngDashboardStats } from './models/dashboard';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private api = `${environment.API_URL}/dashboard`;

  private http = inject(HttpClient);

  getAdminStats(): Observable<GenericResponse<AdminDashboardStats>> {
    return this.http.get<GenericResponse<AdminDashboardStats>>(
      `${this.api}/admin-stats`
    );
  }

  getOngStats(ongId: string): Observable<GenericResponse<OngDashboardStats>> {
    return this.http.get<GenericResponse<OngDashboardStats>>(
      `${this.api}/ong-stats/${ongId}`
    );
  }
}
