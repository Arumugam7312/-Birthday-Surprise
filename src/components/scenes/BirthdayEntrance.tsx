import { useCallback, useEffect, useState } from 'react';
import { Delete, LockOpen, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { audioEngine } from '../../utils/audioEngine';
import type { BurstKind } from '../ParticleEffects';

interface BirthdayEntranceProps {
  passcode: string;
  passcodeEnabled: boolean;
  recipientName: string;
  onUnlock: () => void;
  onStartMusic: () => void;
  onBurst: (kind: BurstKind, x?: number, y?: number, count?: number) => void;
}

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

export function BirthdayEntrance({
  passcode,
  passcodeEnabled,
  recipientName,
  onUnlock,
  onStartMusic,
  onBurst,
}: BirthdayEntranceProps) {
  const [digits, setDigits] = useState<string>('');
  const [errorShake, setErrorShake] = useState(false);
  const [unlocking, setUnlocking] = useState(false);

  const normalizedPasscode = (passcode || '1215').slice(0, 4).padEnd(4, '0');

  const triggerUnlock = useCallback(() => {
    if (unlocking) return;
    setUnlocking(true);
    onStartMusic();
    audioEngine.playUnlockChime();
    onBurst('gold', window.innerWidth / 2, window.innerHeight * 0.32, 60);
    window.setTimeout(() => {
      onUnlock();
    }, 850);
  }, [unlocking, onStartMusic, onBurst, onUnlock]);

  const handleDigit = useCallback(
    (num: string) => {
      if (unlocking) return;
      onStartMusic();
      if (digits.length >= 4) return;
      const next = digits + num;
      audioEngine.playKeyTap(Number(num));
      setDigits(next);

      if (next.length === 4) {
        if (next === normalizedPasscode) {
          triggerUnlock();
        } else {
          audioEngine.playErrorTone();
          setErrorShake(true);
          window.setTimeout(() => {
            setErrorShake(false);
            setDigits('');
          }, 480);
        }
      }
    },
    [digits, normalizedPasscode, onStartMusic, triggerUnlock, unlocking],
  );

  const handleBackspace = useCallback(() => {
    if (unlocking) return;
    audioEngine.playKeyTap(0);
    setDigits((prev) => prev.slice(0, -1));
  }, [unlocking]);

  // Desktop keyboard convenience
  useEffect(() => {
    if (!passcodeEnabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Enter' && digits.length === 4 && digits === normalizedPasscode) {
        triggerUnlock();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [passcodeEnabled, handleDigit, handleBackspace, digits, normalizedPasscode, triggerUnlock]);

  return (
    <div className="min-h-[86dvh] flex flex-col items-center justify-center text-center px-4 py-6">
      {/* Glowing Golden Heart Padlock */}
      <motion.div
        animate={
          unlocking
            ? { scale: [1, 1.15, 0.95], y: -8 }
            : { y: [0, -5, 0] }
        }
        transition={
          unlocking
            ? { duration: 0.65, ease: 'easeOut' }
            : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
        }
        className="relative mb-6"
      >
        <div className="absolute inset-0 rounded-full bg-amber-400/25 blur-2xl scale-125" />
        <svg
          width="96"
          height="104"
          viewBox="0 0 96 104"
          fill="none"
          aria-hidden="true"
          className="relative drop-shadow-[0_10px_24px_rgba(245,197,94,0.42)]"
        >
          <defs>
            <linearGradient id="goldLockBody" x1="16" y1="26" x2="82" y2="96" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="45%" stopColor="#f5c96a" />
              <stop offset="100%" stopColor="#b7791f" />
            </linearGradient>
            <linearGradient id="goldShackle" x1="30" y1="6" x2="66" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="100%" stopColor="#d99b26" />
            </linearGradient>
          </defs>

          {/* Animated shackle */}
          <motion.path
            d="M32 42V26C32 16.611 39.163 9 48 9C56.837 9 64 16.611 64 26V42"
            stroke="url(#goldShackle)"
            strokeWidth="7"
            strokeLinecap="round"
            initial={false}
            animate={{
              y: unlocking ? -11 : 0,
              rotate: unlocking ? -16 : 0,
            }}
            style={{ originX: '32px', originY: '42px' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          />

          {/* Heart padlock body */}
          <path
            d="M48 94C48 94 14 73.5 14 48.5C14 36.8 23.2 28 34.4 28C41.1 28 45.7 31.4 48 35.6C50.3 31.4 54.9 28 61.6 28C72.8 28 82 36.8 82 48.5C82 73.5 48 94 48 94Z"
            fill="url(#goldLockBody)"
            stroke="#fef3c7"
            strokeWidth="1.5"
          />

          {/* Keyhole */}
          <circle cx="48" cy="55" r="5.5" fill="#2d1709" />
          <path d="M45.5 58L44 71H52L50.5 58H45.5Z" fill="#2d1709" />
        </svg>
      </motion.div>

      <p className="text-[11px] tracking-[0.28em] uppercase text-amber-200/80 mb-1.5 font-medium">
        A special surprise awaits
      </p>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-amber-50 tracking-wide mb-5">
        {passcodeEnabled ? 'Enter Passcode' : `For ${recipientName}`}
      </h1>

      {passcodeEnabled ? (
        <>
          {/* 4-digit glass display slots */}
          <div
            className={`flex items-center justify-center gap-3 mb-3 ${
              errorShake ? 'animate-shake' : ''
            }`}
          >
            {[0, 1, 2, 3].map((idx) => {
              const char = digits[idx];
              return (
                <div
                  key={idx}
                  className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center text-xl font-semibold tabular-nums transition-all duration-150 border ${
                    errorShake
                      ? 'bg-rose-500/20 border-rose-400/70 text-rose-100'
                      : char
                        ? 'bg-white/20 border-amber-200/70 text-amber-50 shadow-[0_0_16px_rgba(245,212,135,0.28)]'
                        : 'bg-white/10 border-white/20 text-white/40'
                  }`}
                >
                  {char ?? ''}
                </div>
              );
            })}
          </div>

          <p className="text-xs text-amber-100/75 mb-6">
            Something special is waiting for you
          </p>

          {/* Translucent Glass Bubble Keypad */}
          <div className="grid grid-cols-3 gap-3.5 sm:gap-4 max-w-[260px] mx-auto mb-5">
            {KEYPAD_ROWS.flat().map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleDigit(num)}
                disabled={unlocking}
                className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-display font-semibold text-white bg-white/12 hover:bg-white/22 active:scale-95 border border-white/25 shadow-[inset_0_2px_8px_rgba(255,255,255,0.28),0_6px_18px_rgba(8,6,26,0.35)] transition-all duration-150 cursor-pointer select-none"
              >
                {num}
              </button>
            ))}

            {/* Spacer */}
            <div aria-hidden="true" />

            <button
              type="button"
              onClick={() => handleDigit('0')}
              disabled={unlocking}
              className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-display font-semibold text-white bg-white/12 hover:bg-white/22 active:scale-95 border border-white/25 shadow-[inset_0_2px_8px_rgba(255,255,255,0.28),0_6px_18px_rgba(8,6,26,0.35)] transition-all duration-150 cursor-pointer select-none"
            >
              0
            </button>

            <button
              type="button"
              onClick={handleBackspace}
              disabled={unlocking}
              aria-label="Delete digit"
              className="w-16 h-16 rounded-full flex items-center justify-center text-amber-100 bg-white/10 hover:bg-white/20 active:scale-95 border border-white/20 shadow-[inset_0_2px_8px_rgba(255,255,255,0.2)] transition-all duration-150 cursor-pointer"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>

          <p className="text-xs text-amber-200/60 tabular-nums">
            Hint: {normalizedPasscode}
          </p>
        </>
      ) : (
        <div className="mt-2 flex flex-col items-center gap-5">
          <p className="text-sm text-amber-100/80 max-w-xs leading-relaxed">
            Passcode lock is turned off. Tap below to open your birthday surprise.
          </p>
          <button
            type="button"
            onClick={triggerUnlock}
            disabled={unlocking}
            className="min-h-[48px] px-8 py-3 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-rose-400 text-[#1d0f2e] font-semibold text-sm tracking-wide shadow-[0_8px_28px_rgba(245,197,94,0.4)] hover:brightness-105 active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer"
          >
            {unlocking ? (
              <>
                <Sparkles className="w-4 h-4" />
                Opening...
              </>
            ) : (
              <>
                <LockOpen className="w-4 h-4" />
                Open Surprise
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
