import { useEffect } from 'react';
import { useReducedMotion } from 'motion/react';
import type { BurstKind } from '../../ParticleEffects';
import { FinalBirthdayCard } from './FinalBirthdayCard';

interface FinalBirthdaySceneProps {
  recipientName: string;
  senderName: string;
  finaleMessage: string;
  onBurst: (kind: BurstKind, x?: number, y?: number, count?: number) => void;
}

export function FinalBirthdayScene({
  recipientName,
  senderName,
  finaleMessage,
  onBurst,
}: FinalBirthdaySceneProps) {
  const prefersReducedMotion = useReducedMotion();

  // Release a few gentle floating hearts right after the signature fades in
  useEffect(() => {
    if (prefersReducedMotion) return;

    const timer = window.setTimeout(() => {
      onBurst('hearts', window.innerWidth / 2, window.innerHeight * 0.45, 16);
    }, 1350);

    return () => {
      window.clearTimeout(timer);
    };
  }, [onBurst, prefersReducedMotion]);

  return (
    <div className="min-h-[82dvh] w-full flex flex-col items-center justify-center px-3 py-6 select-none">
      <FinalBirthdayCard
        recipientName={recipientName}
        senderName={senderName}
        finaleMessage={finaleMessage}
      />
    </div>
  );
}
