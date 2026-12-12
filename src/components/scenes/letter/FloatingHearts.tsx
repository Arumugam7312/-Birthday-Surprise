import { useMemo } from 'react';
import { useReducedMotion } from 'motion/react';

interface FloatingHeartsProps {
  paused: boolean;
}

function seeded(seed: number): number {
  const x = Math.sin(seed * 27.19 + 53.7) * 43758.5453;
  return x - Math.floor(x);
}

export function FloatingHearts({ paused }: FloatingHeartsProps) {
  const prefersReducedMotion = useReducedMotion();

  const hearts = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${(4 + seeded(i + 1) * 90).toFixed(1)}%`,
        size: 11 + Math.floor(seeded(i + 41) * 14),
        duration: `${(7.5 + seeded(i + 81) * 6.5).toFixed(2)}s`,
        delay: `${(-seeded(i + 121) * 11).toFixed(2)}s`,
        opacity: (0.28 + seeded(i + 161) * 0.42).toFixed(2),
        drift: `${((seeded(i + 201) - 0.5) * 32).toFixed(0)}px`,
        color: i % 3 === 0 ? '#f472b6' : i % 3 === 1 ? '#fb7185' : '#ec4899',
      })),
    [],
  );

  if (prefersReducedMotion) {
    return (
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        {hearts.slice(0, 8).map((h, idx) => (
          <div
            key={h.id}
            style={{
              left: h.left,
              top: `${12 + idx * 11}%`,
              opacity: Number(h.opacity),
            }}
            className="absolute"
          >
            <svg width={h.size} height={h.size} viewBox="0 0 24 24" fill={h.color}>
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
      {hearts.map((h) => (
        <div
          key={h.id}
          className="absolute -bottom-8 animate-heart-up"
          style={
            {
              left: h.left,
              '--heart-duration': h.duration,
              '--heart-delay': h.delay,
              '--heart-opacity': h.opacity,
              '--heart-drift': h.drift,
              animationPlayState: paused ? 'paused' : 'running',
            } as React.CSSProperties
          }
        >
          <svg width={h.size} height={h.size} viewBox="0 0 24 24" fill={h.color}>
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
      ))}
    </div>
  );
}
