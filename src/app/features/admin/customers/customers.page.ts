import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { debounceTime } from 'rxjs';
import { Customer } from '../../../core/models';
import { CustomerService } from '../../../core/services/customer.service';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';

@Component({
  selector: 'app-customers-page',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe, DatePipe, LoadingState],
  templateUrl: './customers.page.html',
  styleUrl: './customers.page.scss',
})
export class CustomersPage implements OnInit {
  private readonly customerService = inject(CustomerService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(true);
  readonly customers = signal<Customer[]>([]);
  readonly search = this.fb.nonNullable.control('');

  ngOnInit(): void {
    this.load();
    this.search.valueChanges.pipe(debounceTime(250)).subscribe(() => this.load());
  }

  load(): void {
    this.loading.set(true);
    this.customerService.getCustomers(this.search.value).subscribe({
      next: (customers) => {
        this.customers.set(customers);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
