import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { GenericResponse } from '@components/ongs/models/GenericResponse';
import { environment } from '@env/env';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AdopterService {
  private api = `${environment.API_URL}/adopter`;

  constructor(private http: HttpClient) {}

  /**
   * Recupera adotantes de forma paginada com possibilidade de busca.
   */
  getPaginated(params: any): Observable<GenericResponse<any>> {
    return this.http.get<GenericResponse<any>>(`${this.api}/paginated`, {
      params: this.buildParams(params),
    });
  }

  /**
   * Cria um novo adotante e associa a um animal.
   */
  createAdopter(adopterData: any): Observable<GenericResponse<any>> {
    return this.http.post<GenericResponse<any>>(this.api, adopterData);
  }

  /**
   * Busca um adotante pelo identificador único.
   */
  getById(id: string): Observable<GenericResponse<any>> {
    return this.http.get<GenericResponse<any>>(`${this.api}/${id}`);
  }

  /**
   * Exclui logicamente um adotante pelo identificador.
   */
  deleteAdopter(id: string): Observable<GenericResponse<any>> {
    return this.http.delete<GenericResponse<any>>(`${this.api}/${id}`);
  }

  /**
   * Aprova a adoção de um animal, alterando o seu status para adotado.
   */
  approveAdoption(command: any): Observable<GenericResponse<any>> {
    return this.http.patch<GenericResponse<any>>(
      `${this.api}/status/adopted`,
      command
    );
  }

  /**
   * Cancela a adoção de um animal, revertendo o status e registrando o motivo.
   */
  cancelAdoption(command: any): Observable<GenericResponse<any>> {
    return this.http.patch<GenericResponse<any>>(
      `${this.api}/status/canceled`,
      command
    );
  }

  /**
   * Converte objeto de parâmetros em HttpParams
   */
  private buildParams(params: any): { [key: string]: any } {
    const httpParams: { [key: string]: any } = {};

    Object.keys(params).forEach((key) => {
      if (
        params[key] !== null &&
        params[key] !== undefined &&
        params[key] !== ''
      ) {
        httpParams[key] = params[key];
      }
    });

    return httpParams;
  }
}
