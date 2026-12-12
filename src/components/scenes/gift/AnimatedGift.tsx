import { motion, useReducedMotion } from 'motion/react';
import { GiftTapCounter } from './GiftTapCounter';

interface AnimatedGiftProps {
  tapCount: number;
  isOpening: boolean;
  onTap: (clientX: number, clientY: number) => void;
}

export function AnimatedGift({ tapCount, isOpening, onTap }: AnimatedGiftProps) {
  const prefersReducedMotion = useReducedMotion();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isOpening) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2;
    const y = e.clientY || rect.top + rect.height / 2;
    onTap(x, y);
  };

  return (
    <div className="relative flex flex-col items-center justify-center my-4">
      {/* Ambient magical purple & golden aura behind the gift */}
      <motion.div
        aria-hidden="true"
        animate={
          isOpening
            ? { scale: 1.55, opacity: 0.95 }
            : tapCount > 0
              ? { scale: 1 + tapCount * 0.08, opacity: 0.55 + tapCount * 0.12 }
              : { scale: [0.96, 1.06, 0.96], opacity: [0.4, 0.62, 0.4] }
        }
        transition={
          isOpening || tapCount > 0
            ? { duration: 0.65, ease: 'easeOut' }
            : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
        }
        className="absolute w-48 h-48 rounded-full blur-3xl pointer-events-none"
        style={{
          background: isOpening
            ? 'radial-gradient(circle, rgba(253,224,71,0.75) 0%, rgba(244,114,182,0.4) 48%, transparent 74%)'
            : 'radial-gradient(circle, rgba(251,191,36,0.38) 0%, rgba(168,85,247,0.34) 52%, transparent 76%)',
        }}
      />

      {/* Rising golden light beams when gift opens on 3rd tap */}
      {isOpening && !prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scaleY: 0.2, scaleX: 0.6 }}
          animate={{ opacity: [0, 0.95, 0.75], scaleY: [0.2, 1.25, 1.35], scaleX: [0.6, 1.1, 1.2] }}
          transition={{ duration: 1.1, delay: 0.22, ease: 'easeOut' }}
          className="absolute -top-24 w-44 h-44 pointer-events-none origin-bottom blur-xl"
          style={{
            background:
              'conic-gradient(from 155deg at 50% 100%, transparent 0deg, rgba(254,240,138,0.85) 22deg, rgba(251,191,36,0.45) 48deg, transparent 70deg)',
          }}
        />
      )}

      {/* Interactive Gift Container */}
      <motion.button
        type="button"
        onClick={handleClick}
        disabled={isOpening}
        aria-label={
          isOpening
            ? 'Opening your birthday gift'
            : `Tap the birthday gift (${tapCount} of 3 taps)`
        }
        whileTap={prefersReducedMotion || isOpening ? undefined : { scale: 0.93 }}
        animate={
          isOpening
            ? prefersReducedMotion
              ? { scale: 1.04 }
              : { y: [0, -10, -4], scale: [1, 1.08, 1.04] }
            : prefersReducedMotion
              ? { y: 0 }
              : { y: [0, -7, 0] }
        }
        transition={
          isOpening
            ? { duration: 0.7, ease: 'easeOut' }
            : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
        }
        className={`relative p-3 rounded-3xl touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
          isOpening ? 'cursor-default' : 'cursor-pointer'
        }`}
      >
        {/* Tap bounce wrapper keyed on tapCount so each tap triggers a clean bounce */}
        <motion.div
          key={`tap-bounce-${tapCount}`}
          initial={false}
          animate={
            tapCount === 0 || isOpening || prefersReducedMotion
              ? { scale: 1, rotate: 0 }
              : tapCount === 1
                ? { scale: [1, 1.13, 0.94, 1.04, 1], rotate: [0, -5, 5, -2, 0] }
                : { scale: [1, 1.16, 0.92, 1.05, 1], rotate: [0, 6, -6, 3, 0] }
          }
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          {/* Circular Tap Counter Badge (only visible after tap 1) */}
          <GiftTapCounter tapCount={tapCount} />

          {/* Rising decorative mini sparkles when tapped */}
          {tapCount > 0 && !prefersReducedMotion && (
            <motion.div
              key={`burst-hearts-${tapCount}`}
              initial={{ opacity: 0.95, y: 0, scale: 0.7 }}
              animate={{ opacity: 0, y: -44, scale: 1.2 }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              aria-hidden="true"
              className="absolute -top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 pointer-events-none"
            >
              <span className="text-rose-400 text-sm">♥</span>
              <span className="text-amber-300 text-xs">✦</span>
              <span className="text-pink-300 text-sm">♥</span>
            </motion.div>
          )}

          {/* Purple & Gold Illustrated Gift Box */}
          <svg
            width="164"
            height="164"
            viewBox="0 0 180 180"
            fill="none"
            className="drop-shadow-[0_18px_36px_rgba(10,4,26,0.7)]"
          >
            <defs>
              <linearGradient id="purpleBoxBody" x1="28" y1="74" x2="152" y2="162" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#7e22ce" />
                <stop offset="55%" stopColor="#581c87" />
                <stop offset="100%" stopColor="#3b0764" />
              </linearGradient>
              <linearGradient id="purpleBoxLid" x1="22" y1="54" x2="158" y2="82" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#9333ea" />
                <stop offset="55%" stopColor="#6b21a8" />
                <stop offset="100%" stopColor="#4c1d95" />
              </linearGradient>
              <linearGradient id="goldRibbon" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="35%" stopColor="#fcd34d" />
                <stop offset="70%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
              <radialGradient id="insideWarmGlow" cx="50%" cy="65%" r="55%">
                <stop offset="0%" stopColor="#fffbeb" />
                <stop offset="50%" stopColor="#fde047" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Soft ground shadow */}
            <ellipse cx="90" cy="166" rx="56" ry="8" fill="rgba(7, 3, 20, 0.55)" />

            {/* Warm golden glow inside open box */}
            {isOpening && (
              <motion.ellipse
                cx="90"
                cy="78"
                rx="54"
                ry="22"
                fill="url(#insideWarmGlow)"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1.15 }}
                transition={{ duration: 0.6, delay: 0.25 }}
              />
            )}

            {/* Gift Box Base */}
            <rect
              x="32"
              y="80"
              width="116"
              height="78"
              rx="12"
              fill="url(#purpleBoxBody)"
              stroke="rgba(216, 180, 254, 0.35)"
              strokeWidth="1.5"
            />
            {/* Subtle highlight stripe on box body */}
            <rect x="38" y="84" width="12" height="70" rx="6" fill="rgba(255,255,255,0.08)" />

            {/* Vertical Golden Ribbon on Box Body (loosens & slides on 3rd tap) */}
            <motion.g
              animate={
                isOpening
                  ? { y: 14, opacity: 0, scaleX: 1.12 }
                  : { y: 0, opacity: 1, scaleX: 1 }
              }
              transition={{ duration: 0.45, ease: 'easeInOut' }}
            >
              <rect x="80" y="80" width="20" height="78" fill="url(#goldRibbon)" />
              <rect x="88" y="80" width="4" height="78" fill="rgba(255,255,255,0.32)" />
            </motion.g>

            {/* Horizontal Ribbon Wrap around Box */}
            <motion.rect
              x="32"
              y="112"
              width="116"
              height="12"
              fill="url(#goldRibbon)"
              opacity={0.92}
              animate={isOpening ? { scaleX: 1.08, opacity: 0 } : { scaleX: 1, opacity: 0.92 }}
              transition={{ duration: 0.45 }}
            />

            {/* Gift Box Lid + Top Ribbon + Bow (lifts and hinges open on 3rd tap) */}
            <motion.g
              style={{ originX: '146px', originY: '68px' }}
              animate={
                isOpening
                  ? prefersReducedMotion
                    ? { y: -22, opacity: 0.2 }
                    : { y: -44, x: 14, rotate: 18, opacity: [1, 1, 0.78] }
                  : { y: 0, x: 0, rotate: 0, opacity: 1 }
              }
              transition={{ duration: 0.75, delay: isOpening ? 0.22 : 0, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Lid Shadow Lip */}
              <rect x="26" y="76" width="128" height="7" rx="3.5" fill="rgba(19, 6, 36, 0.38)" />
              {/* Purple Lid */}
              <rect
                x="24"
                y="55"
                width="132"
                height="26"
                rx="8"
                fill="url(#purpleBoxLid)"
                stroke="rgba(233, 213, 255, 0.42)"
                strokeWidth="1.5"
              />
              {/* Golden Ribbon across Lid */}
              <rect x="78" y="55" width="24" height="26" rx="2" fill="url(#goldRibbon)" />

              {/* Golden Decorative Bow (moves & loosens first as 3rd tap lands) */}
              <motion.g
                style={{ originX: '90px', originY: '54px' }}
                animate={
                  isOpening
                    ? { y: -16, scale: 1.08, rotate: -10, opacity: 0.25 }
                    : { y: 0, scale: 1, rotate: 0, opacity: 1 }
                }
                transition={{ duration: 0.5, ease: 'easeOut' }}
              >
                {/* Bow Left Loop */}
                <path
                  d="M88 54 C68 54, 48 44, 52 30 C56 18, 76 28, 88 49 Z"
                  fill="url(#goldRibbon)"
                  stroke="#fef3c7"
                  strokeWidth="1.2"
                />
                {/* Bow Right Loop */}
                <path
                  d="M92 54 C112 54, 132 44, 128 30 C124 18, 104 28, 92 49 Z"
                  fill="url(#goldRibbon)"
                  stroke="#fef3c7"
                  strokeWidth="1.2"
                />
                {/* Inner Loop Shading */}
                <path d="M84 51 C72 48, 60 41, 61 34 C67 34, 78 42, 84 51 Z" fill="rgba(180,83,9,0.28)" />
                <path d="M96 51 C108 48, 120 41, 119 34 C113 34, 102 42, 96 51 Z" fill="rgba(180,83,9,0.28)" />
                {/* Bow Ribbon Tails */}
                <path d="M84 53 L66 64 L74 67 L87 56 Z" fill="url(#goldRibbon)" />
                <path d="M96 53 L114 64 L106 67 L93 56 Z" fill="url(#goldRibbon)" />
                {/* Center Golden Knot */}
                <ellipse
                  cx="90"
                  cy="51"
                  rx="10"
                  ry="8"
                  fill="url(#goldRibbon)"
                  stroke="#fef9c3"
                  strokeWidth="1.2"
                />
              </motion.g>
            </motion.g>

            {/* Subtle Floating Golden Sparkles Around Box */}
            <circle cx="24" cy="44" r="2.2" fill="#fde68a" opacity="0.85" />
            <circle cx="156" cy="48" r="2" fill="#fbcfe8" opacity="0.85" />
            <circle cx="18" cy="116" r="1.8" fill="#fcd34d" opacity="0.7" />
            <circle cx="164" cy="122" r="2.2" fill="#fde68a" opacity="0.8" />
          </svg>
        </motion.div>
      </motion.button>
    </div>
  );
}
