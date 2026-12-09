import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, LoaderCircle, QrCode } from 'lucide-react';
import { formatINR, useStore } from '@/store/StoreContext';
import { isSupabaseConfigured } from '@/lib/supabase';
import { placeOrder, type OrderRecord } from '@/lib/orders';

type CheckoutDetails = {
  name: string;
  mobile: string;
  email: string;
  address: string;
  pincode: string;
  instructions: string;
};

const EMPTY_DETAILS: CheckoutDetails = {
  name: '',
  mobile: '',
  email: '',
  address: '',
  pincode: '',
  instructions: '',
};

export default function CheckoutPage() {
  const {
    items, coupon, totals, fulfillmentType, tableNumber, profile, updateProfile, clearCart,
  } = useStore();
  const [details, setDetails] = useState<CheckoutDetails>({
    ...EMPTY_DETAILS,
    name: profile.name,
    mobile: profile.mobile,
    email: profile.email,
    address: profile.address,
    pincode: profile.pincode,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<{ order: OrderRecord; qr: string } | null>(null);

  const update = (key: keyof CheckoutDetails, value: string) => {
    setDetails((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!items.length) {
      setError('Your cart is empty.');
      return;
    }
    if (fulfillmentType === 'dine_in' && !tableNumber) {
      setError('Choose a table number before placing your order.');
      return;
    }
    if (!isSupabaseConfigured) {
      setError('Orders cannot be confirmed yet. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then apply the Supabase migrations.');
      return;
    }

    setBusy(true);
    try {
      const { order, persistedRemote } = await placeOrder({
        customer_name: details.name.trim(),
        mobile: details.mobile.trim(),
        email: details.email.trim() || null,
        address: fulfillmentType === 'delivery' ? details.address.trim() : fulfillmentType === 'dine_in' ? 'Dine In' : 'Takeaway',
        pincode: fulfillmentType === 'delivery' ? details.pincode.trim() : 'N/A',
        instructions: details.instructions.trim() || null,
        items: items.map((item) => ({
          id: item.productId,
          name: item.name,
          image: item.image,
          price: item.unitPrice + item.options.reduce((sum, option) => sum + option.price, 0),
          qty: item.qty,
          size: item.size,
          options: item.options.map((option) => option.label),
        })),
        subtotal: totals.subtotal,
        tax: totals.tax,
        delivery_fee: totals.deliveryFee,
        discount: totals.discount,
        coupon_code: coupon?.code ?? null,
        total: totals.total,
        payment_method: 'cod',
        payment_status: 'pending',
        fulfillment_type: fulfillmentType,
        table_number: fulfillmentType === 'dine_in' ? tableNumber : null,
      });
      if (!persistedRemote) {
        throw new Error('The order was not saved to the restaurant database. Please configure Supabase and try again.');
      }
      const QRCode = await import('qrcode');
      const qr = await QRCode.toDataURL(`${window.location.origin}/waiter?code=${encodeURIComponent(order.order_code)}`, {
        width: 280,
        margin: 2,
        color: { dark: '#111111', light: '#ffffff' },
      });
      updateProfile({
        name: details.name.trim(),
        mobile: details.mobile.trim(),
        email: details.email.trim(),
        address: details.address.trim(),
        pincode: details.pincode.trim(),
      });
      setReceipt({ order, qr });
      clearCart();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to place your order.');
    } finally {
      setBusy(false);
    }
  };

  if (receipt) {
    return (
      <div className="container-x flex min-h-[80vh] flex-col items-center justify-center py-28 text-center">
        <CheckCircle2 size={54} className="text-lime-neon" />
        <p className="eyebrow mt-5">Order confirmed</p>
        <h1 className="heading-xl mt-2 text-4xl sm:text-5xl">{receipt.order.order_code}</h1>
        <p className="mt-3 max-w-lg text-sm text-mut">
          Show this order QR to a waiter. Payment remains pending until it is collected at the restaurant.
        </p>
        <div className="mt-7 rounded-2xl bg-white p-3">
          <img src={receipt.qr} alt={`QR code for order ${receipt.order.order_code}`} className="h-56 w-56" />
        </div>
        <p className="mt-5 font-grotesk text-xl font-bold text-lime-neon">{formatINR(receipt.order.total)}</p>
        <Link to={`/track?code=${receipt.order.order_code}`} className="btn-neon mt-6">Track order</Link>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="container-x flex min-h-[70vh] flex-col items-center justify-center pt-24 text-center">
        <h1 className="heading-xl text-4xl">Your cart is empty</h1>
        <p className="mt-3 text-sm text-mut">Add some dishes before checkout.</p>
        <Link to="/menu" className="btn-neon mt-6">Browse menu</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 pt-28">
      <div className="container-x">
        <p className="eyebrow">Almost there</p>
        <h1 className="heading-xl mt-2 text-4xl sm:text-5xl">CHECKOUT</h1>
        {!isSupabaseConfigured && (
          <div role="status" className="mt-5 rounded-xl border border-amber-400/40 bg-amber-400/10 p-4 text-sm text-amber-100">
            Order confirmation is disabled until the Supabase project URL and anon key are configured.
          </div>
        )}
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          <form onSubmit={submit} className="glass-panel space-y-5 p-6 sm:p-8">
            <h2 className="font-grotesk text-xl font-bold">Customer details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs text-mut">Full name
                <input required maxLength={120} value={details.name} onChange={(e) => update('name', e.target.value)} autoComplete="name" className="mt-1.5 w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white focus:border-lime-neon focus:outline-none" />
              </label>
              <label className="text-xs text-mut">Mobile number
                <input required type="tel" maxLength={30} value={details.mobile} onChange={(e) => update('mobile', e.target.value)} autoComplete="tel" className="mt-1.5 w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white focus:border-lime-neon focus:outline-none" />
              </label>
              <label className="text-xs text-mut sm:col-span-2">Email (optional)
                <input type="email" maxLength={254} value={details.email} onChange={(e) => update('email', e.target.value)} autoComplete="email" className="mt-1.5 w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white focus:border-lime-neon focus:outline-none" />
              </label>
            </div>

            {fulfillmentType === 'delivery' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-xs text-mut sm:col-span-2">Delivery address
                  <textarea required rows={3} maxLength={500} value={details.address} onChange={(e) => update('address', e.target.value)} autoComplete="street-address" className="mt-1.5 w-full resize-y rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white focus:border-lime-neon focus:outline-none" />
                </label>
                <label className="text-xs text-mut">PIN code
                  <input required inputMode="numeric" maxLength={10} value={details.pincode} onChange={(e) => update('pincode', e.target.value)} autoComplete="postal-code" className="mt-1.5 w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white focus:border-lime-neon focus:outline-none" />
                </label>
              </div>
            )}

            {fulfillmentType === 'dine_in' && (
              <div className="rounded-xl border border-lime-neon/30 bg-lime-neon/5 p-4 text-sm">
                Dine In · Table {tableNumber ?? 'not selected'}
              </div>
            )}
            {fulfillmentType === 'takeaway' && (
              <div className="rounded-xl border border-line bg-ink-3 p-4 text-sm">Takeaway order</div>
            )}

            <label className="block text-xs text-mut">Order notes (optional)
              <textarea rows={2} maxLength={500} value={details.instructions} onChange={(e) => update('instructions', e.target.value)} className="mt-1.5 w-full resize-y rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white focus:border-lime-neon focus:outline-none" />
            </label>

            <div className="rounded-xl border border-line bg-ink-3 p-4 text-sm">
              <p className="font-semibold text-white">Pay at the restaurant / on delivery</p>
              <p className="mt-1 text-xs text-mut">This site has no online payment gateway configured. Payment status will remain pending until collected.</p>
            </div>

            {error && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
            <button type="submit" disabled={busy || !isSupabaseConfigured} className="btn-neon w-full">
              {busy ? <LoaderCircle size={17} className="animate-spin" /> : <QrCode size={17} />}
              {busy ? 'Placing order…' : 'Confirm order'}
            </button>
          </form>

          <aside className="glass-panel h-fit p-6">
            <h2 className="font-grotesk text-xl font-bold">Order summary</h2>
            <ul className="mt-5 space-y-3">
              {items.map((item) => (
                <li key={item.key} className="flex items-start gap-3 text-sm">
                  <img src={item.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{item.qty} × {item.name}</p>
                    <p className="text-xs text-mut">
                      {[item.size, ...item.options.map((option) => option.label)].filter(Boolean).join(' · ') || 'Regular'}
                    </p>
                  </div>
                  <span>{formatINR((item.unitPrice + item.options.reduce((sum, option) => sum + option.price, 0)) * item.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between text-mut"><span>Subtotal</span><span className="text-white">{formatINR(totals.subtotal)}</span></div>
              <div className="flex justify-between text-mut"><span>GST (5%)</span><span className="text-white">{formatINR(totals.tax)}</span></div>
              <div className="flex justify-between text-mut"><span>Delivery</span><span className="text-white">{totals.deliveryFee ? formatINR(totals.deliveryFee) : 'Free'}</span></div>
              {coupon && <div className="flex justify-between text-lime-neon"><span>{coupon.code}</span><span>-{formatINR(totals.discount)}</span></div>}
              <div className="flex justify-between border-t border-line pt-3 font-grotesk text-lg font-bold"><span>Total</span><span className="text-lime-neon">{formatINR(totals.total)}</span></div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
