import { isSupabaseConfigured, ORDERS_API_URL, SUPABASE_ANON_KEY } from '@/lib/supabase';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered';

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  'pending',
  'confirmed',
  'preparing',
  'ready',
  'out_for_delivery',
  'delivered',
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Order Placed',
  confirmed: 'Confirmed',
  preparing: 'Preparing in Kitchen',
  ready: 'Packed & Ready',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
};

export interface OrderItemRecord {
  id: string;
  name: string;
  price: number;
  qty: number;
  size?: string;
  options?: string[];
  image?: string;
}

export interface OrderRecord {
  id?: string;
  order_code: string;
  customer_name: string;
  mobile: string;
  email?: string | null;
  address: string;
  pincode: string;
  instructions?: string | null;
  items: OrderItemRecord[];
  subtotal: number;
  tax: number;
  delivery_fee: number;
  discount: number;
  coupon_code?: string | null;
  total: number;
  payment_method: 'cod' | 'upi';
  payment_status?: 'pending' | 'paid' | 'failed' | 'refunded';
  fulfillment_type?: 'dine_in' | 'takeaway' | 'delivery';
  table_number?: number | null;
  status: OrderStatus;
  created_at: string;
}

export interface AdminStats {
  daily: number;
  monthly: number;
  lifetime: number;
  orderCount: number;
  byStatus: Record<string, number>;
  bestSelling: { name: string; count: number }[];
  source: 'remote' | 'local';
}

const LOCAL_ORDERS_KEY = 'parsani-orders-v1';

const SEED_DEMO_ORDERS: OrderRecord[] = [
  {
    id: 'demo-1',
    order_code: 'PF-4F2A9B',
    customer_name: 'Aarav Mehta',
    mobile: '9876543211',
    email: 'aarav@example.com',
    address: '402, Emerald Residency, Satellite Road, Parsani',
    pincode: '380001',
    instructions: 'Extra mint mayo sachets please',
    items: [
      { id: 'b6', name: 'Paneer Tikka Burger', price: 149, qty: 2, options: ['Extra Molten Cheese'] },
      { id: 'f2', name: 'Peri Peri Fries', price: 99, qty: 1 },
      { id: 'c3', name: 'Oreo Cold Coffee', price: 139, qty: 1 },
    ],
    subtotal: 596,
    tax: 29.8,
    delivery_fee: 0,
    discount: 59.6,
    coupon_code: 'PARSANI10',
    total: 566.2,
    payment_method: 'upi',
    status: 'preparing',
    created_at: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-2',
    order_code: 'PF-8C19E4',
    customer_name: 'Diya Patel',
    mobile: '9825011223',
    email: 'diya@example.com',
    address: '14, Lotus Park Society, Station Road, Parsani',
    pincode: '380001',
    items: [
      { id: 'p5', name: 'Paneer Tikka Pizza', price: 269, qty: 1, size: 'Medium' },
      { id: 'f8', name: 'Cheese Garlic Bread', price: 129, qty: 1 },
      { id: 'd10', name: 'Sprite Mojito', price: 89, qty: 2 },
    ],
    subtotal: 576,
    tax: 28.8,
    delivery_fee: 0,
    discount: 50,
    coupon_code: 'WELCOME50',
    total: 554.8,
    payment_method: 'cod',
    status: 'out_for_delivery',
    created_at: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-3',
    order_code: 'PF-7A3D11',
    customer_name: 'Rohan Shah',
    mobile: '9909044556',
    address: 'Shop 5, Tech Square Plaza, Parsani',
    pincode: '380002',
    items: [
      { id: 'b12', name: 'Premium Loaded Veg Burger', price: 189, qty: 1 },
      { id: 'c1', name: 'Classic Cold Coffee', price: 99, qty: 1 },
    ],
    subtotal: 288,
    tax: 14.4,
    delivery_fee: 30,
    discount: 0,
    total: 332.4,
    payment_method: 'upi',
    status: 'delivered',
    created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
  },
];

function loadLocalOrders(): OrderRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(SEED_DEMO_ORDERS));
      return SEED_DEMO_ORDERS;
    }
    const parsed = JSON.parse(raw) as OrderRecord[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_DEMO_ORDERS;
  } catch {
    return SEED_DEMO_ORDERS;
  }
}

function saveLocalOrders(orders: OrderRecord[]) {
  try {
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // ignore quota errors
  }
}

function upsertLocalOrder(order: OrderRecord) {
  const existing = loadLocalOrders().filter((o) => o.order_code !== order.order_code);
  saveLocalOrders([order, ...existing]);
}

function generateOrderCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const random = new Uint8Array(12);
  crypto.getRandomValues(random);
  let suffix = '';
  for (const byte of random) {
    suffix += chars[byte % chars.length];
  }
  return `PF-${suffix}`;
}

export function getLocalOrderHistory(): OrderRecord[] {
  return loadLocalOrders();
}

export async function placeOrder(
  input: Omit<OrderRecord, 'id' | 'order_code' | 'status' | 'created_at'>
): Promise<{ order: OrderRecord; persistedRemote: boolean }> {
  const code = generateOrderCode();
  const localRecord: OrderRecord = {
    ...input,
    order_code: code,
    status: 'pending',
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && ORDERS_API_URL) {
    try {
      const response = await fetch(`${ORDERS_API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify(input),
      });
      const result = (await response.json()) as { order?: OrderRecord; error?: string };
      if (!response.ok) throw new Error(result.error ?? 'Unable to save the order.');
      if (!result.order) throw new Error('The database did not return the saved order.');
      const remoteOrder = result.order;
      upsertLocalOrder(remoteOrder);
      return { order: remoteOrder, persistedRemote: true };
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Unable to save the order.');
    }
  }

  upsertLocalOrder(localRecord);
  return { order: localRecord, persistedRemote: false };
}

export async function trackOrder(rawCode: string): Promise<{ order?: OrderRecord; error?: string }> {
  const code = rawCode.trim().toUpperCase();
  if (!/^PF-[A-Z0-9]{6,12}$/.test(code)) {
    return { error: 'Enter a valid order code (e.g. PF-4F2A9B).' };
  }

  if (isSupabaseConfigured && ORDERS_API_URL) {
    try {
      const res = await fetch(`${ORDERS_API_URL}/track?code=${encodeURIComponent(code)}`, {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
      });
      const body = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok) return { error: body.error ?? 'Unable to find that order.' };
      if (body.order) return { order: body.order };
      return { error: 'The tracking service returned no order.' };
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Unable to reach the order tracking service.' };
    }
  }

  const local = loadLocalOrders().find((o) => o.order_code.toUpperCase() === code);
  if (local) return { order: local };

  return { error: 'No order found with that code. Check your confirmation receipt or try PF-4F2A9B.' };
}

export async function fetchWaiterOrder(
  adminKey: string,
  orderCode: string
): Promise<{ order?: OrderRecord; error?: string }> {
  if (!isSupabaseConfigured || !ORDERS_API_URL) {
    return { error: 'Supabase is not configured for waiter order lookup.' };
  }
  try {
    const response = await fetch(
      `${ORDERS_API_URL}/admin/orders/${encodeURIComponent(orderCode.trim().toUpperCase())}`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'X-Admin-Key': adminKey,
        },
      }
    );
    const body = (await response.json()) as { order?: OrderRecord; error?: string };
    if (!response.ok) return { error: body.error ?? 'Unable to load this order.' };
    return { order: body.order };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Unable to load this order.' };
  }
}

export async function sendContactMessage(input: {
  name: string;
  email: string;
  phone: string;
  message: string;
}): Promise<{ error?: string }> {
  if (!isSupabaseConfigured || !ORDERS_API_URL) {
    return { error: 'Contact messaging is unavailable until Supabase is configured.' };
  }
  try {
    const response = await fetch(`${ORDERS_API_URL}/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify(input),
    });
    const body = (await response.json()) as { error?: string };
    if (!response.ok) return { error: body.error ?? 'Unable to send your message.' };
    return {};
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Unable to send your message.' };
  }
}

export async function adminLogin(key: string): Promise<{ ok: boolean; error?: string; mode: 'remote' | 'local' }> {
  const trimmed = key.trim();
  if (!trimmed) return { ok: false, error: 'Please enter the admin passphrase.', mode: 'local' };

  if (!isSupabaseConfigured || !ORDERS_API_URL) {
    return { ok: false, error: 'Admin access requires the configured Supabase project.', mode: 'local' };
  }
  try {
    const res = await fetch(`${ORDERS_API_URL}/admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({ key: trimmed }),
    });
    if (res.ok) return { ok: true, mode: 'remote' };
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    return { ok: false, error: body.error ?? 'Incorrect admin key.', mode: 'remote' };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Admin login could not reach Supabase.',
      mode: 'remote',
    };
  }
}

function computeStats(orders: OrderRecord[], source: 'remote' | 'local'): AdminStats {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  let daily = 0;
  let monthly = 0;
  let lifetime = 0;
  const productCounts: Record<string, { name: string; count: number }> = {};
  const byStatus: Record<string, number> = {};

  for (const o of orders) {
    const t = Number(o.total) || 0;
    const created = new Date(o.created_at).getTime();
    if (created >= startOfDay) daily += t;
    if (created >= startOfMonth) monthly += t;
    lifetime += t;
    byStatus[o.status] = (byStatus[o.status] ?? 0) + 1;
    for (const it of Array.isArray(o.items) ? o.items : []) {
      const name = it?.name ?? 'Unknown';
      const key = it?.id ?? name;
      productCounts[key] = {
        name,
        count: (productCounts[key]?.count ?? 0) + (Number(it?.qty) || 0),
      };
    }
  }

  const bestSelling = Object.values(productCounts)
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return {
    daily,
    monthly,
    lifetime,
    orderCount: orders.length,
    byStatus,
    bestSelling,
    source,
  };
}

export async function fetchAdminOrders(adminKey: string): Promise<{ orders: OrderRecord[]; stats: AdminStats }> {
  if (isSupabaseConfigured && ORDERS_API_URL) {
    try {
      const [ordersRes, statsRes] = await Promise.all([
        fetch(`${ORDERS_API_URL}/admin/orders`, {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
            'X-Admin-Key': adminKey,
          },
        }),
        fetch(`${ORDERS_API_URL}/admin/stats`, {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
            'X-Admin-Key': adminKey,
          },
        }),
      ]);
      if (ordersRes.ok && statsRes.ok) {
        const ordersData = (await ordersRes.json()) as { orders: OrderRecord[] };
        const statsData = (await statsRes.json()) as Omit<AdminStats, 'source'>;
        return {
          orders: ordersData.orders ?? [],
          stats: { ...statsData, source: 'remote' },
        };
      }
    } catch {
      // fall through to local
    }
  }

  const orders = loadLocalOrders().sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
  return { orders, stats: computeStats(orders, 'local') };
}

export async function updateOrderStatus(
  adminKey: string,
  orderCode: string,
  status: OrderStatus
): Promise<{ order?: OrderRecord; error?: string }> {
  if (isSupabaseConfigured && ORDERS_API_URL) {
    try {
      const res = await fetch(`${ORDERS_API_URL}/admin/orders/${encodeURIComponent(orderCode)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'X-Admin-Key': adminKey,
        },
        body: JSON.stringify({ status }),
      });
      const body = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok) return { error: body.error ?? 'Failed to update order status.' };
      if (!body.order) return { error: 'The server did not return the updated order.' };
      upsertLocalOrder(body.order);
      return { order: body.order };
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Failed to update order status.' };
    }
  }

  const all = loadLocalOrders();
  const target = all.find((o) => o.order_code === orderCode);
  if (!target) return { error: 'Order not found.' };
  const updated: OrderRecord = { ...target, status };
  saveLocalOrders(all.map((o) => (o.order_code === orderCode ? updated : o)));
  return { order: updated };
}
