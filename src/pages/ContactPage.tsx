import { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { CONTACT } from '@/data/products';
import { sendContactMessage } from '@/lib/orders';
import { isSupabaseConfigured } from '@/lib/supabase';

export default function ContactPage() {
  const [values, setValues] = useState({ name: '', email: '', phone: '', message: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const setField = (field: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setSent(false);
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setSent(false);
    const result = await sendContactMessage(values);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setSent(true);
    setValues({ name: '', email: '', phone: '', message: '' });
  };

  return (
    <div className="min-h-screen pb-20 pt-28">
      <div className="container-x">
        <p className="eyebrow">We are here for you</p>
        <h1 className="heading-xl mt-2 text-4xl sm:text-6xl">CONTACT US</h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-mut">
          Questions about the menu, your order, or a special request? Send us a message and our team will get back to you.
        </p>
        <div className="mt-9 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <form onSubmit={submit} className="glass-panel space-y-4 p-6 sm:p-8">
            {!isSupabaseConfigured && (
              <p role="status" className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-100">
                Message sending is disabled until the Supabase project and email delivery secrets are configured.
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs text-mut">Name
                <input required maxLength={120} value={values.name} onChange={(event) => setField('name', event.target.value)} autoComplete="name" className="mt-1.5 w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white focus:border-lime-neon focus:outline-none" />
              </label>
              <label className="text-xs text-mut">Email
                <input required type="email" maxLength={254} value={values.email} onChange={(event) => setField('email', event.target.value)} autoComplete="email" className="mt-1.5 w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white focus:border-lime-neon focus:outline-none" />
              </label>
            </div>
            <label className="block text-xs text-mut">Phone (optional)
              <input type="tel" maxLength={30} value={values.phone} onChange={(event) => setField('phone', event.target.value)} autoComplete="tel" className="mt-1.5 w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white focus:border-lime-neon focus:outline-none" />
            </label>
            <label className="block text-xs text-mut">Your message
              <textarea required minLength={5} maxLength={5000} rows={6} value={values.message} onChange={(event) => setField('message', event.target.value)} className="mt-1.5 w-full resize-y rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white focus:border-lime-neon focus:outline-none" />
            </label>
            {error && <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
            {sent && <p role="status" className="rounded-lg bg-lime-neon/10 p-3 text-sm text-lime-neon">Your message has been delivered to our team.</p>}
            <button type="submit" disabled={busy || !isSupabaseConfigured} className="btn-neon w-full sm:w-auto">
              <Send size={15} /> {busy ? 'Sending…' : 'Send message'}
            </button>
          </form>

          <aside className="space-y-4">
            <div className="glass-panel p-5">
              <h2 className="font-grotesk text-lg font-bold">Visit or call</h2>
              <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} className="mt-5 flex items-start gap-3 text-sm text-mut hover:text-lime-neon"><Phone size={17} className="mt-0.5 shrink-0 text-lime-neon" />{CONTACT.phone}</a>
              <a href={`mailto:${CONTACT.email}`} className="mt-4 flex items-start gap-3 text-sm text-mut hover:text-lime-neon"><Mail size={17} className="mt-0.5 shrink-0 text-lime-neon" />{CONTACT.email}</a>
              <p className="mt-4 flex items-start gap-3 text-sm leading-relaxed text-mut"><MapPin size={17} className="mt-0.5 shrink-0 text-lime-neon" />{CONTACT.address}</p>
            </div>
            <div className="glass-panel p-5">
              <h2 className="font-grotesk text-lg font-bold">Opening hours</h2>
              <ul className="mt-4 space-y-3">
                {CONTACT.hours.map((entry) => (
                  <li key={entry.days} className="flex justify-between gap-4 text-xs">
                    <span className="text-mut">{entry.days}</span><span className="text-right text-white">{entry.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
