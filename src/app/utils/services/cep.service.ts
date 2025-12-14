import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@env/env';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CepService {
  private api = `${environment.API_BRASIL}`;
  private geo_api = `${environment.API_NOMINATIM}`;

  constructor(private http: HttpClient) {}

  getByCep(cep: string) {
    return this.http.get(`${this.api}/cep/V2/${cep}`);
  }

  getGeo(endereco: any): Observable<any> {
    const query = `${endereco.logradouro} ${endereco.numero ?? ''}, ${
      endereco.cidade
    }, ${endereco.uf}, Brasil`;

    let params = new HttpParams()
      .set('q', query)
      .set('format', 'json')
      .set('limit', '1');

    return this.http.get(this.geo_api, { params });
  }

  getCoordinatesByAddress(
    logradouro: string | null,
    numero: string | null,
    cidade: string,
    uf: string
  ): Observable<{ lat: number; lon: number } | null> {
    const numberPart = numero ? `, ${numero}` : '';
    const query = encodeURIComponent(
      `${logradouro}${numberPart}, ${cidade}, ${uf}`
    );
    const url = `${environment.API_NOMINATIM}?q=${query}&format=json&limit=1&countrycodes=br`;

    return this.http.get<any[]>(url).pipe(
      map((results) => {
        if (results?.length > 0) {
          const { lat, lon } = results[0];
          return { lat: parseFloat(lat), lon: parseFloat(lon) };
        }
        return null;
      })
    );
  }
}
