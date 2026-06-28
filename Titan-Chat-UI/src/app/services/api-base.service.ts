import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ApiEndpoint {
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers?: HttpHeaders;
}

@Injectable({
  providedIn: 'root'
})   
export class ApiBaseService {
  protected http = inject(HttpClient);

  protected getDefaultHeaders(): HttpHeaders {
    return new HttpHeaders({
      'accept': '*/*',
      'Content-Type': 'application/json'
    });
  }

  get<T>(url: string, headers?: HttpHeaders): Observable<T> {
    return this.http.get<T>(url, { headers: headers || this.getDefaultHeaders() });
  }

  post<T>(url: string, body: unknown, headers?: HttpHeaders): Observable<T> {
    return this.http.post<T>(url, body, { headers: headers || this.getDefaultHeaders() });
  }

  put<T>(url: string, body: unknown, headers?: HttpHeaders): Observable<T> {
    return this.http.put<T>(url, body, { headers: headers || this.getDefaultHeaders() });
  }

  delete<T>(url: string, headers?: HttpHeaders): Observable<T> {
    return this.http.delete<T>(url, { headers: headers || this.getDefaultHeaders() });
  }
}