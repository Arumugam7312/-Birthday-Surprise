import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Flame } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import type { BurstKind } from '../ParticleEffects';

interface LanternReleaseSceneProps {
  onComplete: () => void;
  onBurst: (kind: BurstKind, x?: number, y?: number, count?: number) => void;
}

interface SkyLantern {
  id: number;
  xPercent: number;
  whisper: string;
  swayOffset: number;
}

const SKY_LANTERNS: SkyLantern[] = [
  { id: 1, xPercent: 16, whisper: 'HAPPY BIRTHDAY, MY LOVE', swayOffset: -14 },
  { id: 2, xPercent: 39, whisper: 'YOU ARE MY FAVORITE PERSON', swayOffset: 10 },
  { id: 3, xPercent: 62, whisper: 'YOU ARE MY WHOLE HEART', swayOffset: -12 },
  { id: 4, xPercent: 84, whisper: 'HERE IS TO ANOTHER YEAR', swayOffset: 14 },
];

export function LanternReleaseScene({
  onComplete,
  onBurst,
}: LanternReleaseSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const [releasedIds, setReleasedIds] = useState<number[]>([]);
  const [activeWhisper, setActiveWhisper] = useState<string>('');
  const [isCompleting, setIsCompleting] = useState(false);

  const timersRef = useRef<number[]>([]);
  const transitionStartedRef = useRef(false);
  const autoReleasingRef = useRef(false);

  const allReleased = releasedIds.length >= SKY_LANTERNS.length;

  // Clean up any scheduled timers if user exits early
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  // Once all 4 lanterns are released, let them finish floating into the night sky,
  // trigger a subtle golden sparkle, then transition smoothly to "One Last Thing..."
  useEffect(() => {
    if (!allReleased || transitionStartedRef.current) return;
    transitionStartedRef.current = true;
    setIsCompleting(true);

    const sparkleDelay = prefersReducedMotion ? 400 : 1800;
    const transitionDelay = prefersReducedMotion ? 900 : 3400;

    const sparkleTimer = window.setTimeout(() => {
      audioEngine.playUnlockChime();
      onBurst('gold', window.innerWidth / 2, window.innerHeight * 0.36, 36);
    }, sparkleDelay);

    const completeTimer = window.setTimeout(() => {
      onComplete();
    }, transitionDelay);

    timersRef.current.push(sparkleTimer, completeTimer);
  }, [allReleased, onBurst, onComplete, prefersReducedMotion]);

  const releaseSingle = (lantern: SkyLantern, clientX?: number, clientY?: number) => {
    if (releasedIds.includes(lantern.id) || transitionStartedRef.current) return;
    setReleasedIds((prev) => (prev.includes(lantern.id) ? prev : [...prev, lantern.id]));
    setActiveWhisper(lantern.whisper);
    audioEngine.playLanternRelease();
    onBurst(
      'gold',
      clientX ?? (window.innerWidth * lantern.xPercent) / 100,
      clientY ?? window.innerHeight * 0.65,
      28,
    );
  };

  const releaseAllRemaining = () => {
    if (autoReleasingRef.current || allReleased) return;
    const remaining = SKY_LANTERNS.filter((l) => !releasedIds.includes(l.id));
    if (remaining.length === 0) return;

    autoReleasingRef.current = true;

    remaining.forEach((lantern, idx) => {
      const tId = window.setTimeout(() => {
        setReleasedIds((prev) => (prev.includes(lantern.id) ? prev : [...prev, lantern.id]));
        setActiveWhisper(lantern.whisper);
        audioEngine.playLanternRelease();
        onBurst('gold', (window.innerWidth * lantern.xPercent) / 100, window.innerHeight * 0.6, 24);
      }, idx * 280);
      timersRef.current.push(tId);
    });
  };

  return (
    <div className="min-h-[88dvh] flex flex-col items-center justify-between text-center px-4 py-5 select-none">
      {/* Header matching Reference 1 */}
      <div className="pt-2">
        <p className="text-[11px] tracking-[0.26em] uppercase text-amber-300/90 font-semibold mb-1">
          Final Chapter
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-white mb-1.5">
          Release a wish
        </h1>
        <p className="text-xs sm:text-sm text-amber-100/80 max-w-xs mx-auto">
          Tap each lantern to light it and let it fly into the night sky.
        </p>
      </div>

      {/* Sky Arena */}
      <div className="relative w-full h-[360px] sm:h-[390px] my-2 overflow-visible flex flex-col items-center justify-center">
        {/* Whispering Romantic Text as Lanterns Rise */}
        <AnimatePresence mode="wait">
          {activeWhisper && (
            <motion.p
              key={activeWhisper}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45 }}
              className="font-display italic text-2xl sm:text-3xl font-semibold text-amber-100 tracking-wide drop-shadow-[0_4px_20px_rgba(251,191,36,0.45)] px-4"
            >
              {activeWhisper}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Interactive Sky Lanterns */}
        {SKY_LANTERNS.map((lantern, idx) => {
          const isReleased = releasedIds.includes(lantern.id);
          return (
            <motion.button
              key={lantern.id}
              type="button"
              disabled={isReleased}
              onClick={(e) => releaseSingle(lantern, e.clientX, e.clientY)}
              initial={{ y: 0, x: 0, opacity: 1, scale: 1 }}
              animate={
                isReleased
                  ? prefersReducedMotion
                    ? { y: -180, opacity: 0 }
                    : {
                        y: -470 - idx * 35,
                        x: [
                          0,
                          lantern.swayOffset,
                          -lantern.swayOffset * 0.6,
                          lantern.swayOffset * 0.4,
                        ],
                        scale: [1, 0.96, 0.72, 0.5],
                        opacity: [1, 1, 0.9, 0],
                      }
                  : prefersReducedMotion
                    ? { y: 0 }
                    : {
                        y: [0, -8, 0],
                      }
              }
              transition={
                isReleased
                  ? {
                      duration: prefersReducedMotion ? 0.9 : 3.6,
                      ease: [0.22, 1, 0.36, 1],
                    }
                  : {
                      duration: 3.4 + idx * 0.4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }
              }
              style={{
                left: `${lantern.xPercent}%`,
                bottom: '12px',
              }}
              aria-label={`Release wish lantern ${lantern.id}`}
              className={`absolute -translate-x-1/2 z-10 rounded-2xl p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                isReleased ? 'pointer-events-none' : 'cursor-pointer group'
              }`}
            >
              <div className="relative flex flex-col items-center">
                {/* Warm outer halo (brightens when lit/released) */}
                <div
                  className={`absolute -inset-2 rounded-full blur-xl transition-all duration-500 ${
                    isReleased
                      ? 'bg-amber-300/55 scale-125'
                      : 'bg-amber-400/25 group-hover:bg-amber-300/40'
                  }`}
                />

                <svg
                  width="64"
                  height="80"
                  viewBox="0 0 64 80"
                  fill="none"
                  className="relative drop-shadow-[0_0_18px_rgba(251,191,36,0.65)] group-hover:scale-105 transition-transform"
                >
                  <defs>
                    <linearGradient
                      id={`skyLantern-${lantern.id}`}
                      x1="10"
                      y1="6"
                      x2="54"
                      y2="66"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#fef3c7" />
                      <stop offset="45%" stopColor="#fbbf24" />
                      <stop offset="100%" stopColor="#ea580c" />
                    </linearGradient>
                  </defs>
                  {/* Paper Lantern Body */}
                  <path
                    d="M12 22C12 12 21 6 32 6C43 6 52 12 52 22L45 58C44 62 39 64 32 64C25 64 20 62 19 58L12 22Z"
                    fill={`url(#skyLantern-${lantern.id})`}
                    stroke="#fef3c7"
                    strokeWidth="1.4"
                  />
                  {/* Vertical ribs */}
                  <path
                    d="M24 8C22 25 22 45 24 62 M40 8C42 25 42 45 40 62"
                    stroke="rgba(180, 83, 9, 0.35)"
                    strokeWidth="1"
                  />
                  {/* Bottom Rim */}
                  <ellipse cx="32" cy="62" rx="12" ry="3.2" fill="#7c2d12" />
                  {/* Inner glowing flame */}
                  <ellipse cx="32" cy="54" rx="7" ry="9" fill="#fffbeb" opacity="0.92" />
                  <path d="M32 45C35 50 36 55 32 58C28 55 29 50 32 45Z" fill="#f97316" />
                  {/* Subtle golden particle trail */}
                  <circle cx="32" cy="71" r="1.8" fill="#fde68a" opacity={isReleased ? 1 : 0.85} />
                  <circle cx="28" cy="76" r="1.2" fill="#fde68a" opacity={isReleased ? 0.85 : 0.5} />
                  <circle cx="36" cy="75" r="1.2" fill="#fde68a" opacity={isReleased ? 0.85 : 0.55} />
                  {isReleased && (
                    <>
                      <circle cx="30" cy="82" r="1.1" fill="#fbbf24" opacity="0.7" />
                      <circle cx="34" cy="85" r="0.9" fill="#fef3c7" opacity="0.6" />
                    </>
                  )}
                </svg>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Bottom Controls & Release Progress */}
      <div className="w-full max-w-sm pb-2 flex flex-col items-center gap-2.5">
        {releasedIds.length > 0 && (
          <p className="text-[11px] tracking-[0.2em] uppercase text-amber-200/75 tabular-nums">
            {isCompleting
              ? 'All 4 wishes glowing in the sky...'
              : `${releasedIds.length} of ${SKY_LANTERNS.length} wishes released`}
          </p>
        )}

        {!allReleased && (
          <button
            type="button"
            onClick={releaseAllRemaining}
            className="w-full min-h-[50px] px-6 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 text-[#1d0f2e] font-semibold text-xs tracking-[0.18em] uppercase shadow-[0_10px_28px_rgba(245,158,11,0.45)] hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Flame className="w-4 h-4" />
            Release The Lanterns
          </button>
        )}
      </div>
    </div>
  );
}
