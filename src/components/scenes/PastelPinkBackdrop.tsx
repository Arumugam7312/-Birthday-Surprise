import { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 19.371 + 43.117) * 43758.5453;
  return x - Math.floor(x);
}

export function PastelPinkBackdrop() {
  const prefersReducedMotion = useReducedMotion();

  const hearts = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        id: i,
        left: `${(5 + seededRandom(i + 1) * 90).toFixed(1)}%`,
        top: `${(6 + seededRandom(i + 51) * 86).toFixed(1)}%`,
        size: 12 + Math.floor(seededRandom(i + 101) * 14),
        duration: 4.8 + seededRandom(i + 151) * 3.5,
        delay: seededRandom(i + 201) * 3,
        opacity: 0.25 + seededRandom(i + 251) * 0.4,
      })),
    [],
  );

  const sparkles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${(6 + seededRandom(i + 301) * 88).toFixed(1)}%`,
        top: `${(8 + seededRandom(i + 351) * 84).toFixed(1)}%`,
        size: 4 + Math.floor(seededRandom(i + 401) * 4),
        delay: seededRandom(i + 451) * 3.5,
        duration: 2.6 + seededRandom(i + 501) * 2.5,
      })),
    [],
  );

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
      style={{
        background:
          'linear-gradient(180deg, #fff5f8 0%, #fde2ec 45%, #fad1e2 80%, #f7bdd6 100%)',
      }}
    >
      {/* Soft luminous rose halo */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full blur-3xl opacity-65"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 255, 255, 0.9) 0%, rgba(251, 207, 232, 0.45) 55%, transparent 75%)',
        }}
      />

      {/* Tiny decorative sparkles */}
      {sparkles.map((s) => (
        <span
          key={`sp-${s.id}`}
          className="absolute rounded-full bg-white/85 animate-twinkle"
          style={
            {
              left: s.left,
              top: s.top,
              width: `${s.size}px`,
              height: `${s.size}px`,
              boxShadow: '0 0 8px rgba(244, 114, 182, 0.45)',
              '--twinkle-duration': `${s.duration}s`,
              '--twinkle-delay': `${s.delay}s`,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Floating pastel pink hearts */}
      {hearts.map((h) => (
        <motion.div
          key={`ht-${h.id}`}
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  y: [0, -18, 0],
                  x: [0, 5, -4, 0],
                }
          }
          transition={{
            duration: h.duration,
            repeat: Infinity,
            delay: h.delay,
            ease: 'easeInOut',
          }}
          style={{
            left: h.left,
            top: h.top,
            opacity: h.opacity,
          }}
          className="absolute"
        >
          <svg width={h.size} height={h.size} viewBox="0 0 24 24" fill="#ec4899">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}
