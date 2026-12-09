import { ORDERS_API_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from '@/lib/supabase';
import type { AdminStats, OrderRecord } from '@/lib/orders';

export interface AdminProduct {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  original_price?: number | null;
  image: string;
  bestseller: boolean;
  new_arrival: boolean;
  spicy: boolean;
  in_stock: boolean;
  sizes?: string[] | null;
}

export interface AdminCoupon {
  code: string;
  discount_type: 'percent' | 'flat';
  discount_value: number;
  min_order: number;
  label: string;
  expires_at: string | null;
  enabled: boolean;
}

export interface AdminOffer {
  id: string;
  title: string;
  description: string;
  banner_url: string;
  enabled: boolean;
  starts_at: string | null;
  ends_at: string | null;
}

async function adminRequest<T>(key: string, path: string, init?: RequestInit): Promise<T> {
  if (!isSupabaseConfigured || !ORDERS_API_URL) {
    throw new Error('Supabase is not configured for admin actions.');
  }
  const response = await fetch(`${ORDERS_API_URL}/${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'X-Admin-Key': key,
      ...init?.headers,
    },
  });
  const body = (await response.json()) as T & { error?: string };
  if (!response.ok) throw new Error(body.error ?? 'Admin request failed.');
  return body;
}

export async function fetchAdminData(key: string) {
  const [orders, stats, products, coupons, offers] = await Promise.all([
    adminRequest<{ orders: OrderRecord[] }>(key, 'admin/orders'),
    adminRequest<Omit<AdminStats, 'source'>>(key, 'admin/stats'),
    adminRequest<{ products: AdminProduct[] }>(key, 'admin/products'),
    adminRequest<{ coupons: AdminCoupon[] }>(key, 'admin/coupons'),
    adminRequest<{ offers: AdminOffer[] }>(key, 'admin/offers'),
  ]);
  return {
    orders: orders.orders,
    stats: { ...stats, source: 'remote' as const },
    products: products.products,
    coupons: coupons.coupons,
    offers: offers.offers,
  };
}

export async function saveAdminProduct(key: string, product: Omit<AdminProduct, 'id'> & { id?: string }) {
  const isEditing = Boolean(product.id);
  return adminRequest<{ product: AdminProduct }>(
    key,
    isEditing ? `admin/products/${encodeURIComponent(product.id!)}` : 'admin/products',
    { method: isEditing ? 'PUT' : 'POST', body: JSON.stringify(product) },
  );
}

export async function deleteAdminProduct(key: string, id: string) {
  return adminRequest<{ deleted: boolean }>(key, `admin/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function saveAdminCoupon(key: string, coupon: Omit<AdminCoupon, 'enabled'> & { enabled?: boolean }) {
  return adminRequest<{ coupon: AdminCoupon }>(key, 'admin/coupons', {
    method: 'POST',
    body: JSON.stringify(coupon),
  });
}

export async function setAdminCouponEnabled(key: string, code: string, enabled: boolean) {
  return adminRequest<{ coupon: AdminCoupon }>(key, `admin/coupons/${encodeURIComponent(code)}`, {
    method: 'PUT',
    body: JSON.stringify({ enabled }),
  });
}

export async function saveAdminOffer(key: string, offer: Omit<AdminOffer, 'id' | 'enabled'> & { enabled?: boolean }) {
  return adminRequest<{ offer: AdminOffer }>(key, 'admin/offers', {
    method: 'POST',
    body: JSON.stringify(offer),
  });
}

export async function updateAdminOffer(
  key: string,
  id: string,
  values: Partial<Pick<AdminOffer, 'title' | 'description' | 'enabled' | 'banner_url'>>,
) {
  return adminRequest<{ offer: AdminOffer }>(key, `admin/offers/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(values),
  });
}
