import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, KeyRound } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import type { BurstKind } from '../ParticleEffects';

interface RomanticLetterProps {
  romanticLetter: string;
  senderName: string;
  onComplete: () => void;
  onBurst: (kind: BurstKind, x?: number, y?: number, count?: number) => void;
}

type EnvelopePhase = 'sealed' | 'unlocking' | 'flapOpen' | 'reading';

export function RomanticLetter({
  romanticLetter,
  senderName,
  onComplete,
  onBurst,
}: RomanticLetterProps) {
  const [phase, setPhase] = useState<EnvelopePhase>('sealed');
  const [visibleParagraphs, setVisibleParagraphs] = useState(0);

  const paragraphs = useMemo(() => {
    return romanticLetter
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
  }, [romanticLetter]);

  const handleOpen = () => {
    if (phase !== 'sealed') return;
    setPhase('unlocking');
    audioEngine.playEnvelopeOpen();

    window.setTimeout(() => {
      onBurst('gold', window.innerWidth / 2, window.innerHeight * 0.48, 45);
      onBurst('hearts', window.innerWidth / 2, window.innerHeight * 0.45, 22);
      setPhase('flapOpen');
    }, 650);

    window.setTimeout(() => {
      setPhase('reading');
    }, 1550);
  };

  useEffect(() => {
    if (phase !== 'reading') return;
    setVisibleParagraphs(0);
    const timers: number[] = [];
    paragraphs.forEach((_, idx) => {
      const t = window.setTimeout(() => {
        setVisibleParagraphs((prev) => Math.max(prev, idx + 1));
      }, 280 + idx * 450);
      timers.push(t);
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [phase, paragraphs]);

  return (
    <div className="min-h-[88dvh] flex flex-col items-center justify-between text-center px-4 py-5">
      {/* Header */}
      <div className="pt-2">
        <p className="text-[11px] tracking-[0.26em] uppercase text-amber-300/90 font-semibold mb-1">
          Chapter Four
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-white mb-1.5">
          A few words
        </h1>
        <p className="text-xs sm:text-sm text-amber-100/80">
          {phase === 'reading'
            ? 'Written straight from the heart'
            : 'The letter is closed. Unlock it with love.'}
        </p>
      </div>

      {/* Interactive Envelope / Letter Stage */}
      <div className="relative w-full max-w-[360px] my-3 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {phase !== 'reading' ? (
            <motion.div
              key="envelope-stage"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ duration: 0.45 }}
              className="relative w-full h-[240px] cursor-pointer"
              onClick={handleOpen}
            >
              {/* Envelope Back Body */}
              <div className="relative w-full h-full rounded-xl bg-gradient-to-br from-[#fdf5e6] via-[#f7e7ca] to-[#ebd2a6] shadow-[0_22px_55px_rgba(8,6,26,0.65)] border border-amber-200/70 overflow-hidden">
                {/* Gold corner filigree accents */}
                <div className="absolute inset-3 border border-amber-700/20 rounded-lg pointer-events-none" />

                {/* Inner rising letter peek when flap opens */}
                <motion.div
                  initial={{ y: 70, opacity: 0 }}
                  animate={
                    phase === 'flapOpen'
                      ? { y: -26, opacity: 1 }
                      : { y: 70, opacity: 0 }
                  }
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-x-5 top-4 h-44 rounded-lg bg-[#fffdf8] border border-amber-500/35 shadow-md p-4 text-left"
                >
                  <div className="w-16 h-1.5 rounded bg-amber-300/60 mb-2" />
                  <div className="w-3/4 h-1.5 rounded bg-amber-200/60 mb-1.5" />
                  <div className="w-2/3 h-1.5 rounded bg-amber-200/50" />
                </motion.div>

                {/* Lower diagonal envelope folds */}
                <svg
                  viewBox="0 0 360 240"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,240 L180,115 L360,240 Z"
                    fill="#f3dfb8"
                    stroke="rgba(180,120,40,0.22)"
                    strokeWidth="1"
                  />
                  <path
                    d="M0,0 L165,125 L0,240 Z"
                    fill="#f8e8c8"
                    stroke="rgba(180,120,40,0.18)"
                    strokeWidth="1"
                  />
                  <path
                    d="M360,0 L195,125 L360,240 Z"
                    fill="#f5e2bd"
                    stroke="rgba(180,120,40,0.18)"
                    strokeWidth="1"
                  />
                </svg>

                {/* Top Triangular Flap */}
                <motion.div
                  initial={{ rotateX: 0 }}
                  animate={phase === 'flapOpen' ? { rotateX: 165 } : { rotateX: 0 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
                  className="absolute inset-x-0 top-0 h-[135px] z-10 pointer-events-none"
                >
                  <svg viewBox="0 0 360 135" className="w-full h-full drop-shadow-md" preserveAspectRatio="none">
                    <path
                      d="M0,0 L360,0 L180,132 Z"
                      fill="#faeacc"
                      stroke="rgba(180,120,40,0.28)"
                      strokeWidth="1.2"
                    />
                  </svg>
                </motion.div>

                {/* Heart-shaped Wax Seal Lock */}
                <motion.div
                  animate={
                    phase === 'flapOpen'
                      ? { scale: 0.75, opacity: 0.85, y: 20 }
                      : { scale: 1, opacity: 1, y: 0 }
                  }
                  transition={{ duration: 0.4 }}
                  className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 z-20"
                >
                  <svg width="64" height="62" viewBox="0 0 64 62" className="drop-shadow-[0_6px_14px_rgba(127,29,29,0.5)]">
                    <defs>
                      <linearGradient id="waxHeartGrad" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#fb7185" />
                        <stop offset="45%" stopColor="#e11d48" />
                        <stop offset="100%" stopColor="#881337" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M32 57C32 57 6 40 6 21C6 11.8 13.4 5 22.2 5C27.5 5 30.8 7.8 32 11C33.2 7.8 36.5 5 41.8 5C50.6 5 58 11.8 58 21C58 40 32 57 32 57Z"
                      fill="url(#waxHeartGrad)"
                      stroke="#fde68a"
                      strokeWidth="2"
                    />
                    <circle cx="32" cy="25" r="3.6" fill="#2d0a15" />
                    <path d="M30.2 27L29.2 36H34.8L33.8 27H30.2Z" fill="#2d0a15" />
                  </svg>
                </motion.div>
              </div>

              {/* Animated Golden Key */}
              <motion.div
                initial={{ x: 96, y: 68, rotate: -32, opacity: 1 }}
                animate={
                  phase === 'unlocking'
                    ? { x: 0, y: 6, rotate: 90, scale: 1.05 }
                    : phase === 'flapOpen'
                      ? { x: 0, y: 6, rotate: 90, opacity: 0, scale: 0.7 }
                      : { x: 96, y: 68, rotate: [-32, -26, -32] }
                }
                transition={
                  phase === 'sealed'
                    ? { duration: 3, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.55, ease: [0.16, 1, 0.3, 1] }
                }
                className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none"
              >
                <svg width="78" height="42" viewBox="0 0 78 42" className="drop-shadow-[0_6px_14px_rgba(245,197,94,0.65)]">
                  <defs>
                    <linearGradient id="ornateKey" x1="0" y1="0" x2="78" y2="42" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#fef08a" />
                      <stop offset="50%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#b45309" />
                    </linearGradient>
                  </defs>
                  <circle cx="18" cy="21" r="12" fill="none" stroke="url(#ornateKey)" strokeWidth="5" />
                  <circle cx="18" cy="21" r="4.5" fill="url(#ornateKey)" />
                  <rect x="29" y="18.5" width="42" height="5" rx="2.5" fill="url(#ornateKey)" />
                  <rect x="56" y="23.5" width="4.5" height="9" rx="1.5" fill="url(#ornateKey)" />
                  <rect x="64" y="23.5" width="4.5" height="11" rx="1.5" fill="url(#ornateKey)" />
                </svg>
              </motion.div>
            </motion.div>
          ) : (
            /* Revealed Parchment Letter with Gradual Text Animation */
            <motion.div
              key="letter-card"
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full rounded-2xl bg-gradient-to-b from-[#fffdf8] via-[#fdf4e1] to-[#f8e9c8] border border-amber-300/70 shadow-[0_24px_60px_rgba(8,6,26,0.7)] p-6 sm:p-7 text-left max-h-[380px] overflow-y-auto custom-scrollbar"
            >
              {/* Filigree inner frame */}
              <div className="absolute inset-2.5 rounded-xl border border-amber-700/20 pointer-events-none" />

              <div className="relative z-10 space-y-3.5 text-amber-950">
                {paragraphs.map((para, idx) => (
                  <motion.p
                    key={idx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={
                      idx < visibleParagraphs
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: 8 }
                    }
                    transition={{ duration: 0.55 }}
                    className={`font-display italic leading-relaxed whitespace-pre-line ${
                      idx === 0
                        ? 'text-xl sm:text-2xl font-semibold text-amber-900'
                        : 'text-lg sm:text-xl text-amber-950/90'
                    }`}
                  >
                    {para}
                  </motion.p>
                ))}

                {visibleParagraphs >= paragraphs.length && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="pt-2 font-display italic text-lg font-semibold text-rose-800/90 text-right"
                  >
                    — {senderName || 'Your Special Someone'}
                  </motion.p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Action */}
      <div className="w-full max-w-xs pb-2">
        {phase !== 'reading' ? (
          <button
            type="button"
            onClick={handleOpen}
            disabled={phase !== 'sealed'}
            className="w-full min-h-[48px] px-6 rounded-full bg-white/14 hover:bg-white/24 active:scale-[0.98] border border-white/25 text-amber-50 text-xs font-semibold tracking-[0.2em] uppercase shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <KeyRound className="w-4 h-4 text-amber-300" />
            {phase === 'sealed' ? 'Open Your Letter' : 'Unlocking...'}
          </button>
        ) : (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => {
              audioEngine.playKeyTap(5);
              onComplete();
            }}
            className="w-full min-h-[48px] px-6 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-300 text-[#1d0f2e] font-semibold text-xs tracking-[0.2em] uppercase shadow-[0_8px_24px_rgba(245,197,94,0.45)] hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            Continue
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        )}
      </div>
    </div>
  );
}
