import { Component, OnInit, inject, signal } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Toast } from 'primeng/toast';
import {
  Category,
  ProductPayload,
  ProductSize,
  ProductStatus,
} from '../../../core/models';
import { CategoryService } from '../../../core/services/category.service';
import { ProductService } from '../../../core/services/product.service';
import { UploadService } from '../../../core/services/upload.service';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';

@Component({
  selector: 'app-product-form-page',
  imports: [ReactiveFormsModule, RouterLink, Toast, LoadingState],
  providers: [MessageService],
  templateUrl: './product-form.page.html',
  styleUrl: './product-form.page.scss',
})
export class ProductFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly uploadService = inject(UploadService);
  private readonly messages = inject(MessageService);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly uploadingImages = signal(false);
  readonly maxImages = UploadService.maxImages;
  readonly isEdit = signal(false);
  readonly productId = signal<string | null>(null);
  readonly categories = signal<Category[]>([]);
  readonly sizeOptions: ProductSize[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'];
  readonly statusOptions: ProductStatus[] = ['active', 'draft', 'archived'];

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    shortDescription: ['', Validators.required],
    description: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
    discountPercent: [0, [Validators.min(0), Validators.max(90)]],
    categoryId: ['', Validators.required],
    sku: ['', Validators.required],
    stock: [0, [Validators.required, Validators.min(0)]],
    status: ['active' as ProductStatus, Validators.required],
    featured: [false],
    bestSeller: [false],
    isNew: [false],
    visible: [true],
    sizes: this.fb.nonNullable.control<ProductSize[]>([], Validators.required),
    colors: this.fb.array([this.createColorGroup()]),
    images: this.fb.array([this.fb.nonNullable.control('', Validators.required)]),
    specsMaterial: [''],
    specsFit: [''],
    specsCare: [''],
  });

  get colors(): FormArray {
    return this.form.controls.colors;
  }

  get images(): FormArray {
    return this.form.controls.images;
  }

  ngOnInit(): void {
    this.categoryService.getCategories().subscribe((categories) => {
      this.categories.set(categories);
      if (!this.form.controls.categoryId.value && categories[0]) {
        this.form.controls.categoryId.setValue(categories[0].id);
      }
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.productId.set(id);
      this.productService.getProductById(id).subscribe({
        next: (product) => {
          this.colors.clear();
          product.colors.forEach((color) =>
            this.colors.push(
              this.fb.nonNullable.group({
                name: [color.name, Validators.required],
                hex: [color.hex, Validators.required],
              }),
            ),
          );
          this.images.clear();
          product.images.forEach((image) =>
            this.images.push(this.fb.nonNullable.control(image, Validators.required)),
          );
          this.form.patchValue({
            name: product.name,
            shortDescription: product.shortDescription,
            description: product.description,
            price: product.price,
            discountPercent: product.discountPercent,
            categoryId: product.categoryId,
            sku: product.sku,
            stock: product.stock,
            status: product.status,
            featured: product.featured,
            bestSeller: product.bestSeller,
            isNew: product.isNew,
            visible: product.visible,
            sizes: product.sizes,
            specsMaterial: product.specs['Material'] ?? '',
            specsFit: product.specs['Fit'] ?? '',
            specsCare: product.specs['Care'] ?? '',
          });
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          void this.router.navigate(['/admin/products']);
        },
      });
    } else {
      this.loading.set(false);
    }
  }

  createColorGroup() {
    return this.fb.nonNullable.group({
      name: ['Black', Validators.required],
      hex: ['#0A0A0A', Validators.required],
    });
  }

  addColor(): void {
    this.colors.push(this.createColorGroup());
  }

  removeColor(index: number): void {
    if (this.colors.length > 1) {
      this.colors.removeAt(index);
    }
  }

  addImage(): void {
    if (this.images.length >= this.maxImages) {
      this.messages.add({
        severity: 'warn',
        summary: 'Image limit',
        detail: `A product can have at most ${this.maxImages} images.`,
      });
      return;
    }
    this.images.push(this.fb.nonNullable.control('', Validators.required));
  }

  removeImage(index: number): void {
    if (this.images.length > 1) {
      this.images.removeAt(index);
    }
  }

  onImageFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = '';
    if (!files.length || this.uploadingImages()) return;

    const room = this.maxImages - this.filledImageCount();
    if (room <= 0) {
      this.messages.add({
        severity: 'warn',
        summary: 'Image limit',
        detail: `A product can have at most ${this.maxImages} images.`,
      });
      return;
    }

    const batch = files.slice(0, room);
    if (files.length > batch.length) {
      this.messages.add({
        severity: 'warn',
        summary: 'Image limit',
        detail: `Only ${this.maxImages} images are allowed. Extra files were skipped.`,
      });
    }

    this.uploadingImages.set(true);
    this.uploadService
      .uploadImages(batch, { type: 'product', folder: 'products' })
      .subscribe({
        next: (uploaded) => {
          this.applyImageUrls(uploaded.map((item) => item.url));
          this.uploadingImages.set(false);
        },
        error: (err: Error) => {
          this.uploadingImages.set(false);
          this.messages.add({
            severity: 'error',
            summary: 'Upload failed',
            detail: err.message,
          });
        },
      });
  }

  filledSlots(): boolean {
    return this.filledImageCount() >= this.maxImages;
  }

  private filledImageCount(): number {
    return this.images.controls.filter((control) => !!control.value).length;
  }

  private applyImageUrls(urls: string[]): void {
    for (const url of urls) {
      if (this.filledImageCount() >= this.maxImages) break;
      const emptyIndex = this.images.controls.findIndex((control) => !control.value);
      if (emptyIndex >= 0) {
        this.images.at(emptyIndex).setValue(url);
      } else if (this.images.length < this.maxImages) {
        this.images.push(this.fb.nonNullable.control(url, Validators.required));
      }
    }
  }

  toggleSize(size: ProductSize): void {
    const current = this.form.controls.sizes.value;
    const next = current.includes(size)
      ? current.filter((s) => s !== size)
      : [...current, size];
    this.form.controls.sizes.setValue(next);
  }

  submit(): void {
    if (this.form.invalid || !this.form.controls.sizes.value.length) {
      this.form.markAllAsTouched();
      this.messages.add({
        severity: 'warn',
        summary: 'Incomplete form',
        detail: 'Fill required fields and select at least one size.',
      });
      return;
    }

    const value = this.form.getRawValue();
    const payload: ProductPayload = {
      name: value.name,
      shortDescription: value.shortDescription,
      description: value.description,
      price: Number(value.price),
      discountPercent: Number(value.discountPercent),
      categoryId: value.categoryId,
      sku: value.sku,
      stock: Number(value.stock),
      status: value.status,
      featured: value.featured,
      bestSeller: value.bestSeller,
      isNew: value.isNew,
      visible: value.visible,
      sizes: value.sizes,
      colors: value.colors,
      images: value.images.filter(Boolean),
      specs: {
        Material: value.specsMaterial,
        Fit: value.specsFit,
        Care: value.specsCare,
      },
    };

    this.saving.set(true);
    const request$ = this.isEdit()
      ? this.productService.updateProduct(this.productId()!, payload)
      : this.productService.createProduct(payload);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.messages.add({
          severity: 'success',
          summary: this.isEdit() ? 'Product updated' : 'Product created',
        });
        void this.router.navigate(['/admin/products']);
      },
      error: (err: Error) => {
        this.saving.set(false);
        this.messages.add({
          severity: 'error',
          summary: 'Save failed',
          detail: err.message,
        });
      },
    });
  }
}
