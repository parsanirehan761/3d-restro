import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  CATEGORIES,
  COMBOS,
  DELIVERY_FEE,
  FREE_DELIVERY_ABOVE,
  PRODUCTS,
  TAX_RATE,
  COUPONS as STATIC_COUPONS,
  type Category,
  type Combo,
  type Product,
} from '@/data/products';
import { isSupabaseConfigured, ORDERS_API_URL, SUPABASE_ANON_KEY } from '@/lib/supabase';

export { DELIVERY_FEE, FREE_DELIVERY_ABOVE, TAX_RATE };

type CouponDefinition = {
  type: 'percent' | 'flat';
  value: number;
  minOrder: number;
  label: string;
  expiresAt?: string | null;
};

interface Offer {
  id: string;
  title: string;
  description: string;
  banner_url: string;
}

export type FulfillmentType = 'dine_in' | 'takeaway' | 'delivery';

function staticCoupons(): Record<string, CouponDefinition> {
  return Object.fromEntries(
    Object.entries(STATIC_COUPONS).map(([code, value]) => [code, value])
  );
}

export interface CartOption {
  id: string;
  label: string;
  price: number;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  image: string;
  unitPrice: number;
  size?: string;
  options: CartOption[];
  qty: number;
}

export interface CouponState {
  code: string;
  discount: number;
  label: string;
}

export interface OrderTotals {
  subtotal: number;
  tax: number;
  deliveryFee: number;
  discount: number;
  total: number;
}

export interface UserProfile {
  name: string;
  mobile: string;
  email: string;
  address: string;
  pincode: string;
}

interface ToastMessage {
  id: number;
  text: string;
}

interface StoreContextValue {
  items: CartItem[];
  wishlist: string[];
  coupon: CouponState | null;
  profile: UserProfile;
  count: number;
  totals: OrderTotals;
  toast: ToastMessage | null;
  notify: (text: string) => void;
  addItem: (item: Omit<CartItem, 'key'>) => void;
  removeItem: (key: string) => void;
  updateQty: (key: string, qty: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  updateProfile: (next: UserProfile) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  products: Product[];
  categories: Category[];
  combos: Combo[];
  coupons: Record<string, CouponDefinition>;
  offers: Offer[];
  catalogError: string | null;
  refreshCatalog: () => Promise<void>;
  fulfillmentType: FulfillmentType;
  tableNumber: number | null;
  setFulfillmentType: (type: FulfillmentType) => void;
  setTableNumber: (table: number | null) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = 'parsani-cart-v1';
const WISHLIST_KEY = 'parsani-wishlist-v1';
const PROFILE_KEY = 'parsani-profile-v1';
const COUPON_KEY = 'parsani-coupon-v1';
const FULFILLMENT_KEY = 'parsani-fulfillment-v1';
const TABLE_KEY = 'parsani-table-v1';

const EMPTY_PROFILE: UserProfile = {
  name: '',
  mobile: '',
  email: '',
  address: '',
  pincode: '',
};

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function itemKey(productId: string, size?: string, options: CartOption[] = []) {
  return `${productId}|${size ?? ''}|${options.map((o) => o.id).sort().join(',')}`;
}

function computeSubtotal(items: CartItem[]): number {
  return items.reduce(
    (sum, it) => sum + (it.unitPrice + it.options.reduce((s, o) => s + o.price, 0)) * it.qty,
    0
  );
}

function resolveCoupon(
  code: string | null,
  subtotal: number,
  definitions: Record<string, CouponDefinition>,
): CouponState | null {
  if (!code) return null;
  const found = definitions[code];
  if (found?.expiresAt && new Date(found.expiresAt).getTime() <= Date.now()) return null;
  if (!found || subtotal < found.minOrder) return null;
  const discount =
    found.type === 'percent' ? Math.round(subtotal * (found.value / 100) * 100) / 100 : found.value;
  return { code, discount, label: found.label };
}

export function computeTotals(
  items: CartItem[],
  coupon: CouponState | null,
  fulfillmentType: FulfillmentType = 'delivery',
): OrderTotals {
  const subtotal = computeSubtotal(items);
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const deliveryFee =
    fulfillmentType !== 'delivery' || subtotal === 0 || subtotal >= FREE_DELIVERY_ABOVE
      ? 0
      : DELIVERY_FEE;
  const discount = coupon?.discount ?? 0;
  const total = Math.max(0, Math.round((subtotal + tax + deliveryFee - discount) * 100) / 100);
  return { subtotal, tax, deliveryFee, discount, total };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => load(CART_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() => load(WISHLIST_KEY, []));
  const [couponCode, setCouponCode] = useState<string | null>(() => load(COUPON_KEY, null));
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>(() =>
    load(FULFILLMENT_KEY, 'delivery')
  );
  const [tableNumber, setTableNumber] = useState<number | null>(() => load(TABLE_KEY, null));
  const [profile, setProfile] = useState<UserProfile>(() => load(PROFILE_KEY, EMPTY_PROFILE));
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(CATEGORIES);
  const [combos, setCombos] = useState<Combo[]>(COMBOS);
  const [coupons, setCoupons] = useState<Record<string, CouponDefinition>>(staticCoupons);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const notify = useCallback((text: string) => {
    setToast({ id: Date.now(), text });
  }, []);

  const refreshCatalog = useCallback(async () => {
    if (!isSupabaseConfigured || !ORDERS_API_URL) return;
    try {
      const response = await fetch(`${ORDERS_API_URL}/catalog`, {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
      });
      const body = (await response.json()) as {
        products?: Array<Record<string, unknown>>;
        categories?: Category[];
        combos?: Array<Record<string, unknown>>;
        coupons?: Array<{
          code: string;
          discount_type: 'percent' | 'flat';
          discount_value: number;
          min_order: number;
          label: string;
          expires_at: string | null;
        }>;
        offers?: Offer[];
        error?: string;
      };
      if (!response.ok) throw new Error(body.error ?? 'Unable to load the live catalog.');
      if (body.products) {
        setProducts(body.products.map((item) => ({
          ...item,
          id: String(item.id),
          category: String(item.category) as Product['category'],
          name: String(item.name),
          description: String(item.description),
          image: String(item.image),
          price: Number(item.price),
          originalPrice: item.original_price == null ? undefined : Number(item.original_price),
          vegetarian: true,
          bestseller: item.bestseller === true,
          newArrival: item.new_arrival === true,
          spicy: item.spicy === true,
          suggested: item.suggested === true,
          sizes: Array.isArray(item.sizes) ? item.sizes as Product['sizes'] : undefined,
        })));
      }
      if (body.categories) setCategories(body.categories);
      if (body.combos) {
        setCombos(body.combos.map((item) => ({
          id: String(item.id),
          name: String(item.name),
          items: String(item.items),
          price: Number(item.price),
          originalPrice: Number(item.original_price),
          image: String(item.image),
          tag: typeof item.tag === 'string' ? item.tag : undefined,
        })));
      }
      if (body.coupons) {
        setCoupons(Object.fromEntries(body.coupons.map((coupon) => [
          coupon.code,
          {
            type: coupon.discount_type,
            value: Number(coupon.discount_value),
            minOrder: Number(coupon.min_order),
            label: coupon.label,
            expiresAt: coupon.expires_at,
          },
        ])));
      }
      if (body.offers) setOffers(body.offers);
      setCatalogError(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to load the live catalog.';
      setCatalogError(message);
      notify(`Live catalog unavailable: ${message}`);
    }
  }, [notify]);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const refresh = () => void refreshCatalog();
    window.addEventListener('parsani:catalog-refresh', refresh);
    return () => window.removeEventListener('parsani:catalog-refresh', refresh);
  }, [refreshCatalog]);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(COUPON_KEY, JSON.stringify(couponCode));
  }, [couponCode]);

  useEffect(() => {
    localStorage.setItem(FULFILLMENT_KEY, JSON.stringify(fulfillmentType));
  }, [fulfillmentType]);

  useEffect(() => {
    localStorage.setItem(TABLE_KEY, JSON.stringify(tableNumber));
  }, [tableNumber]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const addItem = useCallback(
    (item: Omit<CartItem, 'key'>) => {
      const key = itemKey(item.productId, item.size, item.options);
      setItems((prev) => {
        const existing = prev.find((it) => it.key === key);
        if (existing) {
          return prev.map((it) => (it.key === key ? { ...it, qty: it.qty + item.qty } : it));
        }
        return [...prev, { ...item, key }];
      });
      notify(`Added ${item.name} to cart`);
    },
    [notify]
  );

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((it) => it.key !== key));
  }, []);

  const updateQty = useCallback((key: string, qty: number) => {
    setItems((prev) =>
      qty <= 0 ? prev.filter((it) => it.key !== key) : prev.map((it) => (it.key === key ? { ...it, qty } : it))
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCouponCode(null);
  }, []);

  const applyCoupon = useCallback(
    (code: string): { ok: boolean; message: string } => {
      const normalized = code.trim().toUpperCase();
      const found = coupons[normalized];
      if (!found) return { ok: false, message: 'This coupon code does not exist.' };
      if (found.expiresAt && new Date(found.expiresAt).getTime() <= Date.now()) {
        return { ok: false, message: 'This coupon has expired.' };
      }
      const subtotal = computeSubtotal(items);
      if (subtotal < found.minOrder) {
        return { ok: false, message: `Add ₹${Math.ceil(found.minOrder - subtotal)} more to use ${normalized}.` };
      }
      setCouponCode(normalized);
      return { ok: true, message: `Coupon ${normalized} applied — ${found.label}.` };
    },
    [coupons, items]
  );

  const removeCoupon = useCallback(() => setCouponCode(null), []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        notify(exists ? 'Removed from wishlist' : 'Saved to wishlist');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [notify]
  );

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const updateProfile = useCallback(
    (next: UserProfile) => {
      setProfile(next);
      notify('Delivery profile saved');
    },
    [notify]
  );

  const subtotal = useMemo(() => computeSubtotal(items), [items]);
  const coupon = useMemo(() => resolveCoupon(couponCode, subtotal, coupons), [couponCode, coupons, subtotal]);
  const count = useMemo(() => items.reduce((sum, it) => sum + it.qty, 0), [items]);
  const totals = useMemo(
    () => computeTotals(items, coupon, fulfillmentType),
    [items, coupon, fulfillmentType]
  );

  const value = useMemo(
    () => ({
      items,
      wishlist,
      coupon,
      profile,
      count,
      totals,
      toast,
      notify,
      addItem,
      removeItem,
      updateQty,
      clearCart,
      applyCoupon,
      removeCoupon,
      toggleWishlist,
      isWishlisted,
      updateProfile,
      cartOpen,
      setCartOpen,
      products,
      categories,
      combos,
      coupons,
      offers,
      catalogError,
      refreshCatalog,
      fulfillmentType,
      tableNumber,
      setFulfillmentType,
      setTableNumber,
    }),
    [
      items,
      wishlist,
      coupon,
      profile,
      count,
      totals,
      toast,
      notify,
      addItem,
      removeItem,
      updateQty,
      clearCart,
      applyCoupon,
      removeCoupon,
      toggleWishlist,
      isWishlisted,
      updateProfile,
      cartOpen,
      products,
      categories,
      combos,
      coupons,
      offers,
      catalogError,
      refreshCatalog,
      fulfillmentType,
      tableNumber,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}
