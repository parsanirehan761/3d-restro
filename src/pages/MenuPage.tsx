import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Flame, Leaf, RotateCcw, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import type { CategoryId } from '@/data/products';
import { useStore } from '@/store/StoreContext';

type QuickFilter = 'all' | 'bestseller' | 'new' | 'spicy' | 'budget';
type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export default function MenuPage() {
  const { category } = useParams<{ category?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialFilter = (searchParams.get('filter') as QuickFilter) || 'all';
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>(initialFilter);
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const { products, categories } = useStore();

  const activeCategory = categories.some((c) => c.id === category) ? (category as CategoryId) : 'all';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (quickFilter === 'bestseller' && !p.bestseller) return false;
      if (quickFilter === 'new' && !p.newArrival) return false;
      if (quickFilter === 'spicy' && !p.spicy) return false;
      if (quickFilter === 'budget' && p.price > 100) return false;
      if (q) {
        const hay = `${p.name} ${p.description} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'name-asc') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [activeCategory, products, quickFilter, query, sortBy]);

  const activeCatObj = categories.find((c) => c.id === activeCategory);

  const resetAll = () => {
    setQuery('');
    setQuickFilter('all');
    setSortBy('featured');
    setSearchParams({});
  };

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="container-x">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-8">
          <div>
            <p className="eyebrow flex items-center gap-2">
              <Leaf size={13} />
              100% Pure Veg Menu
            </p>
            <h1 className="heading-xl mt-2 text-4xl sm:text-6xl">
              {activeCatObj ? activeCatObj.name.toUpperCase() : 'FULL MENU'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-mut">
              {activeCatObj
                ? activeCatObj.description
                : `Explore all ${products.length} freshly prepared vegetarian burgers, pizzas, sandwiches, puffs, coffees & global specials.`}
            </p>
          </div>
          <div className="rounded-full border border-line bg-ink-2 px-4 py-2 font-grotesk text-xs font-bold uppercase tracking-wider text-lime-neon">
            Showing {filtered.length} {filtered.length === 1 ? 'Dish' : 'Dishes'}
          </div>
        </div>

        {/* Search + Sort Bar */}
        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-md">
            <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-mut" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search paneer burger, cold coffee, nachos..."
              className="w-full rounded-full border border-line bg-ink-2 py-3 pl-11 pr-10 text-sm text-white placeholder:text-mut focus:border-lime-neon focus:outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-mut hover:text-white"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-full border border-line bg-ink-2 px-3.5 py-2 text-xs text-mut">
              <SlidersHorizontal size={14} className="text-lime-neon" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label="Sort products"
                className="bg-transparent font-grotesk font-semibold text-white focus:outline-none"
              >
                <option value="featured" className="bg-ink-2">Sort: Featured</option>
                <option value="price-asc" className="bg-ink-2">Price: Low to High</option>
                <option value="price-desc" className="bg-ink-2">Price: High to Low</option>
                <option value="name-asc" className="bg-ink-2">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-2">
          <Link
            to="/menu"
            className={`shrink-0 rounded-full border px-4 py-2 font-grotesk text-xs font-bold uppercase tracking-wider transition-all ${
              activeCategory === 'all'
                ? 'border-lime-neon bg-lime-neon text-ink'
                : 'border-line bg-ink-2 text-mut hover:border-white/40 hover:text-white'
            }`}
          >
            All ({products.length})
          </Link>
          {categories.map((c) => {
            const count = products.filter((p) => p.category === c.id).length;
            const active = activeCategory === c.id;
            return (
              <Link
                key={c.id}
                to={`/menu/${c.id}`}
                className={`shrink-0 rounded-full border px-4 py-2 font-grotesk text-xs font-bold uppercase tracking-wider transition-all ${
                  active
                    ? 'border-lime-neon bg-lime-neon text-ink'
                    : 'border-line bg-ink-2 text-mut hover:border-white/40 hover:text-white'
                }`}
              >
                {c.name} ({count})
              </Link>
            );
          })}
        </div>

        {/* Quick Filter Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'All Items', icon: null },
              { id: 'bestseller', label: 'Bestsellers', icon: <Sparkles size={12} /> },
              { id: 'new', label: 'New Arrivals', icon: <Sparkles size={12} /> },
              { id: 'spicy', label: 'Spicy', icon: <Flame size={12} /> },
              { id: 'budget', label: 'Under ₹100', icon: null },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => setQuickFilter(f.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                quickFilter === f.id
                  ? 'bg-white text-ink'
                  : 'border border-line bg-ink-3 text-mut hover:text-white'
              }`}
            >
              {f.icon}
              {f.label}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="mt-16 flex flex-col items-center justify-center rounded-3xl border border-line bg-ink-2 px-6 py-16 text-center">
            <p className="font-grotesk text-2xl font-bold">No dishes matched your filter</p>
            <p className="mt-2 max-w-md text-sm text-mut">
              Try clearing your search or switching back to all categories to explore our full menu.
            </p>
            <button onClick={resetAll} className="btn-neon mt-6">
              <RotateCcw size={15} />
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
