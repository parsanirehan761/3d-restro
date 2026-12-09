import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Plus, Eye, Leaf, Flame } from 'lucide-react';
import { useStore, formatINR } from '@/store/StoreContext';
import type { Product } from '@/data/products';
import { categoryName } from '@/data/products';

const FALLBACK_IMG =
  'https://images.pexels.com/photos/1556698/pexels-photo-1556698.jpeg?auto=compress&cs=tinysrgb&w=900';

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { addItem, toggleWishlist, isWishlisted, setCartOpen } = useStore();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const navigate = useNavigate();
  const cardRef = useRef<HTMLDivElement>(null);

  const wishlisted = isWishlisted(product.id);

  const onMove = (e: React.MouseEvent) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: y * -6, y: x * 6 });
  };

  const quickAdd = () => {
    addItem({
      productId: product.id,
      name: product.name,
      image: product.image,
      unitPrice: product.price,
      options: [],
      qty: 1,
    });
    setCartOpen(true);
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.05, 0.4) }}
      onMouseMove={onMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      style={{
        transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: 'transform 0.15s ease-out',
      }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-ink-3 transition-shadow duration-300 hover:border-lime-neon/40 hover:shadow-[0_0_36px_rgba(163,255,18,0.14)]"
    >
      <button
        onClick={() => navigate(`/product/${product.id}`)}
        className="relative block aspect-[4/3] w-full overflow-hidden"
        aria-label={`View ${product.name}`}
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_IMG) e.currentTarget.src = FALLBACK_IMG;
          }}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-3 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          {product.bestseller && (
            <span className="rounded-full bg-lime-neon px-2.5 py-1 font-grotesk text-[10px] font-bold uppercase tracking-wider text-ink">
              Best Seller
            </span>
          )}
          {product.newArrival && (
            <span className="rounded-full bg-white px-2.5 py-1 font-grotesk text-[10px] font-bold uppercase tracking-wider text-ink">
              New
            </span>
          )}
        </div>
      </button>

      <button
        onClick={() => toggleWishlist(product.id)}
        aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        className={`absolute right-3 top-3 rounded-full p-2 backdrop-blur-sm transition-all active:scale-90 ${
          wishlisted ? 'bg-lime-neon text-ink' : 'bg-ink/60 text-white hover:text-lime-neon'
        }`}
      >
        <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
      </button>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-mut">
          <Leaf size={12} className="text-lime-neon" />
          <span>{categoryName(product.category)}</span>
          {product.spicy && (
            <span className="inline-flex items-center gap-0.5 text-red-400">
              • <Flame size={11} /> Spicy
            </span>
          )}
          {product.sizes && <span className="ml-auto text-[10px] uppercase tracking-wider text-lime-neon/80">3 Sizes</span>}
        </div>
        <h3 className="font-grotesk text-base font-bold leading-snug">{product.name}</h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-mut">{product.description}</p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <div>
            <span className="font-grotesk text-lg font-bold text-lime-neon">{formatINR(product.price)}</span>
            {product.originalPrice && (
              <span className="ml-2 text-xs text-mut line-through">{formatINR(product.originalPrice)}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Link
              to={`/product/${product.id}`}
              aria-label={`Quick view ${product.name}`}
              className="rounded-full border border-line p-2 text-mut transition-colors hover:border-lime-neon hover:text-lime-neon"
            >
              <Eye size={16} />
            </Link>
            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={quickAdd}
              aria-label={`Add ${product.name} to cart`}
              className="flex items-center gap-1.5 rounded-full bg-lime-neon px-4 py-2 font-grotesk text-xs font-bold uppercase tracking-wide text-ink transition-shadow hover:shadow-neon"
            >
              <Plus size={14} strokeWidth={2.5} />
              Add
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
