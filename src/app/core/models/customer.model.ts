export interface Customer {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
  lastOrderAt?: string;
}

export interface CustomerDetails extends Customer {
  addresses: Array<{
    label: string;
    line1: string;
    city: string;
    country: string;
  }>;
}
