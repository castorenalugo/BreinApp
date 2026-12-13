import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

import {
  Question,
  UpdateQuestionRequest,
  CreateQuestionRequest
} from '../models/resource.model';

@Injectable({
  providedIn: 'root'
})
export class QuestionService {
  private http = inject(HttpClient);

  private readonly endpoint =
    `${environment.apiUrl}/api/v1/questions`;

  getAll(): Observable<Question[]> {
    return this.http.get<Question[]>(this.endpoint);
  }

  create(request: CreateQuestionRequest): Observable<Question> {
    return this.http.post<Question>(
      this.endpoint,
      request
    );
  }

  update(id: number, request: UpdateQuestionRequest): Observable<Question> {
    return this.http.put<Question>(
      `${this.endpoint}/${id}`,
      request
    );
  }
}