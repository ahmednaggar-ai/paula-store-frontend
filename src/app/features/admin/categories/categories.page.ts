import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Toast } from 'primeng/toast';
import { Category } from '../../../core/models';
import { CategoryService } from '../../../core/services/category.service';
import { UploadService } from '../../../core/services/upload.service';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';

@Component({
  selector: 'app-categories-page',
  imports: [ReactiveFormsModule, RouterLink, ConfirmDialog, Toast, LoadingState],
  providers: [ConfirmationService, MessageService],
  templateUrl: './categories.page.html',
  styleUrl: './categories.page.scss',
})
export class CategoriesPage implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly uploadService = inject(UploadService);
  private readonly fb = inject(FormBuilder);
  private readonly confirmation = inject(ConfirmationService);
  private readonly messages = inject(MessageService);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly uploadingImage = signal(false);
  readonly categories = signal<Category[]>([]);
  readonly editingId = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    description: ['', Validators.required],
    image: ['', Validators.required],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.categoryService.getCategories().subscribe({
      next: (categories) => {
        this.categories.set(categories);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  edit(category: Category): void {
    this.editingId.set(category.id);
    this.form.setValue({
      name: category.name,
      description: category.description,
      image: category.image,
    });
  }

  resetForm(): void {
    this.editingId.set(null);
    this.form.reset({ name: '', description: '', image: '' });
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file || this.uploadingImage()) return;

    this.uploadingImage.set(true);
    this.uploadService
      .uploadImages([file], { type: 'category', folder: 'categories' })
      .subscribe({
        next: (uploaded) => {
          const url = uploaded[0]?.url;
          if (url) {
            this.form.controls.image.setValue(url);
          }
          this.uploadingImage.set(false);
        },
        error: (err: Error) => {
          this.uploadingImage.set(false);
          this.messages.add({
            severity: 'error',
            summary: 'Upload failed',
            detail: err.message,
          });
        },
      });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const payload = this.form.getRawValue();
    const id = this.editingId();
    const request$ = id
      ? this.categoryService.updateCategory(id, payload)
      : this.categoryService.createCategory(payload);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.resetForm();
        this.load();
        this.messages.add({
          severity: 'success',
          summary: id ? 'Category updated' : 'Category created',
        });
      },
      error: (err: Error) => {
        this.saving.set(false);
        this.messages.add({ severity: 'error', summary: err.message });
      },
    });
  }

  confirmDelete(category: Category): void {
    this.confirmation.confirm({
      message: `Delete category “${category.name}”?`,
      header: 'Confirm delete',
      accept: () => {
        this.categoryService.deleteCategory(category.id).subscribe({
          next: () => {
            this.load();
            this.messages.add({ severity: 'success', summary: 'Category deleted' });
          },
        });
      },
    });
  }
}
