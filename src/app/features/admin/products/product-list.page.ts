import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { TableModule } from 'primeng/table';
import { Toast } from 'primeng/toast';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { debounceTime } from 'rxjs';
import { Category, Product } from '../../../core/models';
import { CategoryService } from '../../../core/services/category.service';
import { ProductService } from '../../../core/services/product.service';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';
import { PricePipe } from '../../../shared/pipes/price.pipe';

@Component({
  selector: 'app-product-list-page',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    CurrencyPipe,
    PricePipe,
    TableModule,
    ConfirmDialog,
    Toast,
    ToggleSwitch,
    LoadingState,
  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './product-list.page.html',
  styleUrl: './product-list.page.scss',
})
export class ProductListPage implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly messages = inject(MessageService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(true);
  readonly products = signal<Product[]>([]);
  readonly categories = signal<Category[]>([]);

  readonly filters = this.fb.nonNullable.group({
    search: [''],
    categoryId: [''],
  });

  ngOnInit(): void {
    this.categoryService.getCategories().subscribe((categories) => {
      this.categories.set(categories);
    });
    this.load();
    this.filters.valueChanges.pipe(debounceTime(250)).subscribe(() => this.load());
  }

  load(): void {
    this.loading.set(true);
    const { search, categoryId } = this.filters.getRawValue();
    this.productService
      .getProducts({
        search: search || undefined,
        categoryId: categoryId || undefined,
      })
      .subscribe({
        next: (res) => {
          this.products.set(res.data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  toggleVisibility(product: Product): void {
    this.productService.toggleVisibility(product.id).subscribe({
      next: (updated) => {
        this.products.update((list) =>
          list.map((p) => (p.id === updated.id ? updated : p)),
        );
        this.messages.add({
          severity: 'success',
          summary: 'Visibility updated',
          detail: updated.visible ? 'Product is visible' : 'Product is hidden',
        });
      },
    });
  }

  confirmDelete(product: Product): void {
    this.confirmation.confirm({
      message: `Delete “${product.name}”? This cannot be undone in the admin UI.`,
      header: 'Confirm delete',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.productService.deleteProduct(product.id).subscribe({
          next: () => {
            this.products.update((list) => list.filter((p) => p.id !== product.id));
            this.messages.add({
              severity: 'success',
              summary: 'Deleted',
              detail: product.name,
            });
          },
        });
      },
    });
  }
}
