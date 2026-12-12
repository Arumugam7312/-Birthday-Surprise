import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { audioEngine } from '../../../utils/audioEngine';
import type { BurstKind } from '../../ParticleEffects';
import { LetterHeader } from './LetterHeader';
import { LetterCard } from './LetterCard';
import { FloatingHearts } from './FloatingHearts';
import { SoundControl } from './SoundControl';
import { FullscreenControl } from './FullscreenControl';
import { PauseControl } from './PauseControl';

interface RomanticLetterSceneProps {
  recipientName: string;
  romanticLetter: string;
  isMuted: boolean;
  isFullscreen: boolean;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onComplete: () => void;
  onBurst: (kind: BurstKind, x?: number, y?: number, count?: number) => void;
}

export function RomanticLetterScene({
  recipientName,
  romanticLetter,
  isMuted,
  isFullscreen,
  onToggleMute,
  onToggleFullscreen,
  onComplete,
  onBurst,
}: RomanticLetterSceneProps) {
  const prefersReducedMotion = useReducedMotion();

  const paragraphs = useMemo(() => {
    const resolved = romanticLetter.replace(/\{\{NAME\}\}/g, recipientName || 'Madhu');
    return resolved
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
  }, [romanticLetter, recipientName]);

  const [paused, setPaused] = useState(false);
  // Start with Stage 0 ("Dear Madhu,") visible and begin Stage 1 typing smoothly after a natural pause
  const [activeStage, setActiveStage] = useState(0);
  const [activeCharCount, setActiveCharCount] = useState(() =>
    paragraphs[0] ? Array.from(paragraphs[0]).length : 0,
  );
  const [isComplete, setIsComplete] = useState(Boolean(prefersReducedMotion));

  // Controlled progressive typewriter timer (~18–19s total pacing, fully pausable)
  useEffect(() => {
    if (prefersReducedMotion) {
      setIsComplete(true);
      return;
    }
    if (paused || isComplete || paragraphs.length === 0) {
      return;
    }

    const currentText = paragraphs[activeStage] ?? '';
    const currentLen = Array.from(currentText).length;

    // Finished typing current paragraph -> brief natural pause, then advance to next paragraph
    if (activeCharCount >= currentLen) {
      if (activeStage >= paragraphs.length - 1) {
        const doneTimer = window.setTimeout(() => {
          setIsComplete(true);
        }, 300);
        return () => window.clearTimeout(doneTimer);
      }

      const pauseMs = activeStage === 0 ? 450 : 380;
      const nextParaTimer = window.setTimeout(() => {
        setActiveStage((s) => s + 1);
        setActiveCharCount(0);
      }, pauseMs);
      return () => window.clearTimeout(nextParaTimer);
    }

    // Type next character at smooth, consistent pace (~32ms/char -> ~18.5s total)
    const charTimer = window.setTimeout(() => {
      setActiveCharCount((c) => c + 1);
    }, 32);

    return () => window.clearTimeout(charTimer);
  }, [activeStage, activeCharCount, isComplete, paragraphs, paused, prefersReducedMotion]);

  const handleHeartPulse = (x: number, y: number) => {
    audioEngine.playCatchSparkle(2);
    onBurst('hearts', x, y, 16);
  };

  return (
    <div className="w-full flex items-center justify-center py-1 px-1 sm:py-3">
      {/* Centered 9:16 Mobile Frame */}
      <div
        className="relative w-full max-w-[410px] min-h-[min(92dvh,680px)] sm:min-h-[720px] rounded-[2.4rem] border-[3px] border-[#d97799]/80 shadow-[0_26px_70px_rgba(30,8,20,0.65)] overflow-hidden flex flex-col justify-between px-4 pt-3 pb-4"
        style={{
          background:
            'linear-gradient(180deg, #fff1f5 0%, #fde0eb 42%, #fbc8dc 78%, #f8b4d0 100%)',
        }}
      >
        {/* Top-center rounded mobile notch */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-5 rounded-b-2xl bg-[#f0b4c8] shadow-inner z-20"
        />

        {/* Floating pink hearts across background (behind & around the card) */}
        <FloatingHearts paused={paused} />

        {/* Top-right Sound & Fullscreen controls */}
        <div className="relative z-30 flex items-center justify-end gap-2 pt-2">
          <SoundControl isMuted={isMuted} onToggle={onToggleMute} />
          <FullscreenControl
            isFullscreen={isFullscreen}
            onToggle={onToggleFullscreen}
          />
        </div>

        {/* Header + Cream Letter Card */}
        <div className="relative z-20 flex-1 flex flex-col items-center justify-start pt-2 pb-3 gap-2.5">
          <LetterHeader title="A Message From My Heart" />

          <LetterCard
            paragraphs={paragraphs}
            activeStage={activeStage}
            activeCharCount={activeCharCount}
            isComplete={isComplete}
            onHeartPulse={handleHeartPulse}
          />

          {/* Subtle Continue action appears only once complete letter finishes */}
          <AnimatePresence>
            {isComplete && (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                onClick={() => {
                  audioEngine.playKeyTap(5);
                  onComplete();
                }}
                className="mt-2 min-h-[42px] px-7 rounded-full bg-[#b91c52] hover:bg-[#9d174d] active:scale-[0.98] text-white font-medium text-xs tracking-[0.18em] uppercase shadow-[0_8px_20px_rgba(185,28,82,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                Continue
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom-left Pause Control & Mobile Home Indicator */}
        <div className="relative z-30 flex items-end justify-between">
          <PauseControl paused={paused} onToggle={() => setPaused((p) => !p)} />
          <div
            aria-hidden="true"
            className="absolute left-1/2 -translate-x-1/2 bottom-0.5 w-28 h-1 rounded-full bg-[#c97a96]/55"
          />
        </div>
      </div>
    </div>
  );
}
