import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '@/store/StoreContext';

export default function Toast() {
  const { toast } = useStore();

  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            className="flex items-center gap-2.5 rounded-full border border-lime-neon/50 bg-ink-2/95 px-5 py-3 text-sm font-medium text-white shadow-neon backdrop-blur-md"
          >
            <CheckCircle2 size={16} className="shrink-0 text-lime-neon" />
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
