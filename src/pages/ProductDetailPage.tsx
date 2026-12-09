import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Clock, Flame, Heart, Leaf, Minus, Plus, ShoppingBag } from 'lucide-react';
import {
  ADDON_OPTIONS,
  SIZE_UPCHARGES,
  categoryName,
} from '@/data/products';
import { formatINR, useStore } from '@/store/StoreContext';
import ProductCard from '@/components/ProductCard';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem, setCartOpen, toggleWishlist, isWishlisted, products } = useStore();
  const product = id ? products.find((entry) => entry.id === id) : undefined;

  const [size, setSize] = useState<'Regular' | 'Medium' | 'Large'>('Regular');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [qty, setQty] = useState(1);

  const availableAddons = useMemo(() => {
    if (!product) return [];
    return ADDON_OPTIONS.filter(
      (opt) => !opt.categories || opt.categories.includes(product.category)
    );
  }, [product]);

  const related = useMemo(() => {
    if (!product) return [];
    const sameCat = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 2);
    const sides = products.filter((p) => (p.category === 'sauces' || p.category === 'drinks') && p.id !== product.id).slice(0, 2);
    return [...sameCat, ...sides].slice(0, 4);
  }, [product, products]);

  if (!product) {
    return (
      <div className="container-x flex min-h-[70vh] flex-col items-center justify-center pt-24 text-center">
        <h1 className="heading-xl text-3xl">Dish Not Found</h1>
        <p className="mt-2 text-sm text-mut">This item may have been moved or removed from today&apos;s menu.</p>
        <Link to="/menu" className="btn-neon mt-6">
          Back to Menu
        </Link>
      </div>
    );
  }

  const sizeExtra = product.sizes ? SIZE_UPCHARGES[size] : 0;
  const unitPrice = product.price + sizeExtra;
  const chosenOptions = availableAddons
    .filter((a) => selectedAddons.includes(a.id))
    .map((a) => ({ id: a.id, label: a.label, price: a.price }));
  const addonsTotal = chosenOptions.reduce((sum, o) => sum + o.price, 0);
  const lineTotal = (unitPrice + addonsTotal) * qty;
  const wishlisted = isWishlisted(product.id);

  const toggleAddon = (addonId: string) => {
    setSelectedAddons((prev) =>
      prev.includes(addonId) ? prev.filter((x) => x !== addonId) : [...prev, addonId]
    );
  };

  const handleAdd = (goToCheckout = false) => {
    addItem({
      productId: product.id,
      name: product.name,
      image: product.image,
      unitPrice,
      size: product.sizes ? size : undefined,
      options: chosenOptions,
      qty,
    });
    if (goToCheckout) {
      navigate('/checkout');
    } else {
      setCartOpen(true);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="container-x">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-mut">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-white transition-colors hover:border-lime-neon hover:text-lime-neon"
          >
            <ArrowLeft size={13} />
            Back
          </button>
          <span>/</span>
          <Link to={`/menu/${product.category}`} className="hover:text-lime-neon">
            {categoryName(product.category)}
          </Link>
          <span>/</span>
          <span className="text-white">{product.name}</span>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          {/* Image Column */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-line bg-ink-2">
              <img
                src={product.image}
                alt={product.name}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/85 px-3 py-1 text-xs font-semibold text-lime-neon backdrop-blur-sm">
                  <Leaf size={12} /> 100% Veg
                </span>
                {product.bestseller && (
                  <span className="rounded-full bg-lime-neon px-3 py-1 font-grotesk text-xs font-bold uppercase tracking-wider text-ink">
                    Best Seller
                  </span>
                )}
                {product.spicy && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-500/90 px-3 py-1 text-xs font-bold text-white">
                    <Flame size={12} /> Spicy
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Configurator Column */}
          <div className="flex flex-col lg:col-span-6">
            <p className="eyebrow">{categoryName(product.category)}</p>
            <div className="mt-2 flex items-start justify-between gap-4">
              <h1 className="heading-xl text-3xl sm:text-5xl">{product.name}</h1>
              <button
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className={`shrink-0 rounded-full border p-3 transition-all ${
                  wishlisted
                    ? 'border-lime-neon bg-lime-neon text-ink'
                    : 'border-line bg-ink-2 text-white hover:border-lime-neon hover:text-lime-neon'
                }`}
              >
                <Heart size={18} fill={wishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-grotesk text-3xl font-bold text-lime-neon">{formatINR(unitPrice)}</span>
              {product.originalPrice && (
                <span className="text-lg text-mut line-through">{formatINR(product.originalPrice)}</span>
              )}
              <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-mut">
                <Clock size={14} className="text-lime-neon" /> Prep time ~12 mins
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-mut">{product.description}</p>

            {/* Size Selector */}
            {product.sizes && (
              <div className="mt-7">
                <p className="font-grotesk text-xs font-bold uppercase tracking-widest text-white">
                  Choose Size
                </p>
                <div className="mt-3 grid grid-cols-3 gap-3">
                  {product.sizes.map((s) => {
                    const active = size === s;
                    const extra = SIZE_UPCHARGES[s];
                    return (
                      <button
                        key={s}
                        onClick={() => setSize(s)}
                        className={`rounded-xl border px-4 py-3 text-left transition-all ${
                          active
                            ? 'border-lime-neon bg-lime-neon/10 text-white'
                            : 'border-line bg-ink-2 text-mut hover:border-white/30'
                        }`}
                      >
                        <p className="font-grotesk text-sm font-bold">{s}</p>
                        <p className="text-xs text-lime-neon">{extra === 0 ? 'Base' : `+${formatINR(extra)}`}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Add-ons */}
            {availableAddons.length > 0 && (
              <div className="mt-7">
                <p className="font-grotesk text-xs font-bold uppercase tracking-widest text-white">
                  Customize Your Dish (Optional)
                </p>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {availableAddons.map((addon) => {
                    const checked = selectedAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-all ${
                          checked
                            ? 'border-lime-neon bg-lime-neon/10 text-white'
                            : 'border-line bg-ink-2 text-mut hover:border-white/30'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded border ${
                              checked ? 'border-lime-neon bg-lime-neon text-ink' : 'border-line'
                            }`}
                          >
                            {checked && <Check size={12} strokeWidth={3} />}
                          </span>
                          <span className="font-medium text-white">{addon.label}</span>
                        </span>
                        <span className="font-grotesk text-xs font-bold text-lime-neon">
                          +{formatINR(addon.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity & CTA */}
            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-line pt-6">
              <div className="flex items-center gap-3 rounded-full border border-line bg-ink-2 px-3 py-2">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="rounded-full p-1.5 text-mut hover:bg-ink-3 hover:text-lime-neon"
                >
                  <Minus size={16} />
                </button>
                <span className="min-w-6 text-center font-grotesk text-base font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="rounded-full p-1.5 text-mut hover:bg-ink-3 hover:text-lime-neon"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button onClick={() => handleAdd(false)} className="btn-neon flex-1">
                <ShoppingBag size={16} />
                Add to Cart • {formatINR(lineTotal)}
              </button>

              <button onClick={() => handleAdd(true)} className="btn-ghost">
                Buy Now
              </button>
            </div>
          </div>
        </div>

        {/* Pairs Well With */}
        <section className="mt-20 border-t border-line pt-14">
          <p className="eyebrow">Complete The Meal</p>
          <h2 className="heading-xl mt-2 text-2xl sm:text-4xl">PAIRS WELL WITH</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item, idx) => (
              <ProductCard key={item.id} product={item} index={idx} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
