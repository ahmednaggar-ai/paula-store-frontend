import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MOCK_CUSTOMERS } from '../data/mock-data';
import { Customer, CustomerDetails } from '../models';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/customers`;
  private customers: Customer[] = structuredClone(MOCK_CUSTOMERS);

  getCustomers(search = ''): Observable<Customer[]> {
    if (!environment.useMockApi) {
      return this.http.get<Customer[]>(this.baseUrl, {
        params: search ? { search } : {},
      });
    }

    let data = [...this.customers];
    if (search) {
      const q = search.toLowerCase();
      data = data.filter(
        (c) =>
          c.fullName.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q),
      );
    }
    return of(data).pipe(delay(200));
  }

  getCustomerById(id: string): Observable<CustomerDetails> {
    if (!environment.useMockApi) {
      return this.http.get<CustomerDetails>(`${this.baseUrl}/${id}`);
    }

    const customer = this.customers.find((c) => c.id === id);
    if (!customer) {
      return throwError(() => new Error('Customer not found'));
    }

    const details: CustomerDetails = {
      ...customer,
      addresses: [
        {
          label: 'Primary',
          line1: 'Address on file',
          city: '—',
          country: '—',
        },
      ],
    };
    return of(details).pipe(delay(200));
  }
}
