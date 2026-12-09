import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  Flame,
  Layers,
  Leaf,
  PackageCheck,
  Search,
  Sparkles,
  Star,
  Tag,
} from 'lucide-react';
import BurgerScene from '@/components/BurgerScene';
import BestsellersCarousel from '@/components/BestsellersCarousel';
import ProductCard from '@/components/ProductCard';
import { formatINR, useStore } from '@/store/StoreContext';

const MARQUEE_ITEMS = [
  '100% PURE VEGETARIAN',
  '125+ FRESH MENU ITEMS',
  'MOLTEN CHEESE PULLS',
  '25-MIN EXPRESS DELIVERY',
  'HOUSE-CRAFTED SAUCES',
  'ZERO COMPROMISE FLAVOUR',
];

const REVIEWS = [
  {
    name: 'Kabir Shah',
    tag: 'Regular • Parsani',
    quote: 'The Paneer Tikka Burger and Peri Peri Fries hit different at 11 PM. Always arrives piping hot.',
    rating: 5,
  },
  {
    name: 'Meera Desai',
    tag: 'Pizza Lover',
    quote: 'Four Cheese Pizza actually has real cheese pull without feeling greasy. Best veg spot in town.',
    rating: 5,
  },
  {
    name: 'Riyan Patel',
    tag: 'Coffee & Puffs',
    quote: 'Oreo Cold Coffee + Tandoori Paneer Puff is my daily evening ritual. Unbeatable value.',
    rating: 5,
  },
];

export default function HomePage() {
  const [exploded, setExploded] = useState(false);
  const [trackCode, setTrackCode] = useState('');
  const navigate = useNavigate();
  const { addItem, setCartOpen, products, categories, combos } = useStore();

  const freshDrops = products.filter((product) => product.newArrival).slice(0, 4);

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackCode.trim()) return;
    navigate(`/track?code=${encodeURIComponent(trackCode.trim().toUpperCase())}`);
  };

  return (
    <div className="overflow-hidden">
      {/* ---------------- HERO SECTION ---------------- */}
      <section className="grid-bg relative flex min-h-screen items-center pt-[72px]">
        <div
          className="pointer-events-none absolute -top-32 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full opacity-25 blur-[140px]"
          style={{ background: 'radial-gradient(circle, #A3FF12 0%, transparent 70%)' }}
        />

        <div className="container-x relative z-10 grid items-center gap-8 py-12 lg:grid-cols-12 lg:py-16">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-lime-neon/35 bg-lime-neon/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-lime-neon">
              <Leaf size={13} />
              100% Pure Vegetarian Kitchen
            </div>

            <h1 className="heading-xl mt-6 text-5xl sm:text-6xl xl:text-7xl">
              CRAVINGS
              <span className="block text-lime-neon">HAVE NO</span>
              LIMITS.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-mut sm:text-lg">
              Crafted fresh to order — stacked veg burgers, hand-stretched molten pizzas, flaky bakery puffs,
              and cold-blended coffees delivered hot across Parsani.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/menu" className="btn-neon">
                Explore Menu
                <ArrowRight size={16} />
              </Link>
              <Link to="/offers" className="btn-ghost">
                <Tag size={15} />
                Combo Deals
              </Link>
            </div>

            <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
              <div>
                <p className="font-grotesk text-2xl font-bold text-lime-neon sm:text-3xl">{products.length}+</p>
                <p className="mt-0.5 text-xs text-mut">Pure Veg Dishes</p>
              </div>
              <div>
                <p className="font-grotesk text-2xl font-bold text-white sm:text-3xl">25 min</p>
                <p className="mt-0.5 text-xs text-mut">Avg. Hot Delivery</p>
              </div>
              <div>
                <p className="flex items-center gap-1 font-grotesk text-2xl font-bold text-white sm:text-3xl">
                  4.9 <Star size={18} className="fill-lime-neon text-lime-neon" />
                </p>
                <p className="mt-0.5 text-xs text-mut">12,000+ Orders</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="relative lg:col-span-6"
          >
            <div className="relative mx-auto aspect-square w-full max-w-[540px]">
              <div className="absolute inset-8 animate-pulseGlow rounded-full bg-lime-neon/10 blur-3xl" />
              <BurgerScene exploded={exploded} className="h-full w-full" />

              <button
                onClick={() => setExploded((v) => !v)}
                className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-lime-neon/50 bg-ink-2/90 px-5 py-2.5 font-grotesk text-xs font-bold uppercase tracking-widest text-lime-neon shadow-card backdrop-blur-md transition-all hover:bg-lime-neon hover:text-ink"
              >
                <Layers size={15} />
                {exploded ? 'Assemble Burger' : 'Explode 3D Layers'}
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ---------------- MARQUEE ---------------- */}
      <div className="border-y border-line bg-lime-neon py-3.5 text-ink">
        <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap font-grotesk text-xs font-bold uppercase tracking-[0.25em]">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
            <span key={idx} className="flex items-center gap-10">
              <span>{text}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-ink" />
            </span>
          ))}
        </div>
      </div>

      {/* ---------------- CATEGORIES GRID ---------------- */}
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">11 Kitchen Stations</p>
              <h2 className="heading-xl mt-2 text-3xl sm:text-5xl">WHAT ARE YOU CRAVING?</h2>
            </div>
            <Link
              to="/menu"
              className="group inline-flex items-center gap-2 font-grotesk text-xs font-bold uppercase tracking-widest text-lime-neon"
            >
              View All {products.length} Items
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat, idx) => {
              const itemCount = products.filter((p) => p.category === cat.id).length;
              return (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.3) }}
                >
                  <Link
                    to={`/menu/${cat.id}`}
                    className="group relative flex h-52 flex-col justify-end overflow-hidden rounded-2xl border border-line bg-ink-3 p-5 transition-all duration-300 hover:border-lime-neon/50 hover:shadow-[0_0_30px_rgba(163,255,18,0.12)]"
                  >
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-700 group-hover:scale-110 group-hover:opacity-70"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
                    <div className="relative z-10">
                      <span className="inline-block rounded-full bg-ink/80 px-2.5 py-0.5 font-grotesk text-[10px] font-bold uppercase tracking-wider text-lime-neon backdrop-blur-sm">
                        {itemCount} Items
                      </span>
                      <h3 className="mt-2 font-grotesk text-xl font-bold text-white group-hover:text-lime-neon">
                        {cat.name}
                      </h3>
                      <p className="mt-1 line-clamp-1 text-xs text-mut">{cat.description}</p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- BESTSELLERS CAROUSEL ---------------- */}
      <div className="border-t border-line bg-ink-2">
        <BestsellersCarousel />
      </div>

      {/* ---------------- FRESH DROPS / NEW ARRIVALS ---------------- */}
      <section className="border-t border-line py-16 sm:py-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow flex items-center gap-2">
                <Sparkles size={14} />
                Fresh Off The Grill
              </p>
              <h2 className="heading-xl mt-2 text-3xl sm:text-5xl">NEW ARRIVALS</h2>
            </div>
            <Link to="/menu?filter=new" className="btn-ghost py-2.5 text-xs">
              See All New Drops
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {freshDrops.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- VALUE COMBOS SPOTLIGHT ---------------- */}
      <section className="border-t border-line bg-ink-2 py-16 sm:py-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow flex items-center gap-2">
                <Flame size={14} />
                Built For Sharing
              </p>
              <h2 className="heading-xl mt-2 text-3xl sm:text-5xl">SIGNATURE COMBOS</h2>
            </div>
            <Link to="/offers" className="btn-neon py-2.5 text-xs">
              All Offers & Coupons
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {combos.slice(0, 3).map((combo) => (
              <div
                key={combo.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-ink-3 transition-all hover:border-lime-neon/50"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src={combo.image}
                    alt={combo.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {combo.tag && (
                    <span className="absolute left-3 top-3 rounded-full bg-lime-neon px-3 py-1 font-grotesk text-[11px] font-bold uppercase tracking-wider text-ink">
                      {combo.tag}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-grotesk text-xl font-bold">{combo.name}</h3>
                  <p className="mt-1.5 text-sm text-mut">{combo.items}</p>
                  <div className="mt-auto flex items-center justify-between pt-5">
                    <div>
                      <span className="font-grotesk text-2xl font-bold text-lime-neon">{formatINR(combo.price)}</span>
                      <span className="ml-2 text-sm text-mut line-through">{formatINR(combo.originalPrice)}</span>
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
                      className="rounded-full bg-lime-neon px-5 py-2.5 font-grotesk text-xs font-bold uppercase tracking-wider text-ink transition-shadow hover:shadow-neon"
                    >
                      Add Combo
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- LIVE TRACK & REVIEWS ---------------- */}
      <section className="border-t border-line py-16 sm:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="rounded-3xl border border-lime-neon/30 bg-gradient-to-br from-ink-3 to-ink-2 p-8 lg:col-span-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lime-neon/15 text-lime-neon">
              <PackageCheck size={24} />
            </div>
            <h3 className="heading-xl mt-5 text-2xl sm:text-3xl">ALREADY ORDERED?</h3>
            <p className="mt-2 text-sm leading-relaxed text-mut">
              Enter your 6-character order code (like <span className="font-semibold text-white">PF-4F2A9B</span>) to
              check live kitchen & delivery progress.
            </p>
            <form onSubmit={handleTrackSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mut" />
                <input
                  type="text"
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value)}
                  placeholder="PF-4F2A9B"
                  className="w-full rounded-full border border-line bg-ink py-3 pl-11 pr-4 font-grotesk text-sm uppercase tracking-wider text-white placeholder:text-mut focus:border-lime-neon focus:outline-none"
                />
              </div>
              <button type="submit" className="btn-neon shrink-0 py-3">
                Track
              </button>
            </form>
            <div className="mt-5 flex items-center gap-2 text-xs text-mut">
              <Clock size={14} className="text-lime-neon" />
              <span>Real-time status synced directly with our kitchen.</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
            {REVIEWS.map((r) => (
              <div key={r.name} className="flex flex-col justify-between rounded-2xl border border-line bg-ink-2 p-6">
                <div>
                  <div className="flex gap-1 text-lime-neon">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star key={idx} size={14} className="fill-lime-neon" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-white/90">“{r.quote}”</p>
                </div>
                <div className="mt-6 border-t border-line pt-4">
                  <p className="font-grotesk text-sm font-bold">{r.name}</p>
                  <p className="text-xs text-mut">{r.tag}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
