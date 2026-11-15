import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Toast } from 'primeng/toast';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-settings-page',
  imports: [ReactiveFormsModule, Toast],
  providers: [MessageService],
  templateUrl: './settings.page.html',
  styleUrl: './settings.page.scss',
})
export class SettingsPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly messages = inject(MessageService);

  readonly user = this.auth.user;
  readonly saved = signal(false);
  readonly env = environment;

  readonly form = this.fb.nonNullable.group({
    storeName: ['PAULA', Validators.required],
    supportEmail: ['hello@paula.store', [Validators.required, Validators.email]],
    freeShippingThreshold: [150, [Validators.required, Validators.min(0)]],
    lowStockThreshold: [10, [Validators.required, Validators.min(1)]],
  });

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saved.set(true);
    this.messages.add({
      severity: 'info',
      summary: 'Local settings only',
      detail: 'Persist these via the backend settings API when available.',
    });
  }
}
