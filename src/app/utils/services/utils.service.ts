import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '@env/env';

@Injectable({
  providedIn: 'root',
})
export class UtilsService {
  private api = `${environment.API_URL}`;
  private http = inject(HttpClient);

  pingBackend() {
    return this.http.get(`${this.api}/ping`);
  }
}
