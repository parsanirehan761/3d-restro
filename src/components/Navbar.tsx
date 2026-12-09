import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Heart, ShoppingBag, User, Menu, X } from 'lucide-react';
import { useStore } from '@/store/StoreContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/offers', label: 'Offers' },
  { to: '/track', label: 'Track Order' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

function BurgerIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden>
      <path d="M4 13c0-4.4 5.4-8 12-8s12 3.6 12 8H4z" fill="#A3FF12" />
      <rect x="4" y="14.5" width="24" height="3" rx="1.5" fill="#fff" />
      <path d="M4 19h24c0 4.4-5.4 8-12 8s-12-3.6-12-8z" fill="#A3FF12" />
    </svg>
  );
}

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Parsani Fast Food home">
      <BurgerIcon className="h-9 w-9" />
      <span className={`font-grotesk font-bold leading-none tracking-tight ${compact ? 'text-lg' : 'text-xl'}`}>
        PARSANI
        <span className="mt-0.5 block text-[10px] font-medium tracking-[0.42em] text-lime-neon">FAST FOOD</span>
      </span>
    </Link>
  );
}

export { Logo, BurgerIcon };

export default function Navbar() {
  const { count, wishlist, setCartOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const hideNav = location.pathname.startsWith('/admin');
  if (hideNav) return null;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? 'bg-ink/95 shadow-card backdrop-blur-md' : 'bg-transparent'
        }`}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-4">
          <Logo />

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `group relative py-2 font-grotesk text-sm font-medium uppercase tracking-wider transition-colors ${
                    isActive ? 'text-lime-neon' : 'text-white hover:text-lime-neon'
                  }`
                }
              >
                {link.label}
                <span className="absolute bottom-0 left-0 h-px w-0 bg-lime-neon transition-all duration-300 group-hover:w-full" />
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <Link
              to="/menu"
              aria-label="Search the menu"
              className="rounded-full p-2.5 text-white transition-colors hover:bg-ink-3 hover:text-lime-neon"
            >
              <Search size={20} strokeWidth={1.8} />
            </Link>
            <Link
              to="/wishlist"
              aria-label={`Wishlist, ${wishlist.length} items`}
              className="relative rounded-full p-2.5 text-white transition-colors hover:bg-ink-3 hover:text-lime-neon"
            >
              <Heart size={20} strokeWidth={1.8} />
              {wishlist.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-lime-neon px-1 text-[10px] font-bold text-ink">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link
              to="/account"
              aria-label="Account"
              className="hidden rounded-full p-2.5 text-white transition-colors hover:bg-ink-3 hover:text-lime-neon sm:block"
            >
              <User size={20} strokeWidth={1.8} />
            </Link>
            <button
              onClick={() => setCartOpen(true)}
              aria-label={`Open cart, ${count} items`}
              className="relative rounded-full p-2.5 text-white transition-colors hover:bg-ink-3 hover:text-lime-neon"
            >
              <ShoppingBag size={20} strokeWidth={1.8} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-lime-neon px-1 text-[10px] font-bold text-ink"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <button
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle menu"
              className="rounded-full p-2.5 text-white hover:text-lime-neon lg:hidden"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        <div className="h-px bg-line/60" />
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed inset-x-0 top-[73px] z-40 border-b border-line bg-ink/98 py-6 backdrop-blur-lg lg:hidden"
            aria-label="Mobile navigation"
          >
            <div className="container-x flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-4 py-3 font-grotesk text-lg font-semibold uppercase tracking-wide ${
                      isActive ? 'text-lime-neon' : 'text-white hover:bg-ink-3'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <NavLink
                to="/account"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-4 py-3 font-grotesk text-lg font-semibold uppercase tracking-wide text-white hover:bg-ink-3"
              >
                Account
              </NavLink>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
