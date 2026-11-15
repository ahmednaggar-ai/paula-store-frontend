import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiMessage,
  ContactPayload,
  FaqItem,
  NewsletterPayload,
} from '../models';
import { MOCK_FAQS } from '../data/mock-data';

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);

  submitContact(payload: ContactPayload): Observable<ApiMessage> {
    if (!environment.useMockApi) {
      return this.http.post<ApiMessage>(`${environment.apiUrl}/contact`, payload);
    }
    return of({ message: 'Thanks — we will get back to you shortly.' }).pipe(
      delay(400),
    );
  }

  subscribeNewsletter(payload: NewsletterPayload): Observable<ApiMessage> {
    if (!environment.useMockApi) {
      return this.http.post<ApiMessage>(
        `${environment.apiUrl}/newsletter`,
        payload,
      );
    }
    return of({ message: 'You are on the list.' }).pipe(delay(300));
  }

  getFaqs(): Observable<FaqItem[]> {
    if (!environment.useMockApi) {
      return this.http.get<FaqItem[]>(`${environment.apiUrl}/faqs`);
    }
    return of(MOCK_FAQS).pipe(delay(150));
  }
}
