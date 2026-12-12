import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import type { BurstKind } from '../ParticleEffects';

interface BalloonPopSceneProps {
  miniMessages: [string, string, string, string];
  finalMessage: string;
  onComplete: () => void;
  onBurst: (kind: BurstKind, x?: number, y?: number, count?: number) => void;
}

interface BalloonSpec {
  id: number;
  label: string;
  word: string;
  lightColor: string;
  midColor: string;
  darkColor: string;
  ribbonColor: string;
  floatDuration: number;
  floatDelay: number;
}

const BALLOONS: BalloonSpec[] = [
  {
    id: 0,
    label: 'Blue balloon',
    word: 'You',
    lightColor: '#e0f2fe',
    midColor: '#7dd3fc',
    darkColor: '#3b82f6',
    ribbonColor: '#60a5fa',
    floatDuration: 3.8,
    floatDelay: 0,
  },
  {
    id: 1,
    label: 'Pink balloon',
    word: 'are',
    lightColor: '#fdf2f8',
    midColor: '#fbcfe8',
    darkColor: '#ec4899',
    ribbonColor: '#f472b6',
    floatDuration: 4.2,
    floatDelay: 0.4,
  },
  {
    id: 2,
    label: 'Green balloon',
    word: 'so',
    lightColor: '#ecfdf5',
    midColor: '#86efac',
    darkColor: '#10b981',
    ribbonColor: '#34d399',
    floatDuration: 4.0,
    floatDelay: 0.8,
  },
  {
    id: 3,
    label: 'Purple balloon',
    word: 'special',
    lightColor: '#f5f3ff',
    midColor: '#ddd6fe',
    darkColor: '#8b5cf6',
    ribbonColor: '#a78bfa',
    floatDuration: 4.4,
    floatDelay: 0.2,
  },
];

function GlossyBalloonSvg({ spec }: { spec: BalloonSpec }) {
  const gradId = `balloonGrad-${spec.id}`;
  const sheenId = `balloonSheen-${spec.id}`;
  return (
    <svg
      viewBox="0 0 110 155"
      className="w-24 h-32 sm:w-28 sm:h-36 drop-shadow-[0_14px_22px_rgba(131,24,67,0.16)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor={spec.lightColor} stopOpacity="0.96" />
          <stop offset="52%" stopColor={spec.midColor} stopOpacity="0.92" />
          <stop offset="100%" stopColor={spec.darkColor} stopOpacity="0.96" />
        </radialGradient>
        <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Balloon body */}
      <path
        d="M55 8 C28 8 12 29 12 56 C12 85 36 105 55 110 C74 105 98 85 98 56 C98 29 82 8 55 8 Z"
        fill={`url(#${gradId})`}
      />

      {/* Specular glossy highlight */}
      <ellipse
        cx="35"
        cy="38"
        rx="11"
        ry="19"
        transform="rotate(-22 35 38)"
        fill={`url(#${sheenId})`}
      />
      <circle cx="44" cy="23" r="3.5" fill="#ffffff" opacity="0.75" />

      {/* Balloon knot */}
      <polygon points="49,109 61,109 55,116" fill={spec.darkColor} />

      {/* Satin ribbon bow */}
      <path
        d="M55 115 C42 108 32 117 42 123 C48 126 53 119 55 116 C57 119 62 126 68 123 C78 117 68 108 55 115 Z"
        fill={spec.ribbonColor}
        opacity="0.9"
      />
      {/* Curly trailing ribbons */}
      <path
        d="M54 116 Q42 132 50 144 Q55 150 47 154"
        fill="none"
        stroke={spec.ribbonColor}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M56 116 Q68 130 61 143 Q57 149 65 153"
        fill="none"
        stroke={spec.ribbonColor}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BalloonPopScene({
  miniMessages,
  finalMessage,
  onComplete,
  onBurst,
}: BalloonPopSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const [poppedIds, setPoppedIds] = useState<number[]>([]);
  const [activeMiniMsg, setActiveMiniMsg] = useState<string>('');

  const remaining = BALLOONS.length - poppedIds.length;
  const allPopped = remaining === 0;

  const handlePop = (balloon: BalloonSpec, e: React.MouseEvent<HTMLButtonElement>) => {
    if (poppedIds.includes(balloon.id)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const nextPopped = [...poppedIds, balloon.id];
    setPoppedIds(nextPopped);
    setActiveMiniMsg(miniMessages[balloon.id] || '');
    audioEngine.playBalloonPop(balloon.id);
    onBurst('confetti', cx, cy, 32);

    if (nextPopped.length === BALLOONS.length) {
      window.setTimeout(() => {
        audioEngine.playCelebration();
        onBurst('hearts', window.innerWidth / 2, window.innerHeight * 0.48, 44);
        onBurst('confetti', window.innerWidth / 2, window.innerHeight * 0.44, 65);
        onBurst('gold', window.innerWidth / 2, window.innerHeight * 0.46, 36);
      }, 280);
    }
  };

  return (
    <div className="min-h-[86dvh] flex flex-col items-center justify-center px-3 py-5">
      <motion.div
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[410px] min-h-[540px] rounded-[2rem] bg-gradient-to-b from-[#fff7fa] via-[#fde8f0] to-[#fad4e4] border border-white/80 shadow-[0_24px_60px_rgba(157,23,77,0.18)] px-5 py-7 sm:px-7 sm:py-8 flex flex-col items-center justify-between text-center"
      >
        <div
          aria-hidden="true"
          className="absolute inset-3 rounded-[1.5rem] border border-pink-300/45 pointer-events-none"
        />

        {/* Header & Remaining Count */}
        <div className="relative z-10 pt-1">
          <h1 className="font-display italic text-3xl sm:text-4xl font-semibold text-[#831843] mb-1">
            Pop all 4 balloons
          </h1>
          <p className="text-xs font-medium text-[#9d174d]/75 tabular-nums">
            {allPopped
              ? 'All 4 balloons popped!'
              : `${remaining} ${remaining === 1 ? 'balloon' : 'balloons'} remaining`}
          </p>
        </div>

        {/* Center Balloon Grid or Grand Finale Message */}
        <div className="relative z-10 w-full flex-1 flex flex-col items-center justify-center my-4">
          <AnimatePresence mode="wait">
            {!allPopped ? (
              <motion.div
                key="balloon-grid"
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35 }}
                className="w-full"
              >
                <div className="grid grid-cols-2 gap-y-5 gap-x-4 place-items-center max-w-[290px] mx-auto">
                  {BALLOONS.map((balloon) => {
                    const isPopped = poppedIds.includes(balloon.id);
                    return (
                      <div
                        key={balloon.id}
                        className="relative w-28 h-36 flex items-center justify-center"
                      >
                        <AnimatePresence mode="wait">
                          {!isPopped ? (
                            <motion.button
                              key="intact"
                              type="button"
                              onClick={(e) => handlePop(balloon, e)}
                              aria-label={`Pop ${balloon.label}`}
                              whileHover={prefersReducedMotion ? undefined : { scale: 1.07 }}
                              whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                              animate={
                                prefersReducedMotion
                                  ? undefined
                                  : {
                                      y: [0, -10, 0],
                                      rotate: [-1.5, 1.5, -1.5],
                                    }
                              }
                              transition={{
                                y: {
                                  duration: balloon.floatDuration,
                                  repeat: Infinity,
                                  delay: balloon.floatDelay,
                                  ease: 'easeInOut',
                                },
                                rotate: {
                                  duration: balloon.floatDuration * 1.2,
                                  repeat: Infinity,
                                  delay: balloon.floatDelay,
                                  ease: 'easeInOut',
                                },
                              }}
                              exit={{
                                scale: [1, 1.28, 0],
                                opacity: 0,
                                transition: { duration: 0.22 },
                              }}
                              className="cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 rounded-full p-1"
                            >
                              <GlossyBalloonSvg spec={balloon} />
                            </motion.button>
                          ) : (
                            <motion.span
                              key="revealed-word"
                              initial={{ opacity: 0, scale: 0.6 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                              className="font-display italic text-2xl sm:text-3xl font-semibold text-[#9d174d]"
                            >
                              {balloon.word}
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>

                {/* Mini-message toast on each pop */}
                <div className="min-h-[40px] mt-4 px-2 flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    {activeMiniMsg && (
                      <motion.p
                        key={activeMiniMsg}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.25 }}
                        className="text-xs sm:text-sm text-[#831843]/85 font-medium max-w-[280px]"
                      >
                        {activeMiniMsg}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="all-popped-finale"
                initial={{ opacity: 0, scale: 0.85, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center px-3 py-4"
              >
                <p className="font-display italic text-4xl sm:text-[2.6rem] font-semibold text-[#9d174d] leading-tight mb-4">
                  You are so special ❤️
                </p>
                <p className="text-xs sm:text-sm text-[#831843]/85 leading-relaxed max-w-[290px] mb-6">
                  {finalMessage}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playUnlockChime();
                    onComplete();
                  }}
                  className="min-h-[48px] px-8 rounded-full bg-gradient-to-r from-[#be185d] to-[#ec4899] hover:brightness-105 active:scale-[0.98] text-white font-semibold text-xs tracking-[0.18em] uppercase shadow-[0_10px_24px_rgba(190,24,93,0.34)] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Quiet bottom hint while popping */}
        <div className="relative z-10 min-h-[20px]">
          {!allPopped && (
            <p className="text-[11px] text-[#9d174d]/65">
              Tap each balloon to reveal its secret word
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
