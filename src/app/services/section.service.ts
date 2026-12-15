import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

import {
  Section,
  CreateSectionRequest,
  UpdateSectionRequest,
  Question,
  SectionByIdResponse
} from './resource.model';

@Injectable({
  providedIn: 'root'
})
export class SectionService {
  private http = inject(HttpClient);

  private readonly baseUrl =
    `${environment.apiUrl}/api/v1`;

  getAll(resourceId: number): Observable<Section[]> {
    return this.http.get<Section[]>(
      `${this.baseUrl}/resources/${resourceId}/sections?user=centos2`
    );
  }

  getById(sectionId: number): Observable<SectionByIdResponse> {
    return this.http.get<SectionByIdResponse>(
      `${this.baseUrl}/sections/${sectionId}`
    );
  }

  getQuestions(sectionId: number): Observable<Question[]> {
    return this.http.get<Question[]>(
      `${this.baseUrl}/sections/${sectionId}/questions`
    );
  }

  create(
    resourceId: number,
    request: CreateSectionRequest
  ): Observable<Section> {
    return this.http.post<Section>(
      `${this.baseUrl}/resources/${resourceId}/sections`,
      request
    );
  }

  update(
    id: number,
    request: UpdateSectionRequest
  ): Observable<Section> {
    return this.http.put<Section>(
      `${this.baseUrl}/sections/${id}`,
      request
    );
  }
}