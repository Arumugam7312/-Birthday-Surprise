import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { audioEngine } from '../../../utils/audioEngine';
import type { BurstKind } from '../../ParticleEffects';
import { AnimatedGift } from './AnimatedGift';

interface OneLastThingSceneProps {
  onComplete: () => void;
  onBurst: (kind: BurstKind, x?: number, y?: number, count?: number) => void;
}

export function OneLastThingScene({ onComplete, onBurst }: OneLastThingSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const [tapCount, setTapCount] = useState(0);
  const [isOpening, setIsOpening] = useState(false);

  const tapCountRef = useRef(0);
  const lastTapAtRef = useRef(0);
  const openingStartedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
    };
  }, []);

  const handleGiftTap = useCallback(
    (clientX: number, clientY: number) => {
      if (openingStartedRef.current || tapCountRef.current >= 3) return;

      // Prevent accidental rapid double-counting on mouse/touch
      const now = performance.now();
      if (now - lastTapAtRef.current < 260) return;
      lastTapAtRef.current = now;

      const next = tapCountRef.current + 1;
      tapCountRef.current = next;
      setTapCount(next);

      if (next === 1) {
        audioEngine.playGiftTap(1);
        onBurst('hearts', clientX, clientY - 12, 16);
      } else if (next === 2) {
        audioEngine.playGiftTap(2);
        onBurst('gold', clientX, clientY - 14, 24);
      } else if (next === 3) {
        openingStartedRef.current = true;
        setIsOpening(true);
        audioEngine.playGiftOpen();
        onBurst('gold', clientX, clientY - 16, 42);

        // Release floating hearts & celebratory confetti as lid lifts
        burstTimerRef.current = window.setTimeout(() => {
          onBurst('hearts', clientX, clientY - 24, 28);
          onBurst('confetti', clientX, clientY - 30, 34);
        }, prefersReducedMotion ? 120 : 340);

        // Transition to the final birthday message card after opening completes
        timerRef.current = window.setTimeout(() => {
          onComplete();
        }, prefersReducedMotion ? 750 : 2100);
      }
    },
    [onBurst, onComplete, prefersReducedMotion],
  );

  return (
    <div className="min-h-[84dvh] flex flex-col items-center justify-center text-center px-4 py-6 select-none">
      {/* Centered Headings matching Reference 2 typography hierarchy in original dark-purple & gold theme */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="mb-3"
      >
        <h1 className="font-display italic text-4xl sm:text-5xl font-semibold text-white tracking-wide drop-shadow-[0_4px_22px_rgba(251,191,36,0.28)] mb-2">
          One Last Thing...
        </h1>
        <p className="font-display italic text-lg sm:text-xl text-rose-200/90 tracking-wide">
          {isOpening ? 'Opening your surprise...' : 'Tap the gift'}
        </p>
      </motion.div>

      {/* Center Interactive Purple & Gold Gift Box */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
      >
        <AnimatedGift
          tapCount={tapCount}
          isOpening={isOpening}
          onTap={handleGiftTap}
        />
      </motion.div>
    </div>
  );
}
