import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Copy, Flame, Sparkles, Tag } from 'lucide-react';
import { formatINR, useStore } from '@/store/StoreContext';

export default function OffersPage() {
  const { addItem, setCartOpen, applyCoupon, notify, items, combos, coupons, offers } = useStore();
  const [copied, setCopied] = useState<string | null>(null);
  const navigate = useNavigate();

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(code);
    notify(`Copied coupon ${code}`);
    setTimeout(() => setCopied(null), 1800);
  };

  const handleApplyCode = (code: string) => {
    if (items.length === 0) {
      copyCode(code);
      navigate('/menu');
      return;
    }
    const res = applyCoupon(code);
    notify(res.message);
    if (res.ok) setCartOpen(true);
  };

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="container-x">
        <div className="border-b border-line pb-8">
          <p className="eyebrow flex items-center gap-2">
            <Tag size={13} />
            Value Deals & Promo Codes
          </p>
          <h1 className="heading-xl mt-2 text-4xl sm:text-6xl">OFFERS & COMBOS</h1>
          <p className="mt-2 max-w-2xl text-sm text-mut">
            Stack your cravings for less. Grab curated combo meals or apply an active coupon directly at checkout.
          </p>
        </div>

        {/* Active Coupons */}
        <section className="mt-10">
          <h2 className="flex items-center gap-2 font-grotesk text-xl font-bold uppercase tracking-wider">
            <Sparkles size={18} className="text-lime-neon" />
            Active Coupon Codes
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {Object.entries(coupons).map(([code, c]) => (
              <div
                key={code}
                className="flex flex-col justify-between rounded-2xl border border-dashed border-lime-neon/50 bg-ink-2 p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-lime-neon/15 px-3 py-1.5 font-grotesk text-base font-bold tracking-widest text-lime-neon">
                      {code}
                    </span>
                    <button
                      onClick={() => copyCode(code)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-mut hover:text-white"
                    >
                      {copied === code ? <Check size={14} className="text-lime-neon" /> : <Copy size={14} />}
                      {copied === code ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="mt-4 font-grotesk text-lg font-bold text-white">{c.label}</p>
                  <p className="mt-1 text-xs text-mut">Minimum cart subtotal: {formatINR(c.minOrder)}</p>
                </div>
                <button
                  onClick={() => handleApplyCode(code)}
                  className="mt-5 w-full rounded-full border border-lime-neon/60 py-2.5 font-grotesk text-xs font-bold uppercase tracking-widest text-lime-neon transition-all hover:bg-lime-neon hover:text-ink"
                >
                  {items.length > 0 ? 'Apply to Cart' : 'Copy & Browse Menu'}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Combos */}
        <section className="mt-16">
          <h2 className="flex items-center gap-2 font-grotesk text-xl font-bold uppercase tracking-wider">
            <Flame size={18} className="text-lime-neon" />
            Super Saver Combos
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {combos.map((combo) => (
              <div
                key={combo.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-ink-3 transition-all hover:border-lime-neon/50 hover:shadow-[0_0_32px_rgba(163,255,18,0.12)]"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src={combo.image}
                    alt={combo.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {combo.tag && (
                    <span className="absolute left-3 top-3 rounded-full bg-lime-neon px-3 py-1 font-grotesk text-[11px] font-bold uppercase tracking-wider text-ink">
                      {combo.tag}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-grotesk text-2xl font-bold">{combo.name}</h3>
                  <p className="mt-2 text-sm text-mut">{combo.items}</p>
                  <div className="mt-auto flex items-center justify-between pt-6">
                    <div>
                      <span className="font-grotesk text-2xl font-bold text-lime-neon">
                        {formatINR(combo.price)}
                      </span>
                      <span className="ml-2 text-sm text-mut line-through">
                        {formatINR(combo.originalPrice)}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        addItem({
                          productId: combo.id,
                          name: combo.name,
                          image: combo.image,
                          unitPrice: combo.price,
                          options: [],
                          qty: 1,
                        });
                        setCartOpen(true);
                      }}
                      className="btn-neon px-5 py-2.5 text-xs"
                    >
                      Add Combo
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {offers.length > 0 && (
          <section className="mt-16">
            <h2 className="font-grotesk text-xl font-bold uppercase tracking-wider">Today at Parsani</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {offers.map((offer) => (
                <article key={offer.id} className="group overflow-hidden rounded-2xl border border-line bg-ink-3">
                  <img src={offer.banner_url} alt={offer.title} className="aspect-[16/7] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  <div className="p-5">
                    <h3 className="font-grotesk text-lg font-bold">{offer.title}</h3>
                    <p className="mt-1 text-sm text-mut">{offer.description}</p>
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
