import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '@env/env';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { PaginationConfig } from '../models/paginationConfig';

// Interface para a resposta da API
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: PagedResponse<T>;
}

export interface PagedResponse<T> {
  data: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class PaginationService {
  private api = `${environment.API_URL}`;
  private http = inject(HttpClient);

  getPagedData<T>(
    url: string,
    pageNumber: number = 1,
    pageSize: number = 10,
    searchTerm: string = '',
    additionalParams: any = {}
  ): Observable<PagedResponse<T>> {
    let params = new HttpParams()
      .set('pageNumber', pageNumber.toString())
      .set('pageSize', pageSize.toString());

    if (searchTerm) {
      params = params.set('searchTerm', searchTerm);
    }
    if (additionalParams.sortBy) {
      params = params.set('sortBy', additionalParams.sortBy);
    }

    if (additionalParams.sortDescending !== undefined) {
      params = params.set(
        'sortDescending',
        additionalParams.sortDescending.toString()
      );
    }

    Object.keys(additionalParams).forEach((key) => {
      if (
        additionalParams[key] !== null &&
        additionalParams[key] !== undefined
      ) {
        params = params.set(key, additionalParams[key].toString());
      }
    });

    return this.http
      .get<ApiResponse<T>>(`${this.api}/${url}`, { params })
      .pipe(map((response) => response.data));
  }

  createPaginationConfig(response: PagedResponse<any>): PaginationConfig {
    return {
      pageNumber: response.pageNumber,
      pageSize: response.pageSize,
      totalCount: response.totalCount,
      totalPages: response.totalPages,
      hasPrevious: response.hasPrevious,
      hasNext: response.hasNext,
    };
  }
}
