import { createClient } from '@shop/http-client';

export interface Product {
  id: string;
  title: string;
  description: string;
  priceCents: number;
  status: 'active' | 'archived';
  sellerRating: number;
  createdAt: string;
}

export interface Order {
  id: string;
  userId: string;
  items: { productId: string; qty: number; priceCents: number }[];
  status: 'pending' | 'paid';
  createdAt: string;
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

export interface ListProductsParams {
  status?: Product['status'];
  cursor?: string;
  limit?: number;
}

export interface CreateOrderInput {
  items: { productId: string; qty: number }[];
}

const CURRENT_USER_ID = '65f000000000000000000001';

const http = createClient({ baseUrl: '/api' });
const asCurrentUser = { headers: { 'x-user-id': CURRENT_USER_ID } };

export const api = {
  listProducts: (params: ListProductsParams = {}) =>
    http.get<Page<Product>>(`/products${toQueryString({ ...params })}`),
  getProduct: (id: string) => http.get<Product>(`/products/${encodeURIComponent(id)}`),
  listOrders: () => http.get<Page<Order>>('/orders', asCurrentUser),
  createOrder: (input: CreateOrderInput) => http.post<Order>('/orders', input, asCurrentUser),
};

function toQueryString(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      search.set(key, String(value));
    }
  }
  const query = search.toString();
  return query ? `?${query}` : '';
}
