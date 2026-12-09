import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, MapPin, Phone, Leaf, ShieldCheck } from 'lucide-react';
import { CATEGORIES, CONTACT } from '@/data/products';
import { BurgerIcon } from '@/components/Navbar';

const QUICK_LINKS = [
  { to: '/menu', label: 'Full Menu' },
  { to: '/offers', label: 'Offers & Combos' },
  { to: '/track', label: 'Track Order' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

const SUPPORT_LINKS = [
  { to: '/policies/privacy', label: 'Privacy Policy' },
  { to: '/policies/terms', label: 'Terms & Conditions' },
  { to: '/policies/refund', label: 'Refund & Cancellation' },
  { to: '/account', label: 'My Account & Orders' },
  { to: '/wishlist', label: 'Saved Wishlist' },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-ink-2">
      <div className="container-x grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <Link to="/" className="flex items-center gap-2.5">
            <BurgerIcon className="h-10 w-10" />
            <span className="font-grotesk text-2xl font-bold leading-none">
              PARSANI
              <span className="mt-1 block text-[11px] font-medium tracking-[0.42em] text-lime-neon">FAST FOOD</span>
            </span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-mut">
            100% vegetarian. 200% delicious. Crisp fries, molten cheese, bold sauces — freshly prepared and
            delivered hot to your door.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-lime-neon/30 bg-lime-neon/5 px-3.5 py-1.5 text-xs font-semibold text-lime-neon">
            <Leaf size={13} />
            Pure Vegetarian Kitchen
          </div>
          <div className="mt-6 flex gap-3">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="rounded-full border border-line p-2.5 text-mut transition-all hover:border-lime-neon hover:text-lime-neon"
            >
              <Instagram size={18} />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="rounded-full border border-line p-2.5 text-mut transition-all hover:border-lime-neon hover:text-lime-neon"
            >
              <Facebook size={18} />
            </a>
          </div>
        </div>

        <div>
          <h3 className="font-grotesk text-sm font-bold uppercase tracking-widest text-white">Explore</h3>
          <ul className="mt-5 flex flex-col gap-3 text-sm text-mut">
            {QUICK_LINKS.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className="transition-colors hover:text-lime-neon">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-grotesk text-sm font-bold uppercase tracking-widest text-white">Categories</h3>
          <ul className="mt-5 flex flex-col gap-3 text-sm text-mut">
            {CATEGORIES.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link to={`/menu/${c.id}`} className="transition-colors hover:text-lime-neon">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-grotesk text-sm font-bold uppercase tracking-widest text-white">Support</h3>
          <ul className="mt-5 flex flex-col gap-3 text-sm text-mut">
            {SUPPORT_LINKS.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className="transition-colors hover:text-lime-neon">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-grotesk text-sm font-bold uppercase tracking-widest text-white">Contact</h3>
          <ul className="mt-5 flex flex-col gap-3 text-sm text-mut">
            <li className="flex items-start gap-2.5">
              <Phone size={15} className="mt-0.5 shrink-0 text-lime-neon" />
              <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} className="transition-colors hover:text-lime-neon">
                {CONTACT.phone}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail size={15} className="mt-0.5 shrink-0 text-lime-neon" />
              <a href={`mailto:${CONTACT.email}`} className="transition-colors hover:text-lime-neon">
                {CONTACT.email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin size={15} className="mt-0.5 shrink-0 text-lime-neon" />
              <span>{CONTACT.address}</span>
            </li>
          </ul>
          <div className="mt-5 rounded-xl border border-line bg-ink-3 p-4">
            <p className="font-grotesk text-xs font-bold uppercase tracking-wider text-white">Opening Hours</p>
            {CONTACT.hours.map((h) => (
              <p key={h.days} className="mt-2 text-xs text-mut">
                <span className="text-white">{h.days}:</span> {h.time}
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-mut sm:flex-row">
          <p>© 2026 PARSANI FAST FOOD. ALL RIGHTS RESERVED.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/policies/privacy" className="transition-colors hover:text-lime-neon">Privacy Policy</Link>
            <Link to="/policies/terms" className="transition-colors hover:text-lime-neon">Terms</Link>
            <Link to="/policies/refund" className="transition-colors hover:text-lime-neon">Refunds</Link>
            <Link to="/admin" className="inline-flex items-center gap-1 transition-colors hover:text-lime-neon">
              <ShieldCheck size={13} />
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
