import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

import {
  EnrollSectionRequest,
  EnrollmentResult
} from '../models/resource.model';

@Injectable({
  providedIn: 'root'
})
export class EnrollmentService {
  private http = inject(HttpClient);

  private readonly endpoint =
    `${environment.apiUrl}/api/v1/enrollments`;

  enroll(request: EnrollSectionRequest): Observable<EnrollmentResult> {
    return this.http.post<EnrollmentResult>(
      this.endpoint,
      request
    );
  }
}