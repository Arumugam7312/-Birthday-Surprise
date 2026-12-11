import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { audioEngine } from '../../utils/audioEngine';

interface BirthdayCountdownProps {
  recipientName: string;
  birthdayDate: string;
  onProceedToReveal: () => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function calculateRemaining(dateStr: string): TimeRemaining {
  if (!dateStr) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const [year, month, day] = parts;
  const target = new Date(year, month - 1, day, 0, 0, 0, 0).getTime();
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, expired: false };
}

export function BirthdayCountdown({
  recipientName,
  birthdayDate,
  onProceedToReveal,
}: BirthdayCountdownProps) {
  const [remaining, setRemaining] = useState<TimeRemaining>(() =>
    calculateRemaining(birthdayDate),
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = calculateRemaining(birthdayDate);
      setRemaining(next);
      if (next.expired) {
        window.clearInterval(timer);
        onProceedToReveal();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [birthdayDate, onProceedToReveal]);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="relative min-h-[86dvh] flex flex-col items-center justify-center text-center px-5 py-10">
      {/* Floating drifting sky lanterns */}
      <div aria-hidden="true" className="pointer-events-none">
        {[
          { left: '14%', top: '12%', scale: 0.9, delay: 0 },
          { left: '72%', top: '10%', scale: 0.8, delay: 1.5 },
          { left: '80%', top: '34%', scale: 0.65, delay: 0.8 },
        ].map((l, i) => (
          <motion.div
            key={i}
            animate={{ y: [0, -14, 0], x: [0, 4, -4, 0] }}
            transition={{
              duration: 5.5 + i,
              repeat: Infinity,
              delay: l.delay,
              ease: 'easeInOut',
            }}
            style={{ left: l.left, top: l.top, transform: `scale(${l.scale})` }}
            className="absolute"
          >
            <div className="w-10 h-12 rounded-t-2xl rounded-b-lg bg-gradient-to-b from-amber-200 via-amber-400 to-orange-600 shadow-[0_0_24px_rgba(251,191,36,0.65)] opacity-90 relative">
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-4 h-3 rounded-full bg-yellow-100 blur-[2px]" />
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-sm"
      >
        <p className="text-[11px] tracking-[0.26em] uppercase text-amber-200/80 mb-3 leading-relaxed">
          Someone crafted something
          <br />
          magical for
        </p>

        <h1 className="font-display text-5xl sm:text-6xl font-semibold text-white drop-shadow-[0_4px_20px_rgba(255,215,140,0.3)] mb-5">
          {recipientName || 'My Love'}
        </h1>

        <div className="w-24 h-px mx-auto border-t border-dashed border-amber-200/45 mb-6" />

        <p className="text-[11px] tracking-[0.24em] uppercase text-amber-100/75 mb-3">
          The magic begins in
        </p>

        <div className="flex items-start justify-center gap-3 sm:gap-4 mb-8 tabular-nums">
          <div className="flex flex-col items-center">
            <span className="font-display text-4xl sm:text-5xl font-semibold text-white">
              {pad(remaining.days)}
            </span>
            <span className="text-[10px] tracking-[0.2em] text-amber-200/70 mt-1">
              DAYS
            </span>
          </div>

          <span className="text-3xl sm:text-4xl text-amber-200/60 font-light pt-0.5">:</span>

          <div className="flex flex-col items-center">
            <span className="font-display text-4xl sm:text-5xl font-semibold text-white">
              {pad(remaining.hours)}
            </span>
            <span className="text-[10px] tracking-[0.2em] text-amber-200/70 mt-1">
              HRS
            </span>
          </div>

          <span className="text-3xl sm:text-4xl text-amber-200/60 font-light pt-0.5">:</span>

          <div className="flex flex-col items-center">
            <span className="font-display text-4xl sm:text-5xl font-semibold text-white">
              {pad(remaining.minutes)}
            </span>
            <span className="text-[10px] tracking-[0.2em] text-amber-200/70 mt-1">
              MIN
            </span>
          </div>

          <span className="text-3xl sm:text-4xl text-amber-200/60 font-light pt-0.5">:</span>

          <div className="flex flex-col items-center">
            <span className="font-display text-4xl sm:text-5xl font-semibold text-amber-200">
              {pad(remaining.seconds)}
            </span>
            <span className="text-[10px] tracking-[0.2em] text-amber-200/70 mt-1">
              SEC
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            audioEngine.playKeyTap(5);
            onProceedToReveal();
          }}
          className="min-h-[46px] px-7 py-2.5 rounded-full bg-white/14 hover:bg-white/24 active:scale-[0.98] border border-white/25 text-amber-50 text-sm font-medium tracking-wide shadow-[0_8px_24px_rgba(8,6,26,0.35)] transition-all cursor-pointer"
        >
          Can&apos;t wait? Peek now
        </button>
      </motion.div>
    </div>
  );
}
