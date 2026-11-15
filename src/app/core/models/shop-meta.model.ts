import { ProductSize } from './product.model';
import { StorefrontCategory } from './storefront-bootstrap.model';

export interface ShopSortOption {
  label: string;
  value: 'newest' | 'price-asc' | 'price-desc' | 'name-asc';
}

export interface ShopPriceFilterMeta {
  min: number;
  max: number;
  step: number;
  currency: string;
}

export interface ShopFiltersMeta {
  sizes: ProductSize[];
  price: ShopPriceFilterMeta;
  sortOptions: ShopSortOption[];
}

export interface ShopMetaResponse {
  categories: StorefrontCategory[];
  filters: ShopFiltersMeta;
}
