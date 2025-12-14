import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { GenericResponse } from '@components/ongs/models/GenericResponse';
import { environment } from '@env/env';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LostFoundService {
  private api = `${environment.API_URL}/lostfound`;

  constructor(private http: HttpClient) {}

  /**
   * GET /lostfound/{id}
   */
  getById(id: string): Observable<GenericResponse> {
    return this.http.get<GenericResponse>(`${this.api}/${id}`);
  }

  /**
   * POST /lostfound
   * multipart/form-data
   */
  create(formData: FormData): Observable<GenericResponse> {
    return this.http.post<GenericResponse>(`${this.api}`, formData);
  }

  /**
   * PUT /lostfound
   * multipart/form-data
   */
  update(formData: FormData): Observable<GenericResponse> {
    return this.http.put<GenericResponse>(`${this.api}`, formData);
  }

  /**
   * DELETE /lostfound/{id}
   */
  delete(id: string): Observable<GenericResponse> {
    return this.http.delete<GenericResponse>(`${this.api}/${id}`);
  }

  /**
   * GET /lostfound/paginated
   * Query params: page, pageSize, status, species, etc
   */
  getPaginated(params: any): Observable<GenericResponse> {
    let httpParams = new HttpParams();

    Object.keys(params).forEach((key) => {
      if (
        params[key] !== null &&
        params[key] !== undefined &&
        params[key] !== ''
      ) {
        httpParams = httpParams.append(key, params[key]);
      }
    });

    return this.http.get<GenericResponse>(`${this.api}/paginated`, {
      params: httpParams,
    });
  }

  /**
   * PATCH /lostfound/{id}/status?status=ACHADO
   */
  changeStatus(id: string, status: string): Observable<GenericResponse> {
    return this.http.patch<GenericResponse>(
      `${this.api}/${id}/status`,
      {},
      { params: { status } }
    );
  }
}
