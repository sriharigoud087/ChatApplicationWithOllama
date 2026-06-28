import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiBaseService } from './api-base.service';

export interface ChatRequest {
  prompt: string;
}

export interface ChatResponse {
  response?: string;
  message?: {
    content: string;
  };
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AiChatService extends ApiBaseService {
  chat(prompt: string): Observable<ChatResponse> {
    const endpoint = '/api/AI/chat';
    const body: ChatRequest = { prompt };
    return this.post<ChatResponse>(endpoint, body);
  }
}