import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Flame, Leaf } from 'lucide-react';
import { useStore, formatINR } from '@/store/StoreContext';

export default function BestsellersCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { addItem, setCartOpen, products } = useStore();
  const items = products.filter((product) => product.bestseller).slice(0, 10);

  const scroll = (dir: 1 | -1) => {
    trackRef.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  return (
    <section className="py-16 sm:py-24">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow flex items-center gap-2">
              <Flame size={14} />
              Bestsellers
            </p>
            <h2 className="heading-xl mt-2 text-3xl sm:text-5xl">THE CROWD FAVORITES</h2>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => scroll(-1)}
              aria-label="Previous items"
              className="rounded-full border border-line p-3 text-white transition-all hover:border-lime-neon hover:text-lime-neon"
            >
              <ArrowLeft size={18} />
            </button>
            <button
              onClick={() => scroll(1)}
              aria-label="Next items"
              className="rounded-full border border-line p-3 text-white transition-all hover:border-lime-neon hover:text-lime-neon"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        className="no-scrollbar mt-10 flex cursor-grab gap-5 overflow-x-auto px-4 pb-4 sm:px-6 lg:px-8"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {items.map((p) => {
          return (
            <motion.div
              key={p.id}
              style={{ scrollSnapAlign: 'start' }}
              className="group w-[280px] shrink-0 overflow-hidden rounded-2xl border border-line bg-ink-3 transition-all duration-300 hover:border-lime-neon/40 hover:shadow-[0_0_36px_rgba(163,255,18,0.14)]"
            >
              <Link to={`/product/${p.id}`} className="block aspect-square overflow-hidden">
                <img
                  src={p.image}
                  alt={p.name}
                  loading="lazy"
                  draggable={false}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </Link>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 rounded-full bg-lime-neon/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-lime-neon">
                    <Leaf size={11} /> Best Seller
                  </span>
                  <span className="font-grotesk text-base font-bold text-lime-neon">{formatINR(p.price)}</span>
                </div>
                <h3 className="mt-2.5 font-grotesk text-base font-bold">{p.name}</h3>
                <button
                  onClick={() => {
                    addItem({ productId: p.id, name: p.name, image: p.image, unitPrice: p.price, options: [], qty: 1 });
                    setCartOpen(true);
                  }}
                  className="mt-3 w-full rounded-full border border-line py-2.5 font-grotesk text-xs font-bold uppercase tracking-widest transition-all hover:border-lime-neon hover:bg-lime-neon hover:text-ink"
                >
                  Add to Cart
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
