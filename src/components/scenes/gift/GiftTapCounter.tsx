import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface GiftTapCounterProps {
  tapCount: number;
}

export function GiftTapCounter({ tapCount }: GiftTapCounterProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {tapCount > 0 && (
        <motion.div
          key={tapCount}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.45, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={{ type: 'spring', stiffness: 460, damping: 20 }}
          aria-live="polite"
          aria-label={`Gift tap ${tapCount} of 3`}
          className="absolute -top-2 -right-2 z-30 w-9 h-9 rounded-full bg-gradient-to-br from-rose-500 via-pink-500 to-rose-600 border-2 border-amber-200/90 text-white font-bold text-sm tabular-nums flex items-center justify-center shadow-[0_6px_18px_rgba(244,63,94,0.55)] pointer-events-none select-none"
        >
          {tapCount}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
