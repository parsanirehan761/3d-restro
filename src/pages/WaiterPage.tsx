import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Camera, Check, LoaderCircle, LockKeyhole } from 'lucide-react';
import {
  ORDER_STATUS_FLOW,
  ORDER_STATUS_LABELS,
  adminLogin,
  fetchWaiterOrder,
  updateOrderStatus,
  type OrderRecord,
  type OrderStatus,
} from '@/lib/orders';
import { isSupabaseConfigured } from '@/lib/supabase';
import { formatINR } from '@/store/StoreContext';

function codeFromScan(value: string) {
  try {
    const url = new URL(value);
    return url.searchParams.get('code') ?? value;
  } catch {
    return value.trim();
  }
}

export default function WaiterPage() {
  const [searchParams] = useSearchParams();
  const [key, setKey] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [code, setCode] = useState(searchParams.get('code') ?? '');
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [scannerReady, setScannerReady] = useState(false);
  const scannerElementId = useRef(`waiter-scanner-${Math.random().toString(36).slice(2)}`);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  const lookup = useCallback(async (value: string) => {
    const normalized = codeFromScan(value).trim().toUpperCase();
    if (!normalized) return;
    setCode(normalized);
    setError('');
    setBusy(true);
    try {
      const result = await fetchWaiterOrder(key, normalized);
      if (result.order) setOrder(result.order);
      else setError(result.error ?? 'Order not found.');
    } finally {
      setBusy(false);
    }
  }, [key]);

  useEffect(() => {
    if (!authenticated || order) return;
    let active = true;
    const scanner = new Html5QrcodeScanner(scannerElementId.current, {
      fps: 8,
      qrbox: { width: 240, height: 240 },
      rememberLastUsedCamera: true,
    }, false);
    scannerRef.current = scanner;
    scanner.render(
      (decodedText) => {
        if (active) void lookup(decodedText);
      },
      () => undefined,
    );
    setScannerReady(true);
    return () => {
      active = false;
      scannerRef.current = null;
      setScannerReady(false);
      void scanner.clear().catch((scanError: unknown) => {
        console.error('Unable to stop the waiter camera scanner.', scanError);
      });
    };
  }, [authenticated, lookup, order]);

  const signIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!isSupabaseConfigured) {
      setError('Waiter scanning requires the configured Supabase project and deployed orders-api function.');
      return;
    }
    const result = await adminLogin(key);
    if (!result.ok || result.mode !== 'remote') {
      setError(result.error ?? 'The waiter key could not be verified.');
      return;
    }
    setAuthenticated(true);
    const qrOrderCode = searchParams.get('code');
    if (qrOrderCode) void lookup(qrOrderCode);
  };

  const updateStatus = async (status: OrderStatus) => {
    if (!order) return;
    setBusy(true);
    setError('');
    try {
      const result = await updateOrderStatus(key, order.order_code, status);
      if (result.order) setOrder(result.order);
      else setError(result.error ?? 'Unable to update order status.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen pb-16 pt-12">
      <div className="container-x max-w-2xl">
        <p className="eyebrow flex items-center gap-2"><Camera size={14} /> Staff tool</p>
        <h1 className="heading-xl mt-2 text-4xl">WAITER SCANNER</h1>
        {!authenticated ? (
          <form onSubmit={signIn} className="glass-panel mt-7 space-y-4 p-6">
            <label className="block text-xs text-mut">Staff access key
              <input
                type="password"
                required
                value={key}
                onChange={(event) => setKey(event.target.value)}
                autoComplete="current-password"
                className="mt-1.5 w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white focus:border-lime-neon focus:outline-none"
              />
            </label>
            <p className="text-xs text-mut">Your camera is only used to read the order QR. Order details load after staff authentication.</p>
            {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
            <button type="submit" className="btn-neon w-full"><LockKeyhole size={16} /> Unlock scanner</button>
          </form>
        ) : (
          <>
            <section className="glass-panel mt-7 p-5">
              <div className="flex items-center gap-2 font-grotesk font-bold"><Camera size={18} className="text-lime-neon" /> Scan an order QR</div>
              <div id={scannerElementId.current} className="mt-4 overflow-hidden rounded-xl bg-white text-ink" />
              {!scannerReady && <p className="mt-2 text-xs text-mut">Starting camera…</p>}
              <form className="mt-5 flex gap-2" onSubmit={(event) => { event.preventDefault(); void lookup(code); }}>
                <input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="Or enter order code" className="min-w-0 flex-1 rounded-full border border-line bg-ink px-4 py-3 text-sm uppercase text-white placeholder:normal-case placeholder:text-mut focus:border-lime-neon focus:outline-none" />
                <button disabled={busy || !code.trim()} className="btn-neon px-5">{busy ? <LoaderCircle size={16} className="animate-spin" /> : 'Open'}</button>
              </form>
              {error && <p role="alert" className="mt-3 rounded-lg bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
            </section>

            {order && (
              <section className="glass-panel mt-6 p-5 sm:p-7">
                <div className="flex flex-wrap justify-between gap-3 border-b border-line pb-4">
                  <div>
                    <p className="eyebrow">{order.order_code}</p>
                    <h2 className="mt-1 font-grotesk text-2xl font-bold">{order.customer_name}</h2>
                    <p className="mt-1 text-sm text-mut">{order.mobile}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-grotesk text-xl font-bold text-lime-neon">{formatINR(Number(order.total))}</p>
                    <p className="mt-1 text-xs capitalize text-mut">{order.payment_method} · {order.payment_status ?? 'pending'}</p>
                  </div>
                </div>
                <div className="mt-4 rounded-lg border border-lime-neon/30 bg-lime-neon/5 p-3 text-sm font-semibold text-lime-neon">
                  {order.fulfillment_type === 'dine_in' ? `Dine In · Table ${order.table_number ?? '—'}` : order.fulfillment_type === 'takeaway' ? 'Takeaway' : 'Delivery'}
                </div>
                <ul className="mt-4 space-y-3">
                  {order.items.map((item, index) => (
                    <li key={`${item.id}-${index}`} className="flex items-center gap-3 rounded-lg border border-line bg-ink-3 p-3">
                      {item.image && <img src={item.image} alt="" className="h-14 w-14 rounded-lg object-cover" />}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold">{item.qty} × {item.name}</p>
                        <p className="text-xs text-mut">{[item.size, ...(item.options ?? [])].filter(Boolean).join(' · ')}</p>
                      </div>
                      <span className="text-sm">{formatINR(item.price * item.qty)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 border-t border-line pt-4 text-sm">
                  <div className="flex justify-between text-mut"><span>Subtotal</span><span className="text-white">{formatINR(Number(order.subtotal))}</span></div>
                  <div className="mt-2 flex justify-between text-mut"><span>Coupon {order.coupon_code ? `(${order.coupon_code})` : ''}</span><span className="text-lime-neon">-{formatINR(Number(order.discount))}</span></div>
                  <div className="mt-2 flex justify-between font-bold"><span>Order total</span><span className="text-lime-neon">{formatINR(Number(order.total))}</span></div>
                </div>
                <label className="mt-5 block text-xs text-mut">Update order status
                  <select
                    disabled={busy}
                    value={order.status}
                    onChange={(event) => void updateStatus(event.target.value as OrderStatus)}
                    className="mt-1.5 w-full rounded-lg border border-line bg-ink px-3 py-3 text-sm text-white focus:border-lime-neon focus:outline-none"
                  >
                    {ORDER_STATUS_FLOW.map((status) => <option key={status} value={status}>{ORDER_STATUS_LABELS[status]}</option>)}
                  </select>
                </label>
                {busy && <p className="mt-3 flex items-center gap-2 text-xs text-mut"><LoaderCircle size={13} className="animate-spin" /> Saving…</p>}
                {!busy && <p className="mt-3 flex items-center gap-2 text-xs text-mut"><Check size={13} className="text-lime-neon" /> Order status is up to date</p>}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
