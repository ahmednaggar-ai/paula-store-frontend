export type ProductSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL' | 'One Size';
export type ProductStatus = 'active' | 'draft' | 'archived';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  price: number;
  discountPercent: number;
  categoryId: string;
  categorySlug: string;
  images: string[];
  sizes: ProductSize[];
  colors: ProductColor[];
  stock: number;
  sku: string;
  featured: boolean;
  bestSeller: boolean;
  isNew: boolean;
  visible: boolean;
  status: ProductStatus;
  specs: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface ProductFilters {
  search?: string;
  categoryId?: string;
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  sizes?: ProductSize[];
  colors?: string[];
  sort?: 'newest' | 'price-asc' | 'price-desc' | 'name-asc';
  featured?: boolean;
  bestSeller?: boolean;
  isNew?: boolean;
  visibleOnly?: boolean;
  status?: ProductStatus;
}

export interface ProductPayload {
  name: string;
  description: string;
  shortDescription: string;
  price: number;
  discountPercent: number;
  categoryId: string;
  images: string[];
  sizes: ProductSize[];
  colors: ProductColor[];
  stock: number;
  sku: string;
  featured: boolean;
  bestSeller: boolean;
  isNew: boolean;
  visible: boolean;
  status: ProductStatus;
  specs: Record<string, string>;
}
