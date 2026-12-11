import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import type { BurstKind } from '../ParticleEffects';

interface WishCollectionSceneProps {
  onComplete: () => void;
  onBurst: (kind: BurstKind, x?: number, y?: number, count?: number) => void;
}

interface WishItem {
  id: number;
  xPercent: number;
  yPercent: number;
  wishText: string;
  floatDelay: number;
  floatDuration: number;
}

const INITIAL_WISHES: WishItem[] = [
  {
    id: 1,
    xPercent: 20,
    yPercent: 28,
    wishText: 'May every sunrise bring you effortless joy.',
    floatDelay: 0,
    floatDuration: 4.4,
  },
  {
    id: 2,
    xPercent: 76,
    yPercent: 24,
    wishText: 'Endless adventures, hand in hand.',
    floatDelay: 0.6,
    floatDuration: 4.9,
  },
  {
    id: 3,
    xPercent: 48,
    yPercent: 46,
    wishText: 'You are my favorite wish come true.',
    floatDelay: 1.1,
    floatDuration: 4.2,
  },
  {
    id: 4,
    xPercent: 22,
    yPercent: 62,
    wishText: 'Warmth, laughter & sweet surprises all year.',
    floatDelay: 0.4,
    floatDuration: 5.2,
  },
  {
    id: 5,
    xPercent: 74,
    yPercent: 58,
    wishText: 'A lifetime of quiet magic together.',
    floatDelay: 0.9,
    floatDuration: 4.6,
  },
];

export function WishCollectionScene({ onComplete, onBurst }: WishCollectionSceneProps) {
  const [collectedIds, setCollectedIds] = useState<number[]>([]);
  const [activeWish, setActiveWish] = useState<string>('');
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const basketRef = useRef<HTMLDivElement | null>(null);

  const collectedCount = collectedIds.length;
  const totalCount = INITIAL_WISHES.length;
  const allCollected = collectedCount >= totalCount;

  const collectWish = (item: WishItem, clientX?: number, clientY?: number) => {
    if (collectedIds.includes(item.id)) return;
    const nextCount = collectedCount + 1;
    setCollectedIds((prev) => [...prev, item.id]);
    setActiveWish(item.wishText);
    audioEngine.playCatchSparkle(nextCount);

    const bx =
      clientX ??
      (basketRef.current
        ? basketRef.current.getBoundingClientRect().left +
          basketRef.current.getBoundingClientRect().width / 2
        : window.innerWidth / 2);
    const by =
      clientY ??
      (basketRef.current
        ? basketRef.current.getBoundingClientRect().top + 20
        : window.innerHeight * 0.72);

    onBurst('gold', bx, by, 34);
  };

  return (
    <div className="min-h-[88dvh] flex flex-col items-center justify-between text-center px-3 py-4 select-none">
      {/* Header */}
      <div className="pt-2">
        <p className="text-[11px] tracking-[0.26em] uppercase text-amber-300/90 font-semibold mb-1">
          Chapter One
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-white mb-1.5">
          Catch a wish
        </h1>
        <p className="text-xs sm:text-sm text-amber-100/80">
          Tap or drag each golden wish lantern into the basket
        </p>
      </div>

      {/* Interactive Sky Arena */}
      <div
        ref={arenaRef}
        className="relative w-full h-[360px] sm:h-[400px] my-2 overflow-visible"
      >
        <AnimatePresence>
          {INITIAL_WISHES.map((item) => {
            const isCollected = collectedIds.includes(item.id);
            if (isCollected) return null;

            return (
              <motion.button
                key={item.id}
                type="button"
                drag
                dragConstraints={arenaRef}
                dragElastic={0.2}
                onDragEnd={(_, info) => {
                  const basketRect = basketRef.current?.getBoundingClientRect();
                  if (basketRect && info.point.y >= basketRect.top - 50) {
                    collectWish(item, info.point.x, info.point.y);
                  }
                }}
                onClick={(e) => {
                  collectWish(item, e.clientX, e.clientY);
                }}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: [0, -14, 0, 8, 0],
                  x: [0, 6, -5, 0],
                }}
                exit={{
                  opacity: 0,
                  scale: 0.35,
                  y: 160,
                  transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
                }}
                transition={{
                  y: {
                    duration: item.floatDuration,
                    repeat: Infinity,
                    delay: item.floatDelay,
                    ease: 'easeInOut',
                  },
                  x: {
                    duration: item.floatDuration * 1.15,
                    repeat: Infinity,
                    delay: item.floatDelay,
                    ease: 'easeInOut',
                  },
                }}
                style={{
                  left: `${item.xPercent}%`,
                  top: `${item.yPercent}%`,
                }}
                aria-label={`Catch wish ${item.id}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-22 sm:h-22 rounded-full flex items-center justify-center cursor-pointer touch-none group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                {/* Iridescent bubble shell with glowing trail */}
                <span className="absolute inset-0 rounded-full bg-gradient-to-br from-white/25 via-amber-200/10 to-purple-300/20 border border-white/40 shadow-[inset_0_3px_12px_rgba(255,255,255,0.45),0_0_24px_rgba(251,191,36,0.32)] group-hover:scale-110 transition-transform duration-150" />
                {/* Specular bubble highlight */}
                <span className="absolute top-2.5 left-3.5 w-5 h-2.5 rounded-full bg-white/55 -rotate-35 blur-[0.5px]" />

                {/* Floating Golden Wish Lantern / Heart inside */}
                <svg
                  width="36"
                  height="42"
                  viewBox="0 0 36 42"
                  fill="none"
                  className="relative drop-shadow-[0_0_12px_rgba(251,191,36,0.8)]"
                >
                  <defs>
                    <linearGradient id={`wishLantern-${item.id}`} x1="6" y1="4" x2="30" y2="36" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#fef08a" />
                      <stop offset="55%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#ea580c" />
                    </linearGradient>
                  </defs>
                  {/* Lantern crown & glowing body */}
                  <path
                    d="M8 12C8 7.5 12.5 4 18 4C23.5 4 28 7.5 28 12L25 31C24.6 33 22 34 18 34C14 34 11.4 33 11 31L8 12Z"
                    fill={`url(#wishLantern-${item.id})`}
                    stroke="#fef3c7"
                    strokeWidth="1.2"
                  />
                  {/* Inner flame heart glow */}
                  <circle cx="18" cy="24" r="4.5" fill="#fffbeb" opacity="0.9" />
                  <path
                    d="M18 20.5C18 20.5 14 17.8 14 14.8C14 13.3 15.2 12.2 16.5 12.2C17.3 12.2 17.8 12.7 18 13.2C18.2 12.7 18.7 12.2 19.5 12.2C20.8 12.2 22 13.3 22 14.8C22 17.8 18 20.5 18 20.5Z"
                    fill="#fb7185"
                  />
                  {/* Trailing sparks */}
                  <circle cx="18" cy="38" r="1.5" fill="#fde68a" opacity="0.8" />
                  <circle cx="14" cy="40" r="1" fill="#fde68a" opacity="0.55" />
                </svg>
              </motion.button>
            );
          })}
        </AnimatePresence>

        {/* Active romantic wish toast */}
        <div className="absolute inset-x-4 bottom-2 flex justify-center pointer-events-none">
          <AnimatePresence mode="wait">
            {activeWish && (
              <motion.div
                key={activeWish}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28 }}
                className="px-4 py-2 rounded-2xl bg-[#180d33]/85 border border-amber-300/35 text-amber-100 text-xs sm:text-sm font-display italic shadow-lg max-w-xs"
              >
                &ldquo;{activeWish}&rdquo;
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Counter & Decorative Golden Woven Catcher Basket */}
      <div className="w-full max-w-[360px] flex flex-col items-center">
        <p className="text-base sm:text-lg font-medium text-amber-100 tracking-wider tabular-nums mb-2">
          {collectedCount} / {totalCount}
        </p>

        <div ref={basketRef} className="relative w-full h-[118px] flex items-center justify-center">
          {/* Decorative woven basket SVG with fairy-light rim */}
          <svg
            viewBox="0 0 340 120"
            className="w-full h-full drop-shadow-[0_12px_28px_rgba(245,158,11,0.28)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="basketRim" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#d97706" />
                <stop offset="50%" stopColor="#fde68a" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
              <linearGradient id="basketFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#78350f" stopOpacity="0.45" />
              </linearGradient>
            </defs>

            {/* Left & Right posts */}
            <line x1="22" y1="14" x2="22" y2="96" stroke="url(#basketRim)" strokeWidth="4" strokeLinecap="round" />
            <circle cx="22" cy="14" r="5" fill="#fde68a" />
            <line x1="318" y1="14" x2="318" y2="96" stroke="url(#basketRim)" strokeWidth="4" strokeLinecap="round" />
            <circle cx="318" cy="14" r="5" fill="#fde68a" />

            {/* Net body */}
            <path
              d="M22,20 Q170,42 318,20 L278,96 Q170,114 62,96 Z"
              fill="url(#basketFill)"
              stroke="url(#basketRim)"
              strokeWidth="2.5"
            />

            {/* Woven diagonal lattice lines */}
            <path
              d="M46,24 L95,100 M88,28 L138,104 M134,31 L182,106 M182,31 L228,104 M230,29 L266,98 M276,24 L290,72"
              stroke="rgba(253, 230, 138, 0.35)"
              strokeWidth="1.2"
            />
            <path
              d="M294,24 L245,100 M252,28 L202,104 M206,31 L158,106 M158,31 L112,104 M110,29 L74,98 M64,24 L50,72"
              stroke="rgba(253, 230, 138, 0.35)"
              strokeWidth="1.2"
            />

            {/* Fairy light beads along top rim */}
            {[42, 76, 114, 152, 188, 226, 264, 298].map((cx, i) => (
              <circle
                key={i}
                cx={cx}
                cy={22 + Math.sin((i / 7) * Math.PI) * 8}
                r="2.8"
                fill="#fef08a"
              />
            ))}
          </svg>

          {/* Collected glowing wish hearts inside the basket */}
          <div className="absolute top-3 inset-x-10 flex items-center justify-center gap-2 pointer-events-none">
            {collectedIds.map((id) => (
              <motion.div
                key={id}
                initial={{ scale: 0, y: -30 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                className="w-7 h-7 rounded-full bg-gradient-to-b from-amber-200 to-amber-500 shadow-[0_0_14px_rgba(251,191,36,0.9)] flex items-center justify-center"
              >
                <span className="text-[11px] text-rose-600">♥</span>
              </motion.div>
            ))}
          </div>

          {/* NEXT button appears cleanly over basket when all 5 wishes are caught */}
          {allCollected && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={() => {
                audioEngine.playKeyTap(6);
                onComplete();
              }}
              className="absolute bottom-2 min-h-[44px] px-8 py-2 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-300 text-[#1d0f2e] font-semibold text-sm tracking-[0.18em] uppercase shadow-[0_0_24px_rgba(251,191,36,0.65)] hover:brightness-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
}
