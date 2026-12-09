import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageCheck, Search } from 'lucide-react';
import { formatINR } from '@/store/StoreContext';
import { ORDER_STATUS_FLOW, ORDER_STATUS_LABELS, trackOrder, type OrderRecord } from '@/lib/orders';

export default function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState(searchParams.get('code') ?? '');
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const lookup = async (value: string) => {
    setBusy(true);
    setError('');
    setOrder(null);
    try {
      const result = await trackOrder(value);
      if (result.order) setOrder(result.order);
      else setError(result.error ?? 'No order found.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const initialCode = searchParams.get('code');
    if (initialCode) void lookup(initialCode);
  }, [searchParams]);

  return (
    <div className="min-h-screen pb-20 pt-28">
      <div className="container-x max-w-3xl">
        <p className="eyebrow">Real-time order status</p>
        <h1 className="heading-xl mt-2 text-4xl sm:text-5xl">TRACK YOUR ORDER</h1>
        <form
          className="mt-7 flex flex-col gap-3 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            void lookup(code);
          }}
        >
          <input
            required
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            placeholder="Order code, e.g. PF-AB12CD"
            className="min-w-0 flex-1 rounded-full border border-line bg-ink-2 px-5 py-3.5 text-sm uppercase text-white placeholder:normal-case placeholder:text-mut focus:border-lime-neon focus:outline-none"
          />
          <button type="submit" disabled={busy} className="btn-neon">
            <Search size={16} /> {busy ? 'Searching…' : 'Find order'}
          </button>
        </form>

        {error && <p role="alert" className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">{error}</p>}

        {order && (
          <section className="glass-panel mt-8 p-5 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
              <div>
                <p className="eyebrow">Order {order.order_code}</p>
                <p className="mt-2 text-xs text-mut">{new Date(order.created_at).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="font-grotesk text-2xl font-bold text-lime-neon">{formatINR(Number(order.total))}</p>
                <p className="mt-1 text-xs capitalize text-mut">{order.payment_status ?? 'pending'} payment</p>
              </div>
            </div>

            <ol className="mt-6 grid gap-3 sm:grid-cols-3">
              {ORDER_STATUS_FLOW.map((status, index) => {
                const currentIndex = ORDER_STATUS_FLOW.indexOf(order.status);
                const active = index <= currentIndex;
                return (
                  <li key={status} className={`rounded-xl border p-3 text-xs ${active ? 'border-lime-neon/40 bg-lime-neon/10 text-lime-neon' : 'border-line text-mut'}`}>
                    <span className="flex items-center gap-2"><PackageCheck size={15} />{ORDER_STATUS_LABELS[status]}</span>
                  </li>
                );
              })}
            </ol>

            <div className="mt-7 space-y-3">
              {order.items.map((item, index) => (
                <div key={`${item.id}-${index}`} className="flex items-center gap-3 rounded-xl border border-line bg-ink-3 p-3">
                  {item.image && <img src={item.image} alt="" className="h-14 w-14 rounded-lg object-cover" />}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">{item.qty} × {item.name}</p>
                    <p className="text-xs text-mut">{[item.size, ...(item.options ?? [])].filter(Boolean).join(' · ')}</p>
                  </div>
                  <span className="text-sm">{formatINR(item.price * item.qty)}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-line pt-4 text-sm">
              <div className="flex justify-between text-mut"><span>Subtotal</span><span className="text-white">{formatINR(Number(order.subtotal))}</span></div>
              <div className="mt-2 flex justify-between text-mut"><span>Tax</span><span className="text-white">{formatINR(Number(order.tax))}</span></div>
              {Number(order.discount) > 0 && <div className="mt-2 flex justify-between text-lime-neon"><span>Discount{order.coupon_code ? ` · ${order.coupon_code}` : ''}</span><span>-{formatINR(Number(order.discount))}</span></div>}
              <div className="mt-2 flex justify-between text-mut"><span>Fulfilment</span><span className="text-white">{order.fulfillment_type === 'dine_in' ? `Dine In · Table ${order.table_number ?? '—'}` : order.fulfillment_type === 'takeaway' ? 'Takeaway' : 'Delivery'}</span></div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
