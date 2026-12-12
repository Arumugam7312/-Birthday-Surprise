import { motion, useReducedMotion } from 'motion/react';
import { HeartButton } from './HeartButton';
import { CharacterIllustration } from './CharacterIllustration';
import { LetterContent } from './LetterContent';

interface LetterCardProps {
  paragraphs: string[];
  activeStage: number;
  activeCharCount: number;
  isComplete: boolean;
  onHeartPulse: (x: number, y: number) => void;
}

export function LetterCard({
  paragraphs,
  activeStage,
  activeCharCount,
  isComplete,
  onHeartPulse,
}: LetterCardProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full rounded-2xl bg-[#fffaf0] border border-[#f2a4be] shadow-[0_14px_34px_rgba(190,24,93,0.14)] px-5 pt-6 pb-14 sm:px-7 min-h-[270px] overflow-hidden"
      style={{
        backgroundImage:
          'repeating-linear-gradient(to bottom, transparent 0px, transparent 30px, rgba(236, 165, 190, 0.22) 30px, rgba(236, 165, 190, 0.22) 31px)',
        backgroundPosition: '0 22px',
      }}
    >
      {/* Thin double-line pink inner border */}
      <div
        aria-hidden="true"
        className="absolute inset-1.5 rounded-[12px] border border-[#f7cad9] pointer-events-none"
      />

      {/* Top-right circular pink heart button */}
      <div className="absolute top-3.5 right-3.5 z-20">
        <HeartButton onPulse={onHeartPulse} />
      </div>

      {/* Progressive Letter Content */}
      <div className="relative z-10 pr-2 pl-2">
        <LetterContent
          paragraphs={paragraphs}
          activeStage={activeStage}
          activeCharCount={activeCharCount}
          isComplete={isComplete}
        />
      </div>

      {/* Small decorative kittens at bottom-right inside the card */}
      <div className="absolute bottom-2.5 right-3.5 z-10">
        <CharacterIllustration />
      </div>
    </motion.div>
  );
}
