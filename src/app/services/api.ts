import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AskRequest {
  question: string;
}

export interface AskResponse {
  answer: string;
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://127.0.0.1:8000/api';

  uploadDocument(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.baseUrl}/upload`, formData);
  }

  askQuestion(question: string): Observable<AskResponse> {
    const body: AskRequest = { question };
    return this.http.post<AskResponse>(`${this.baseUrl}/ask`, body);
  }
}
