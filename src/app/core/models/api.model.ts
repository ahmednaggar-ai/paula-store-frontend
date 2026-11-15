import type { Product } from './product.model';

export interface ApiListResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

/** GET /api/products/:id/related */
export interface RelatedProductsResponse {
  productId: string;
  data: Product[];
  total: number;
}

export interface ApiMessage {
  message: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface NewsletterPayload {
  email: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}
