import { useState } from 'react';
import { ImagePlus, LogOut, Pencil, Plus, RefreshCw, Save, Trash2 } from 'lucide-react';
import { CATEGORIES } from '@/data/products';
import { adminLogin, ORDER_STATUS_FLOW, ORDER_STATUS_LABELS, updateOrderStatus, type OrderRecord, type OrderStatus } from '@/lib/orders';
import {
  deleteAdminProduct,
  fetchAdminData,
  saveAdminCoupon,
  saveAdminOffer,
  saveAdminProduct,
  setAdminCouponEnabled,
  updateAdminOffer,
  type AdminCoupon,
  type AdminOffer,
  type AdminProduct,
} from '@/lib/admin';
import { isSupabaseConfigured } from '@/lib/supabase';
import { formatINR } from '@/store/StoreContext';

type Tab = 'orders' | 'products' | 'offers' | 'coupons';
type ProductDraft = Omit<AdminProduct, 'id'> & { id?: string };
type CouponDraft = {
  code: string;
  discount_type: 'percent' | 'flat';
  discount_value: string;
  min_order: string;
  label: string;
  expires_at: string;
};
type OfferDraft = { title: string; description: string; banner_url: string };

const EMPTY_PRODUCT: ProductDraft = {
  name: '', category: CATEGORIES[0].id, description: '', price: 0,
  original_price: null, image: '', bestseller: false, new_arrival: false,
  spicy: false, in_stock: true,
};

function fileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string'
      ? resolve(reader.result)
      : reject(new Error('Could not read the selected image.'));
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
}

function toLocalDateTime(value: string | null) {
  if (!value) return '';
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function AdminPage() {
  const [key, setKey] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [tab, setTab] = useState<Tab>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [offers, setOffers] = useState<AdminOffer[]>([]);
  const [stats, setStats] = useState<{ daily: number; monthly: number; orderCount: number } | null>(null);
  const [productDraft, setProductDraft] = useState<ProductDraft | null>(null);
  const [couponDraft, setCouponDraft] = useState<CouponDraft | null>(null);
  const [offerDraft, setOfferDraft] = useState<OfferDraft>({ title: '', description: '', banner_url: '' });
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const reload = async (adminKey = key) => {
    setBusy(true);
    setError('');
    try {
      const data = await fetchAdminData(adminKey);
      setOrders(data.orders);
      setProducts(data.products);
      setCoupons(data.coupons);
      setOffers(data.offers);
      setStats(data.stats);
      setLoggedIn(true);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load admin data.');
    } finally {
      setBusy(false);
    }
  };

  const signIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!isSupabaseConfigured) {
      setError('Admin functions require Supabase URL/key configuration and the deployed orders-api Edge Function.');
      return;
    }
    setBusy(true);
    const result = await adminLogin(key);
    setBusy(false);
    if (!result.ok || result.mode !== 'remote') {
      setError(result.error ?? 'Admin login failed.');
      return;
    }
    await reload(key);
  };

  const runAction = async (action: () => Promise<void>, successMessage: string) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await action();
      setNotice(successMessage);
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Action failed.');
    } finally {
      setBusy(false);
    }
  };

  const saveProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!productDraft) return;
    await runAction(async () => {
      const result = await saveAdminProduct(key, productDraft);
      setProducts((current) => [
        ...current.filter((product) => product.id !== result.product.id),
        result.product,
      ].sort((a, b) => a.name.localeCompare(b.name)));
      setProductDraft(null);
      window.dispatchEvent(new Event('parsani:catalog-refresh'));
    }, productDraft.id ? 'Product updated.' : 'Product added.');
  };

  const saveCoupon = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!couponDraft) return;
    await runAction(async () => {
      const result = await saveAdminCoupon(key, {
        ...couponDraft,
        discount_value: Number(couponDraft.discount_value),
        min_order: Number(couponDraft.min_order),
        expires_at: couponDraft.expires_at ? new Date(couponDraft.expires_at).toISOString() : null,
      });
      setCoupons((current) => [...current.filter((coupon) => coupon.code !== result.coupon.code), result.coupon]);
      setCouponDraft(null);
      window.dispatchEvent(new Event('parsani:catalog-refresh'));
    }, 'Coupon saved.');
  };

  const saveOffer = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await runAction(async () => {
      const banner = bannerFile ? await fileAsDataUrl(bannerFile) : offerDraft.banner_url;
      const result = await saveAdminOffer(key, {
        ...offerDraft,
        banner_url: banner,
        starts_at: null,
        ends_at: null,
      });
      setOffers((current) => [result.offer, ...current]);
      setOfferDraft({ title: '', description: '', banner_url: '' });
      setBannerFile(null);
      window.dispatchEvent(new Event('parsani:catalog-refresh'));
    }, 'Daily offer added.');
  };

  if (!loggedIn) {
    return (
      <div className="container-x flex min-h-screen max-w-lg flex-col justify-center py-16">
        <div className="glass-panel p-7 sm:p-9">
          <p className="eyebrow">Restaurant operations</p>
          <h1 className="heading-xl mt-2 text-4xl">ADMIN LOGIN</h1>
          <form onSubmit={signIn} className="mt-7 space-y-4">
            <label className="block text-xs text-mut">Admin passphrase
              <input required type="password" autoComplete="current-password" value={key} onChange={(event) => setKey(event.target.value)} className="mt-1.5 w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white focus:border-lime-neon focus:outline-none" />
            </label>
            {error && <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
            <button type="submit" disabled={busy} className="btn-neon w-full">{busy ? 'Checking…' : 'Sign in'}</button>
          </form>
          {!isSupabaseConfigured && <p className="mt-4 text-xs text-mut">Connect Supabase to enable secure admin access and persistent updates.</p>}
        </div>
      </div>
    );
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'orders', label: 'Orders' },
    { id: 'products', label: 'Food items' },
    { id: 'offers', label: 'Daily offers' },
    { id: 'coupons', label: 'Coupons' },
  ];

  return (
    <div className="min-h-screen bg-ink pb-16">
      <header className="border-b border-line bg-ink-2">
        <div className="container-x flex min-h-20 flex-wrap items-center justify-between gap-4 py-4">
          <div><p className="eyebrow">PARSANI FAST FOOD</p><h1 className="font-grotesk text-2xl font-bold">Admin dashboard</h1></div>
          <div className="flex items-center gap-2">
            <button disabled={busy} onClick={() => void reload()} className="btn-ghost px-4 py-2.5 text-xs"><RefreshCw size={14} /> Refresh</button>
            <button onClick={() => { setLoggedIn(false); setKey(''); }} className="btn-ghost px-4 py-2.5 text-xs"><LogOut size={14} /> Sign out</button>
          </div>
        </div>
      </header>
      <div className="container-x">
        {stats && (
          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            {[['Orders', String(stats.orderCount)], ['Today', formatINR(stats.daily)], ['This month', formatINR(stats.monthly)]].map(([label, value]) => (
              <div key={label} className="glass-panel p-4"><p className="text-xs text-mut">{label}</p><p className="mt-1 font-grotesk text-2xl font-bold">{value}</p></div>
            ))}
          </div>
        )}
        {error && <p role="alert" className="mt-5 rounded-lg bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
        {notice && <p role="status" className="mt-5 rounded-lg bg-lime-neon/10 p-3 text-sm text-lime-neon">{notice}</p>}
        <nav className="no-scrollbar mt-7 flex gap-2 overflow-x-auto border-b border-line pb-3" aria-label="Admin sections">
          {tabs.map((entry) => <button key={entry.id} onClick={() => setTab(entry.id)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${tab === entry.id ? 'bg-lime-neon text-ink' : 'bg-ink-3 text-mut hover:text-white'}`}>{entry.label}</button>)}
        </nav>

        {tab === 'orders' && (
          <section className="mt-6 space-y-3">
            {orders.map((order) => (
              <article key={order.order_code} className="glass-panel grid gap-4 p-4 md:grid-cols-[1fr_auto_auto] md:items-center">
                <div>
                  <p className="font-grotesk font-bold">{order.order_code} · {order.customer_name}</p>
                  <p className="mt-1 text-xs text-mut">{order.mobile} · {order.items.reduce((sum, item) => sum + item.qty, 0)} items · {order.fulfillment_type ?? 'delivery'}{order.table_number ? ` · Table ${order.table_number}` : ''}</p>
                  <p className="mt-1 text-xs text-mut">{new Date(order.created_at).toLocaleString()} · Payment {order.payment_status ?? 'pending'}</p>
                </div>
                <p className="font-grotesk text-lg font-bold text-lime-neon">{formatINR(Number(order.total))}</p>
                <select
                  disabled={busy}
                  value={order.status}
                  onChange={(event) => void runAction(async () => {
                    const result = await updateOrderStatus(key, order.order_code, event.target.value as OrderStatus);
                    if (!result.order) throw new Error(result.error ?? 'Order status update failed.');
                    setOrders((current) => current.map((entry) => entry.order_code === order.order_code ? result.order! : entry));
                  }, 'Order status updated.')}
                  className="rounded-lg border border-line bg-ink px-3 py-2 text-sm text-white focus:border-lime-neon focus:outline-none"
                >
                  {ORDER_STATUS_FLOW.map((status) => <option key={status} value={status}>{ORDER_STATUS_LABELS[status]}</option>)}
                </select>
              </article>
            ))}
            {!orders.length && <p className="py-12 text-center text-sm text-mut">No orders yet.</p>}
          </section>
        )}

        {tab === 'products' && (
          <section className="mt-6">
            <button onClick={() => setProductDraft({ ...EMPTY_PRODUCT })} className="btn-neon"><Plus size={16} /> Add new item</button>
            {productDraft && (
              <form onSubmit={saveProduct} className="glass-panel mt-5 grid gap-4 p-5 sm:grid-cols-2">
                <h2 className="font-grotesk text-xl font-bold sm:col-span-2">{productDraft.id ? 'Edit food item' : 'Add food item'}</h2>
                <label className="text-xs text-mut">Name<input required maxLength={120} value={productDraft.name} onChange={(e) => setProductDraft({ ...productDraft, name: e.target.value })} className="admin-input" /></label>
                <label className="text-xs text-mut">Category<select required value={productDraft.category} onChange={(e) => setProductDraft({ ...productDraft, category: e.target.value })} className="admin-input">{CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
                <label className="text-xs text-mut">Price (₹)<input required type="number" min="0" step="0.01" value={productDraft.price} onChange={(e) => setProductDraft({ ...productDraft, price: Number(e.target.value) })} className="admin-input" /></label>
                <label className="text-xs text-mut">Original price (optional)<input type="number" min="0" step="0.01" value={productDraft.original_price ?? ''} onChange={(e) => setProductDraft({ ...productDraft, original_price: e.target.value ? Number(e.target.value) : null })} className="admin-input" /></label>
                <label className="text-xs text-mut sm:col-span-2">Description<textarea required maxLength={1000} rows={3} value={productDraft.description} onChange={(e) => setProductDraft({ ...productDraft, description: e.target.value })} className="admin-input" /></label>
                <label className="text-xs text-mut sm:col-span-2">Product image
                  <span className="mt-1.5 flex flex-wrap items-center gap-3">
                    <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        try { setProductDraft({ ...productDraft, image: await fileAsDataUrl(file) }); }
                        catch (fileError) { setError(fileError instanceof Error ? fileError.message : 'Image could not be read.'); }
                      }
                    }} className="block w-full text-xs text-mut file:mr-3 file:rounded-full file:border-0 file:bg-ink-3 file:px-4 file:py-2 file:text-white" />
                    {productDraft.image && <img src={productDraft.image} alt="Product preview" className="h-16 w-16 rounded-lg object-cover" />}
                  </span>
                </label>
                <div className="flex flex-wrap gap-4 sm:col-span-2">
                  {([
                    ['in_stock', 'Enabled'],
                    ['bestseller', 'Bestseller'],
                    ['new_arrival', 'New arrival'],
                    ['spicy', 'Spicy'],
                  ] as const).map(([field, label]) => (
                    <label key={field} className="flex items-center gap-2 text-xs text-white"><input type="checkbox" checked={Boolean(productDraft[field])} onChange={(e) => setProductDraft({ ...productDraft, [field]: e.target.checked })} className="accent-lime-neon" />{label}</label>
                  ))}
                </div>
                <div className="flex gap-2 sm:col-span-2">
                  <button disabled={busy} className="btn-neon"><Save size={15} /> Save item</button>
                  <button type="button" onClick={() => setProductDraft(null)} className="btn-ghost">Cancel</button>
                </div>
              </form>
            )}
            <div className="mt-5 space-y-2">
              {products.map((product) => (
                <article key={product.id} className="glass-panel flex flex-wrap items-center gap-3 p-3">
                  <img src={product.image} alt="" className="h-14 w-14 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{product.name}</p><p className="text-xs text-mut">{product.category} · {formatINR(product.price)} · {product.in_stock ? 'Enabled' : 'Disabled'}</p></div>
                  <button aria-label={`Edit ${product.name}`} onClick={() => setProductDraft({ ...product })} className="rounded-full border border-line p-2 text-mut hover:text-lime-neon"><Pencil size={15} /></button>
                  <button disabled={busy} onClick={() => void runAction(async () => {
                    const result = await saveAdminProduct(key, { ...product, in_stock: !product.in_stock });
                    setProducts((current) => current.map((entry) => entry.id === product.id ? result.product : entry));
                    window.dispatchEvent(new Event('parsani:catalog-refresh'));
                  }, product.in_stock ? 'Product disabled.' : 'Product enabled.')} className="rounded-full border border-line px-3 py-2 text-xs text-mut hover:text-white">{product.in_stock ? 'Disable' : 'Enable'}</button>
                  <button disabled={busy} aria-label={`Delete ${product.name}`} onClick={() => {
                    if (!window.confirm(`Permanently delete ${product.name}?`)) return;
                    void runAction(async () => {
                      await deleteAdminProduct(key, product.id);
                      setProducts((current) => current.filter((entry) => entry.id !== product.id));
                      window.dispatchEvent(new Event('parsani:catalog-refresh'));
                    }, 'Product deleted.');
                  }} className="rounded-full border border-line p-2 text-mut hover:text-red-300"><Trash2 size={15} /></button>
                </article>
              ))}
            </div>
          </section>
        )}

        {tab === 'offers' && (
          <section className="mt-6">
            <form onSubmit={saveOffer} className="glass-panel grid gap-4 p-5 sm:grid-cols-2">
              <h2 className="font-grotesk text-xl font-bold sm:col-span-2">Add daily offer</h2>
              <label className="text-xs text-mut">Title<input required value={offerDraft.title} onChange={(e) => setOfferDraft({ ...offerDraft, title: e.target.value })} className="admin-input" /></label>
              <label className="text-xs text-mut">Offer banner<input required type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => setBannerFile(e.target.files?.[0] ?? null)} className="admin-input file:mr-3 file:rounded-full file:border-0 file:bg-ink-3 file:px-3 file:py-1 file:text-white" /></label>
              <label className="text-xs text-mut sm:col-span-2">Description<textarea rows={2} value={offerDraft.description} onChange={(e) => setOfferDraft({ ...offerDraft, description: e.target.value })} className="admin-input" /></label>
              <button disabled={busy} className="btn-neon sm:col-span-2"><ImagePlus size={15} /> Publish offer</button>
            </form>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {offers.map((offer) => (
                <article key={offer.id} className="glass-panel overflow-hidden">
                  <img src={offer.banner_url} alt={offer.title} className="aspect-[16/7] w-full object-cover" />
                  <div className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0"><p className="truncate font-bold">{offer.title}</p><p className="text-xs text-mut">{offer.enabled ? 'Published' : 'Disabled'}</p></div>
                    <div className="flex gap-2">
                      <label aria-label={`Replace banner for ${offer.title}`} className="cursor-pointer rounded-full border border-line p-2 text-mut hover:text-lime-neon">
                        <ImagePlus size={14} />
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          className="sr-only"
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (!file) return;
                            void runAction(async () => {
                              const banner_url = await fileAsDataUrl(file);
                              const result = await updateAdminOffer(key, offer.id, { banner_url });
                              setOffers((current) => current.map((entry) => entry.id === offer.id ? result.offer : entry));
                              window.dispatchEvent(new Event('parsani:catalog-refresh'));
                            }, 'Offer banner updated.');
                            event.target.value = '';
                          }}
                        />
                      </label>
                      <button onClick={() => {
                        const title = window.prompt('Edit offer title', offer.title);
                        if (title === null) return;
                        const description = window.prompt('Edit offer description', offer.description);
                        if (description === null) return;
                        void runAction(async () => {
                          const result = await updateAdminOffer(key, offer.id, { title, description });
                          setOffers((current) => current.map((entry) => entry.id === offer.id ? result.offer : entry));
                          window.dispatchEvent(new Event('parsani:catalog-refresh'));
                        }, 'Offer updated.');
                      }} className="rounded-full border border-line p-2 text-mut hover:text-lime-neon" aria-label={`Edit ${offer.title}`}><Pencil size={14} /></button>
                      <button onClick={() => void runAction(async () => {
                        const result = await updateAdminOffer(key, offer.id, { enabled: !offer.enabled });
                        setOffers((current) => current.map((entry) => entry.id === offer.id ? result.offer : entry));
                        window.dispatchEvent(new Event('parsani:catalog-refresh'));
                      }, offer.enabled ? 'Offer disabled.' : 'Offer enabled.')} className="rounded-full border border-line px-3 py-2 text-xs text-mut">{offer.enabled ? 'Disable' : 'Enable'}</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {tab === 'coupons' && (
          <section className="mt-6">
            <form onSubmit={saveCoupon} className="glass-panel grid gap-4 p-5 sm:grid-cols-2">
              <h2 className="font-grotesk text-xl font-bold sm:col-span-2">{couponDraft?.code ? `Edit ${couponDraft.code}` : 'Create coupon'}</h2>
              {couponDraft && <>
                <label className="text-xs text-mut">Code<input required pattern="[A-Za-z0-9_-]{3,30}" value={couponDraft.code} onChange={(e) => setCouponDraft({ ...couponDraft, code: e.target.value.toUpperCase() })} className="admin-input uppercase" /></label>
                <label className="text-xs text-mut">Discount type<select value={couponDraft.discount_type} onChange={(e) => setCouponDraft({ ...couponDraft, discount_type: e.target.value as AdminCoupon['discount_type'] })} className="admin-input"><option value="percent">Percent</option><option value="flat">Flat amount</option></select></label>
                <label className="text-xs text-mut">Discount value<input required type="number" min="0.01" step="0.01" value={couponDraft.discount_value} onChange={(e) => setCouponDraft({ ...couponDraft, discount_value: e.target.value })} className="admin-input" /></label>
                <label className="text-xs text-mut">Minimum order (₹)<input type="number" min="0" step="0.01" value={couponDraft.min_order} onChange={(e) => setCouponDraft({ ...couponDraft, min_order: e.target.value })} className="admin-input" /></label>
                <label className="text-xs text-mut sm:col-span-2">Customer-facing label<input required value={couponDraft.label} onChange={(e) => setCouponDraft({ ...couponDraft, label: e.target.value })} className="admin-input" /></label>
                <label className="text-xs text-mut sm:col-span-2">Expires at (optional)<input type="datetime-local" value={couponDraft.expires_at} onChange={(e) => setCouponDraft({ ...couponDraft, expires_at: e.target.value })} className="admin-input" /></label>
              </>}
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                {!couponDraft && <button type="button" onClick={() => setCouponDraft({ code: '', discount_type: 'percent', discount_value: '10', min_order: '0', label: '', expires_at: '' })} className="btn-ghost"><Plus size={15} /> Set coupon details</button>}
                {couponDraft && <>
                  <button disabled={busy} className="btn-neon"><Save size={15} /> Save coupon</button>
                  <button type="button" onClick={() => setCouponDraft(null)} className="btn-ghost">Cancel</button>
                </>}
              </div>
            </form>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {coupons.map((coupon) => (
                <article key={coupon.code} className="glass-panel flex items-center justify-between gap-3 p-4">
                  <div><p className="font-grotesk font-bold text-lime-neon">{coupon.code}</p><p className="mt-1 text-xs text-mut">{coupon.label} · min {formatINR(coupon.min_order)}</p><p className="mt-1 text-xs text-mut">{coupon.expires_at ? `Expires ${new Date(coupon.expires_at).toLocaleString()}` : 'No expiry'} · {coupon.enabled ? 'Enabled' : 'Disabled'}</p></div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setCouponDraft({
                        code: coupon.code,
                        discount_type: coupon.discount_type,
                        discount_value: String(coupon.discount_value),
                        min_order: String(coupon.min_order),
                        label: coupon.label,
                        expires_at: toLocalDateTime(coupon.expires_at),
                      })}
                      aria-label={`Edit ${coupon.code}`}
                      className="rounded-full border border-line p-2 text-mut hover:text-lime-neon"
                    ><Pencil size={14} /></button>
                    <button disabled={busy} onClick={() => void runAction(async () => {
                      const result = await setAdminCouponEnabled(key, coupon.code, !coupon.enabled);
                      setCoupons((current) => current.map((entry) => entry.code === coupon.code ? result.coupon : entry));
                      window.dispatchEvent(new Event('parsani:catalog-refresh'));
                    }, coupon.enabled ? 'Coupon disabled.' : 'Coupon enabled.')} className="rounded-full border border-line px-3 py-2 text-xs text-mut">{coupon.enabled ? 'Disable' : 'Enable'}</button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
