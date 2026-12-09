import { motion } from 'framer-motion';
import { Clock, Leaf, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const VALUES = [
  {
    icon: <Leaf size={19} />,
    title: '100% vegetarian',
    text: 'Every burger, pizza, puff and special is made for a pure vegetarian kitchen.',
  },
  {
    icon: <Sparkles size={19} />,
    title: 'Fresh to order',
    text: 'Our menu is prepared fresh with house-crafted sauces and the flavours Parsani loves.',
  },
  {
    icon: <Clock size={19} />,
    title: 'Made for your moment',
    text: 'From a quick coffee break to a family pizza night, there is something for every craving.',
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen pb-20 pt-24">
      <section className="grid-bg relative overflow-hidden border-b border-line py-20 sm:py-28">
        <div className="pointer-events-none absolute -right-20 top-0 h-96 w-96 rounded-full bg-lime-neon/10 blur-[120px]" />
        <div className="container-x relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="eyebrow">Good food. Big cravings.</p>
            <h1 className="heading-xl mt-3 max-w-4xl text-5xl sm:text-7xl">
              THIS IS <span className="text-lime-neon">PARSANI.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-mut sm:text-lg">
              PARSANI FAST FOOD brings together stacked vegetarian burgers, hand-stretched molten pizzas,
              flaky bakery puffs, cold-blended coffees and global favourites — crafted fresh to order.
              Cravings have no limits.
            </p>
            <Link to="/menu" className="btn-neon mt-8">Explore the menu</Link>
          </motion.div>
        </div>
      </section>
      <section className="container-x py-16 sm:py-20">
        <p className="eyebrow">What matters to us</p>
        <h2 className="heading-xl mt-2 text-3xl sm:text-5xl">FRESH. VEGETARIAN. FULL OF FLAVOUR.</h2>
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {VALUES.map((value, index) => (
            <motion.article
              key={value.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              className="glass-panel p-6"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lime-neon/10 text-lime-neon">{value.icon}</span>
              <h3 className="mt-5 font-grotesk text-xl font-bold">{value.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mut">{value.text}</p>
            </motion.article>
          ))}
        </div>
      </section>
    </div>
  );
}
