import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

import {
  Resource,
  CreateResourceRequest,
  CreatedResource,
  UpdateResourceRequest
} from '../models/resource.model';

@Injectable({
  providedIn: 'root'
})
export class ResourceService {
  private http = inject(HttpClient);

  private readonly endpoint =
    `${environment.apiUrl}/api/v1/resources`;

  getAll(): Observable<Resource[]> {
    return this.http.get<Resource[]>(this.endpoint);
  }

  create(request: CreateResourceRequest): Observable<CreatedResource> {
    return this.http.post<CreatedResource>(
      this.endpoint,
      request
    );
  }

  update(
    id: number,
    request: UpdateResourceRequest
  ): Observable<Resource> {
    return this.http.put<Resource>(
      `${this.endpoint}/${id}`,
      request
    );
  }
}