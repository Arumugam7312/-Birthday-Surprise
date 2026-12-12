import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Heart } from 'lucide-react';

interface HeartButtonProps {
  onPulse?: (x: number, y: number) => void;
}

export function HeartButton({ onPulse }: HeartButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const [pulseCount, setPulseCount] = useState(0);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setPulseCount((c) => c + 1);
    const rect = e.currentTarget.getBoundingClientRect();
    onPulse?.(rect.left + rect.width / 2, rect.top + rect.height / 2);
  };

  return (
    <div className="relative">
      <motion.button
        type="button"
        onClick={handleClick}
        aria-label="Send love"
        whileTap={prefersReducedMotion ? undefined : { scale: 0.86 }}
        animate={
          pulseCount > 0 && !prefersReducedMotion
            ? { scale: [1, 1.24, 0.96, 1] }
            : undefined
        }
        transition={{ duration: 0.35 }}
        className="w-8 h-8 rounded-full bg-gradient-to-br from-[#ec4899] to-[#db2777] hover:brightness-105 text-white flex items-center justify-center shadow-[0_4px_12px_rgba(219,39,119,0.38)] cursor-pointer"
      >
        <Heart className="w-4 h-4 fill-white" />
      </motion.button>

      {/* Subtle mini floating heart burst inside button corner */}
      <AnimatePresence>
        {pulseCount > 0 && !prefersReducedMotion && (
          <motion.span
            key={pulseCount}
            initial={{ opacity: 0.95, y: 0, scale: 0.7 }}
            animate={{ opacity: 0, y: -26, scale: 1.15 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            aria-hidden="true"
            className="absolute left-1/2 -translate-x-1/2 -top-2 pointer-events-none text-pink-500 text-sm"
          >
            ♥
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
