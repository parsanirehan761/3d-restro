import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore, formatINR, FREE_DELIVERY_ABOVE } from '@/store/StoreContext';

export default function CartDrawer() {
  const {
    cartOpen, setCartOpen, items, updateQty, removeItem, totals, count, coupon,
    fulfillmentType, setFulfillmentType, tableNumber, setTableNumber,
    applyCoupon, removeCoupon, notify,
  } = useStore();
  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState('');

  useEffect(() => {
    document.body.style.overflow = cartOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [cartOpen]);

  const remaining = Math.max(0, FREE_DELIVERY_ABOVE - totals.subtotal);

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed bottom-0 right-0 top-0 z-[70] flex w-full max-w-md flex-col border-l border-line bg-ink-2"
            aria-label="Shopping cart"
          >
            <div className="flex items-center justify-between border-b border-line p-5">
              <h2 className="flex items-center gap-2 font-grotesk text-lg font-bold">
                <ShoppingBag size={20} className="text-lime-neon" />
                Your Cart
                {count > 0 && <span className="text-sm font-medium text-mut">({count})</span>}
              </h2>
              <button
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
                className="rounded-full p-2 text-mut transition-colors hover:bg-ink-3 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-ink-3">
                  <ShoppingBag size={32} className="text-mut" />
                </div>
                <p className="font-grotesk text-lg font-bold">Your cart is empty</p>
                <p className="text-sm text-mut">Add something delicious from the menu.</p>
                <button
                  onClick={() => {
                    setCartOpen(false);
                    navigate('/menu');
                  }}
                  className="btn-neon mt-2"
                >
                  Browse Menu
                </button>
              </div>
            ) : (
              <>
                {fulfillmentType === 'delivery' && remaining > 0 && (
                  <div className="border-b border-line bg-ink-3 px-5 py-3">
                    <p className="text-xs text-mut">
                      Add <span className="font-bold text-lime-neon">{formatINR(remaining)}</span> more for free delivery
                    </p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                      <motion.div
                        className="h-full bg-lime-neon"
                        animate={{ width: `${Math.min(100, (totals.subtotal / FREE_DELIVERY_ABOVE) * 100)}%` }}
                        transition={{ duration: 0.4 }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex-1 overflow-y-auto p-5">
                  <section className="mb-5 rounded-xl border border-line bg-ink-3 p-4">
                    <p className="font-grotesk text-xs font-bold uppercase tracking-widest">How would you like your order?</p>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {([
                        ['dine_in', 'Dine In'],
                        ['takeaway', 'Takeaway'],
                        ['delivery', 'Delivery'],
                      ] as const).map(([type, label]) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => {
                            setFulfillmentType(type);
                            if (type !== 'dine_in') setTableNumber(null);
                          }}
                          className={`rounded-lg border px-2 py-2 text-xs font-semibold transition-colors ${
                            fulfillmentType === type
                              ? 'border-lime-neon bg-lime-neon/10 text-lime-neon'
                              : 'border-line text-mut hover:text-white'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    {fulfillmentType === 'dine_in' && (
                      <label className="mt-3 block text-xs text-mut">
                        Table number
                        <select
                          value={tableNumber ?? ''}
                          onChange={(event) => setTableNumber(event.target.value ? Number(event.target.value) : null)}
                          className="mt-1.5 w-full rounded-lg border border-line bg-ink px-3 py-2 text-sm text-white focus:border-lime-neon focus:outline-none"
                          required
                        >
                          <option value="">Select a table</option>
                          {Array.from({ length: 30 }, (_, index) => index + 1).map((table) => (
                            <option key={table} value={table}>Table {table}</option>
                          ))}
                        </select>
                      </label>
                    )}
                  </section>
                  <ul className="flex flex-col gap-4">
                    <AnimatePresence initial={false}>
                      {items.map((item) => (
                        <motion.li
                          key={item.key}
                          layout
                          initial={{ opacity: 0, x: 40 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 40, height: 0, marginBottom: 0 }}
                          className="flex gap-3 rounded-xl border border-line bg-ink-3 p-3"
                        >
                          <img src={item.image} alt={item.name} className="h-20 w-20 shrink-0 rounded-lg object-cover" />
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-start justify-between gap-2">
                              <p className="truncate text-sm font-bold">{item.name}</p>
                              <button
                                onClick={() => removeItem(item.key)}
                                aria-label={`Remove ${item.name}`}
                                className="text-mut transition-colors hover:text-red-400"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                            {item.size && <p className="text-xs text-mut">Size: {item.size}</p>}
                            {item.options.length > 0 && (
                              <p className="truncate text-xs text-mut">
                                + {item.options.map((o) => o.label).join(', ')}
                              </p>
                            )}
                            <div className="mt-auto flex items-center justify-between pt-1.5">
                              <div className="flex items-center gap-2 rounded-full border border-line px-1.5 py-0.5">
                                <button
                                  onClick={() => updateQty(item.key, item.qty - 1)}
                                  aria-label="Decrease quantity"
                                  className="p-1 text-mut hover:text-lime-neon"
                                >
                                  <Minus size={13} />
                                </button>
                                <span className="min-w-4 text-center text-sm font-bold">{item.qty}</span>
                                <button
                                  onClick={() => updateQty(item.key, item.qty + 1)}
                                  aria-label="Increase quantity"
                                  className="p-1 text-mut hover:text-lime-neon"
                                >
                                  <Plus size={13} />
                                </button>
                              </div>
                              <span className="font-grotesk text-sm font-bold text-lime-neon">
                                {formatINR((item.unitPrice + item.options.reduce((s, o) => s + o.price, 0)) * item.qty)}
                              </span>
                            </div>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                </div>

                <div className="border-t border-line p-5">
                  <form
                    className="mb-4 flex gap-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const result = applyCoupon(couponInput);
                      notify(result.message);
                      if (result.ok) setCouponInput('');
                    }}
                  >
                    <input
                      value={couponInput}
                      onChange={(event) => setCouponInput(event.target.value.toUpperCase())}
                      placeholder={coupon ? coupon.code : 'Coupon code'}
                      aria-label="Coupon code"
                      disabled={Boolean(coupon)}
                      className="min-w-0 flex-1 rounded-full border border-line bg-ink-3 px-4 py-2 text-sm uppercase text-white placeholder:normal-case placeholder:text-mut focus:border-lime-neon focus:outline-none disabled:opacity-70"
                    />
                    {coupon ? (
                      <button type="button" onClick={removeCoupon} className="btn-ghost px-4 py-2 text-xs">Remove</button>
                    ) : (
                      <button type="submit" className="btn-ghost px-4 py-2 text-xs">Apply</button>
                    )}
                  </form>
                  <div className="flex flex-col gap-1.5 text-sm">
                    <div className="flex justify-between text-mut">
                      <span>Subtotal</span>
                      <span className="text-white">{formatINR(totals.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-mut">
                      <span>GST (5%)</span>
                      <span className="text-white">{formatINR(totals.tax)}</span>
                    </div>
                    <div className="flex justify-between text-mut">
                      <span>Delivery</span>
                      <span className="text-white">{totals.deliveryFee === 0 ? 'Free' : formatINR(totals.deliveryFee)}</span>
                    </div>
                    {coupon && totals.discount > 0 && (
                      <div className="flex justify-between text-lime-neon">
                        <span>Coupon ({coupon.code})</span>
                        <span>-{formatINR(totals.discount)}</span>
                      </div>
                    )}
                    <div className="mt-1 flex justify-between border-t border-line pt-2.5 font-grotesk text-base font-bold">
                      <span>Total</span>
                      <span className="text-lime-neon">{formatINR(totals.total)}</span>
                    </div>
                  </div>
                  <Link to="/checkout" onClick={() => setCartOpen(false)} className="btn-neon mt-4 w-full">
                    Checkout
                  </Link>
                  <Link
                    to="/cart"
                    onClick={() => setCartOpen(false)}
                    className="mt-2 block text-center text-xs font-medium uppercase tracking-wider text-mut transition-colors hover:text-lime-neon"
                  >
                    View full cart
                  </Link>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
