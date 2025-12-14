import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { GenericResponse } from '@components/ongs/models/GenericResponse';
import { environment } from '@env/env';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PetsService {
  private api = `${environment.API_URL}/animals`;

  constructor(private http: HttpClient) {}

  /**
   * Recupera um animal pelo ID.
   */
  getById(id: string): Observable<GenericResponse<any>> {
    return this.http.get<GenericResponse<any>>(`${this.api}/${id}`);
  }

  /**
   * Cria um novo animal.
   * Envia como FormData se incluir arquivos (imagens, etc).
   */
  createPet(form: any): Observable<GenericResponse<any>> {
    const isFormData = form instanceof FormData;
    return this.http.post<GenericResponse<any>>(this.api, form, {
      headers: isFormData ? undefined : { 'Content-Type': 'application/json' },
    });
  }
  /**
   * Atualiza os dados de um animal existente.
   */
  updatePet(form: any): Observable<GenericResponse<any>> {
    const isFormData = form instanceof FormData;
    return this.http.put<GenericResponse<any>>(`${this.api}`, form, {
      headers: isFormData ? undefined : { 'Content-Type': 'application/json' },
    });
  }

  /**
   * Exclui (remove logicamente) um animal.
   */
  deletePet(id: string): Observable<GenericResponse<any>> {
    return this.http.delete<GenericResponse<any>>(`${this.api}/${id}`);
  }

  /**
   * Aprova a adoção de um animal (status -> adotado).
   */
  approveAdoption(id: string): Observable<GenericResponse<any>> {
    return this.http.patch<GenericResponse<any>>(
      `${this.api}/status/adopted/${id}`,
      {}
    );
  }
}
