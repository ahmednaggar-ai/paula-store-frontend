export interface CartItem {
  id: string;
  productId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  discountPercent: number;
  size: string;
  color: string;
  colorHex: string;
  quantity: number;
  maxStock: number;
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}
