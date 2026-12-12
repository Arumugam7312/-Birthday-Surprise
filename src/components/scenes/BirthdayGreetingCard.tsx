import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import type { BurstKind } from '../ParticleEffects';

interface BirthdayGreetingCardProps {
  recipientName: string;
  subtitle: string;
  question: string;
  yesMessage: string;
  onComplete: () => void;
  onBurst: (kind: BurstKind, x?: number, y?: number, count?: number) => void;
}

const NO_OFFSETS = [
  { x: -86, y: -118 },
  { x: 96, y: -64 },
  { x: 92, y: 58 },
  { x: -94, y: 42 },
  { x: 0, y: 0 },
];

const NO_REACTIONS = [
  'Oops, that button is shy! Try again 🙈',
  'Too slow! A birthday surprise is waiting 💕',
  'Come on, you know you want to tap Yes ❤️',
  'Still teasing? Let us try that again! ✨',
];

function CuteBirthdayBearsIllustration({ celebrated }: { celebrated: boolean }) {
  return (
    <svg
      viewBox="0 0 320 210"
      className="w-full max-w-[280px] sm:max-w-[300px] mx-auto drop-shadow-[0_10px_20px_rgba(190,24,93,0.12)]"
      aria-label="Cute romantic bears celebrating with a birthday cake"
    >
      {/* Festive Bunting Banner */}
      <path
        d="M28,28 Q160,52 292,28"
        fill="none"
        stroke="#be185d"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {[
        { x: 48, y: 31, color: '#f472b6', rot: 8 },
        { x: 86, y: 36, color: '#fbbf24', rot: 5 },
        { x: 124, y: 39, color: '#60a5fa', rot: 2 },
        { x: 162, y: 40, color: '#a78bfa', rot: 0 },
        { x: 200, y: 39, color: '#34d399', rot: -2 },
        { x: 238, y: 36, color: '#fb7185', rot: -5 },
        { x: 274, y: 31, color: '#fbbf24', rot: -8 },
      ].map((flag, i) => (
        <polygon
          key={i}
          points={`${flag.x - 10},${flag.y} ${flag.x + 10},${flag.y} ${flag.x},${flag.y + 18}`}
          fill={flag.color}
          transform={`rotate(${flag.rot} ${flag.x} ${flag.y})`}
        />
      ))}

      {/* Floating decorative hearts above bears */}
      <path
        d="M160 66 C160 66 151 59 151 53 C151 49.5 154 47 157 47 C158.8 47 159.7 48 160 49 C160.3 48 161.2 47 163 47 C166 47 169 49.5 169 53 C169 59 160 66 160 66 Z"
        fill="#f43f5e"
      />
      {celebrated && (
        <>
          <path
            d="M72 70 C72 70 66 65 66 61 C66 58.8 68 57 70 57 C71.2 57 71.8 57.7 72 58.4 C72.2 57.7 72.8 57 74 57 C76 57 78 58.8 78 61 C78 65 72 70 72 70 Z"
            fill="#ec4899"
          />
          <path
            d="M250 70 C250 70 244 65 244 61 C244 58.8 246 57 248 57 C249.2 57 249.8 57.7 250 58.4 C250.2 57.7 250.8 57 252 57 C254 57 256 58.8 256 61 C256 65 250 70 250 70 Z"
            fill="#ec4899"
          />
        </>
      )}

      {/* Ground soft blush shadow */}
      <ellipse cx="160" cy="186" rx="115" ry="13" fill="#f9a8d4" opacity="0.35" />

      {/* LEFT CHARACTER: Caramel Mocha Bear */}
      <g transform="translate(46, 76)">
        {/* Ears */}
        <circle cx="20" cy="20" r="12" fill="#b47b56" stroke="#5c3a28" strokeWidth="2.4" />
        <circle cx="20" cy="20" r="6" fill="#f5d0b5" />
        <circle cx="68" cy="20" r="12" fill="#b47b56" stroke="#5c3a28" strokeWidth="2.4" />
        <circle cx="68" cy="20" r="6" fill="#f5d0b5" />
        {/* Party Hat */}
        <polygon points="33,14 45,-12 57,14" fill="#f472b6" stroke="#5c3a28" strokeWidth="2.2" />
        <line x1="38" y1="5" x2="52" y2="5" stroke="#fef08a" strokeWidth="2.2" />
        <circle cx="45" cy="-14" r="4.5" fill="#fde047" stroke="#5c3a28" strokeWidth="1.5" />
        {/* Body */}
        <ellipse cx="44" cy="82" rx="28" ry="24" fill="#b47b56" stroke="#5c3a28" strokeWidth="2.4" />
        {/* Head */}
        <ellipse cx="44" cy="44" rx="34" ry="29" fill="#b47b56" stroke="#5c3a28" strokeWidth="2.4" />
        {/* Muzzle */}
        <ellipse cx="44" cy="51" rx="14" ry="10" fill="#fde8d7" />
        {/* Rosy Cheeks */}
        <ellipse cx="23" cy="49" rx="5.5" ry="3.2" fill="#fb7185" opacity="0.65" />
        <ellipse cx="65" cy="49" rx="5.5" ry="3.2" fill="#fb7185" opacity="0.65" />
        {/* Eyes & Smile */}
        {celebrated ? (
          <>
            <path d="M26 40 Q30 35 34 40" fill="none" stroke="#3b2316" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M54 40 Q58 35 62 40" fill="none" stroke="#3b2316" strokeWidth="2.4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="30" cy="41" r="3.4" fill="#3b2316" />
            <circle cx="58" cy="41" r="3.4" fill="#3b2316" />
            <circle cx="31" cy="39.8" r="1.1" fill="#ffffff" />
            <circle cx="59" cy="39.8" r="1.1" fill="#ffffff" />
          </>
        )}
        <ellipse cx="44" cy="47.5" rx="3.4" ry="2.4" fill="#4a2b1a" />
        <path d="M40 52 Q44 56 48 52" fill="none" stroke="#4a2b1a" strokeWidth="2" strokeLinecap="round" />
        {/* Right Paw reaching toward cake */}
        <ellipse cx="70" cy="76" rx="9" ry="7" fill="#b47b56" stroke="#5c3a28" strokeWidth="2.2" />
      </g>

      {/* RIGHT CHARACTER: Fluffy Panda Bear */}
      <g transform="translate(186, 76)">
        {/* Black Panda Ears */}
        <circle cx="20" cy="20" r="12" fill="#3f3342" stroke="#2d232e" strokeWidth="2.4" />
        <circle cx="68" cy="20" r="12" fill="#3f3342" stroke="#2d232e" strokeWidth="2.4" />
        {/* Party Hat */}
        <polygon points="31,14 43,-12 55,14" fill="#60a5fa" stroke="#2d232e" strokeWidth="2.2" />
        <line x1="36" y1="5" x2="50" y2="5" stroke="#fbcfe8" strokeWidth="2.2" />
        <circle cx="43" cy="-14" r="4.5" fill="#f472b6" stroke="#2d232e" strokeWidth="1.5" />
        {/* Body */}
        <ellipse cx="44" cy="82" rx="28" ry="24" fill="#ffffff" stroke="#2d232e" strokeWidth="2.4" />
        <path d="M22 72 Q44 82 66 72" fill="none" stroke="#3f3342" strokeWidth="8" strokeLinecap="round" />
        {/* Head */}
        <ellipse cx="44" cy="44" rx="34" ry="29" fill="#ffffff" stroke="#2d232e" strokeWidth="2.4" />
        {/* Panda Eye Patches */}
        <ellipse cx="29" cy="42" rx="8.5" ry="7" transform="rotate(-14 29 42)" fill="#3f3342" />
        <ellipse cx="59" cy="42" rx="8.5" ry="7" transform="rotate(14 59 42)" fill="#3f3342" />
        {/* Eyes */}
        {celebrated ? (
          <>
            <path d="M25 42 Q29 37 33 42" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M55 42 Q59 37 63 42" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="29" cy="42" r="2.6" fill="#ffffff" />
            <circle cx="59" cy="42" r="2.6" fill="#ffffff" />
          </>
        )}
        {/* Rosy Cheeks */}
        <ellipse cx="21" cy="52" rx="5.5" ry="3.2" fill="#fb7185" opacity="0.65" />
        <ellipse cx="67" cy="52" rx="5.5" ry="3.2" fill="#fb7185" opacity="0.65" />
        {/* Nose & Smile */}
        <ellipse cx="44" cy="48" rx="3.2" ry="2.2" fill="#2d232e" />
        <path d="M40 52 Q44 56 48 52" fill="none" stroke="#2d232e" strokeWidth="2" strokeLinecap="round" />
        {/* Left Paw reaching toward cake */}
        <ellipse cx="18" cy="76" rx="9" ry="7" fill="#3f3342" stroke="#2d232e" strokeWidth="2.2" />
      </g>

      {/* CENTER: Frosted Strawberry Birthday Cake */}
      <g transform="translate(118, 122)">
        {/* Plate */}
        <ellipse cx="42" cy="56" rx="44" ry="9" fill="#ffffff" stroke="#be185d" strokeWidth="2" />
        {/* Bottom Tier */}
        <rect x="10" y="31" width="64" height="23" rx="6" fill="#f9a8d4" stroke="#831843" strokeWidth="2" />
        {/* Top Tier */}
        <rect x="18" y="14" width="48" height="20" rx="6" fill="#fbcfe8" stroke="#831843" strokeWidth="2" />
        {/* Cream Frosting Drips */}
        <path
          d="M18 18 Q24 25 30 19 Q36 26 42 19 Q48 26 54 19 Q60 25 66 18 L66 14 Q42 12 18 14 Z"
          fill="#fff1f2"
        />
        {/* Strawberry dots */}
        <circle cx="26" cy="43" r="2.6" fill="#e11d48" />
        <circle cx="42" cy="43" r="2.6" fill="#e11d48" />
        <circle cx="58" cy="43" r="2.6" fill="#e11d48" />
        {/* Candle & Flame */}
        <rect x="39.5" y="-2" width="5" height="16" rx="2" fill="#fde047" stroke="#831843" strokeWidth="1.5" />
        <path d="M42 -13 C46 -8 46 -3 42 -2 C38 -3 38 -8 42 -13 Z" fill="#fb923c" />
        <circle cx="42" cy="-6" r="2" fill="#fef9c3" />
      </g>
    </svg>
  );
}

export function BirthdayGreetingCard({
  recipientName,
  subtitle,
  question,
  yesMessage,
  onComplete,
  onBurst,
}: BirthdayGreetingCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [noAttemptCount, setNoAttemptCount] = useState(0);
  const [accepted, setAccepted] = useState(false);

  const offset = NO_OFFSETS[noAttemptCount % NO_OFFSETS.length];
  const noReaction =
    noAttemptCount > 0 ? NO_REACTIONS[(noAttemptCount - 1) % NO_REACTIONS.length] : '';

  const handleNoDodge = () => {
    if (accepted) return;
    audioEngine.playKeyTap(2);
    setNoAttemptCount((c) => c + 1);
  };

  const handleYes = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (accepted) return;
    setAccepted(true);
    audioEngine.playCelebration();
    const rect = e.currentTarget.getBoundingClientRect();
    onBurst('hearts', rect.left + rect.width / 2, rect.top, 42);
    onBurst('gold', window.innerWidth / 2, window.innerHeight * 0.44, 38);
  };

  return (
    <div className="min-h-[86dvh] flex flex-col items-center justify-center px-3 py-5">
      {/* Centered Pastel Pink Greeting Card */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[400px] rounded-[2rem] bg-gradient-to-b from-[#fff7fa] via-[#fde8f0] to-[#fad4e4] border border-white/80 shadow-[0_24px_60px_rgba(157,23,77,0.18)] px-6 py-8 sm:px-8 sm:py-9 text-center overflow-visible"
      >
        {/* Subtle inner decorative outline */}
        <div
          aria-hidden="true"
          className="absolute inset-3 rounded-[1.5rem] border border-pink-300/45 pointer-events-none"
        />

        <div className="relative z-10 flex flex-col items-center">
          <h1 className="font-display italic text-4xl sm:text-[2.75rem] font-semibold text-[#831843] leading-[1.1] mb-2">
            Happy Birthday,
            <span className="block mt-0.5 text-[#9d174d]">{recipientName || 'Madhu'}</span>
          </h1>

          <p className="text-xs sm:text-sm text-[#831843]/75 max-w-[280px] leading-relaxed mb-3">
            {subtitle}
          </p>

          {/* Cute Bears + Cake Illustration */}
          <div className="my-2 w-full">
            <CuteBirthdayBearsIllustration celebrated={accepted} />
          </div>

          <AnimatePresence mode="wait">
            {!accepted ? (
              <motion.div
                key="question-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -6 }}
                className="w-full mt-2 flex flex-col items-center"
              >
                <p className="font-display italic text-lg sm:text-xl font-medium text-[#831843] mb-4">
                  {question}
                </p>

                <div className="relative flex items-center justify-center gap-3.5 w-full min-h-[54px]">
                  <button
                    type="button"
                    onClick={handleYes}
                    className="min-h-[46px] min-w-[118px] px-6 py-2.5 rounded-full bg-gradient-to-r from-[#be185d] to-[#9d174d] hover:brightness-110 active:scale-95 text-white font-semibold text-sm shadow-[0_8px_22px_rgba(190,24,93,0.34)] transition-all cursor-pointer"
                  >
                    YES ❤️
                  </button>

                  <motion.button
                    type="button"
                    onClick={handleNoDodge}
                    onMouseEnter={() => {
                      if (window.matchMedia('(hover: hover)').matches) {
                        handleNoDodge();
                      }
                    }}
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { x: offset.x, y: offset.y }
                    }
                    transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    className="min-h-[46px] min-w-[112px] px-6 py-2.5 rounded-full bg-white hover:bg-pink-50 border border-pink-300 text-[#9d174d] font-semibold text-sm shadow-sm cursor-pointer select-none z-20"
                  >
                    NO 🙈
                  </motion.button>
                </div>

                {/* Playful gentle reaction on No attempt */}
                <div className="min-h-[24px] mt-3">
                  {noReaction && (
                    <motion.p
                      key={noAttemptCount}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-xs font-medium text-[#be185d]"
                    >
                      {noReaction}
                    </motion.p>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="accepted-state"
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="w-full mt-2 flex flex-col items-center"
              >
                <p className="font-display italic text-xl font-semibold text-[#9d174d] mb-1.5">
                  I knew it! ❤️
                </p>
                <p className="text-xs sm:text-sm text-[#831843]/85 leading-relaxed max-w-[290px] mb-5">
                  {yesMessage}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playKeyTap(5);
                    onComplete();
                  }}
                  className="w-full max-w-[240px] min-h-[48px] px-6 rounded-full bg-gradient-to-r from-[#be185d] to-[#ec4899] hover:brightness-105 active:scale-[0.98] text-white font-semibold text-xs tracking-[0.18em] uppercase shadow-[0_10px_24px_rgba(190,24,93,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
