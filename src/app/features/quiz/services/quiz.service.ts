import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

import { Quiz, QuizGradeResponse } from '../models/quiz.model';

@Injectable({
  providedIn: 'root'
})
export class QuizService {
  private http = inject(HttpClient);

  private readonly baseUrl =
    `${environment.apiUrl}/api/v1/quizzes`;

  getDue(user: string): Observable<Quiz[]> {
    return this.http.get<Quiz[]>(`${this.baseUrl}/due`, { params: { user } });
  }

  grade(id: number, isCorrect: boolean): Observable<QuizGradeResponse> {
    return this.http.post<QuizGradeResponse>(`${this.baseUrl}/${id}/grade`, { isCorrect });
  }
}