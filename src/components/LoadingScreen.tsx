import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BurgerIcon } from '@/components/Navbar';

const STEPS = ['BAKING THE BUNS', 'MELTING THE CHEESE', 'STACKING THE LAYERS', 'FIRING UP THE GRILL'];
const INTRO_SEEN_KEY = 'parsani-intro-seen';

export default function LoadingScreen() {
  const [done, setDone] = useState(() => {
    try {
      return sessionStorage.getItem(INTRO_SEEN_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [step, setStep] = useState(0);

  const finish = () => {
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // ignore
    }
    setDone(true);
  };

  useEffect(() => {
    if (done) return;
    const t1 = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 380);
    const t2 = setTimeout(finish, 1650);
    return () => {
      clearInterval(t1);
      clearTimeout(t2);
    };
  }, [done]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink"
          exit={{ y: '-100%', transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } }}
        >
          <motion.div
            initial={{ scale: 0.3, rotate: -90, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 140, damping: 14 }}
            className="flex h-24 w-24 items-center justify-center rounded-3xl border border-lime-neon/40 bg-ink-2 shadow-neon"
          >
            <BurgerIcon className="h-14 w-14" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mt-7 font-grotesk text-2xl font-bold tracking-[0.35em] text-white"
          >
            PARSANI
          </motion.div>
          <div className="mt-3 h-1 w-48 overflow-hidden rounded-full bg-line">
            <motion.div
              className="h-full bg-lime-neon"
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 1.45, ease: 'easeInOut' }}
            />
          </div>
          <div className="mt-4 h-5 font-grotesk text-[11px] font-medium tracking-[0.3em] text-mut">
            <AnimatePresence mode="wait">
              <motion.span
                key={step}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="block"
              >
                {STEPS[step]}
              </motion.span>
            </AnimatePresence>
          </div>
          <button
            onClick={finish}
            className="mt-8 rounded-full border border-line px-4 py-1.5 font-grotesk text-[10px] uppercase tracking-widest text-mut transition-colors hover:border-lime-neon hover:text-lime-neon"
          >
            Skip Intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
