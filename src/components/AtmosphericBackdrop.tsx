import { useMemo } from 'react';
import type { SceneId } from '../types/birthday';
import { PastelPinkBackdrop } from './scenes/PastelPinkBackdrop';

interface AtmosphericBackdropProps {
  scene: SceneId;
}

interface StarItem {
  id: number;
  left: string;
  top: string;
  size: number;
  duration: string;
  delay: string;
  gold: boolean;
}

interface FloatingHeart {
  id: number;
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
  opacity: number;
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function AtmosphericBackdrop({ scene }: AtmosphericBackdropProps) {
  const isPastelScene =
    scene === 'greetingCard' || scene === 'balloons' || scene === 'letter';
  const isLakeScene = scene === 'reveal';
  const isWarmSunset =
    scene === 'reveal' ||
    scene === 'wishes' ||
    scene === 'lanterns' ||
    scene === 'oneLastThing' ||
    scene === 'finalBirthday';

  const stars = useMemo<StarItem[]>(() => {
    return Array.from({ length: 58 }, (_, i) => ({
      id: i,
      left: `${(seededRandom(i + 1) * 98).toFixed(2)}%`,
      top: `${(seededRandom(i + 101) * 62).toFixed(2)}%`,
      size: seededRandom(i + 201) > 0.78 ? 3 : 2,
      duration: `${(2.8 + seededRandom(i + 301) * 3.8).toFixed(2)}s`,
      delay: `${(seededRandom(i + 401) * 4).toFixed(2)}s`,
      gold: seededRandom(i + 501) > 0.55,
    }));
  }, []);

  const hearts = useMemo<FloatingHeart[]>(() => {
    return Array.from({ length: 9 }, (_, i) => ({
      id: i,
      left: `${(6 + seededRandom(i + 601) * 88).toFixed(1)}%`,
      top: `${(12 + seededRandom(i + 701) * 74).toFixed(1)}%`,
      size: 12 + Math.floor(seededRandom(i + 801) * 10),
      delay: `${(seededRandom(i + 901) * 5).toFixed(2)}s`,
      duration: `${(5.5 + seededRandom(i + 1001) * 3.5).toFixed(2)}s`,
      opacity: 0.45 + seededRandom(i + 1101) * 0.35,
    }));
  }, []);

  if (isPastelScene) {
    return <PastelPinkBackdrop />;
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
      style={{
        background: isWarmSunset
          ? 'linear-gradient(180deg, #09071d 0%, #1d103b 32%, #4a1c54 58%, #9b3763 78%, #d96d64 92%, #f4a261 100%)'
          : 'linear-gradient(180deg, #070518 0%, #150c31 38%, #34164a 68%, #6c2856 88%, #b25263 100%)',
      }}
    >
      {/* Atmospheric nebula glow */}
      <div
        className="absolute inset-x-0 bottom-[18%] h-[42vh] opacity-60 blur-3xl transition-opacity duration-1000"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 50% 80%, rgba(245, 158, 86, 0.45), rgba(217, 93, 120, 0.25) 45%, transparent 75%)',
        }}
      />

      {/* Twinkling starfield */}
      <div className="absolute inset-0">
        {stars.map((s) => (
          <span
            key={s.id}
            className="absolute rounded-full animate-twinkle"
            style={
              {
                left: s.left,
                top: s.top,
                width: `${s.size}px`,
                height: `${s.size}px`,
                backgroundColor: s.gold ? '#fde68a' : '#f8fafc',
                boxShadow: s.gold
                  ? '0 0 8px rgba(253, 230, 138, 0.85)'
                  : '0 0 6px rgba(255, 255, 255, 0.65)',
                '--twinkle-duration': s.duration,
                '--twinkle-delay': s.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Subtle floating ruby & gold hearts */}
      <div className="absolute inset-0">
        {hearts.map((h) => (
          <div
            key={h.id}
            className="absolute animate-float-slow"
            style={{
              left: h.left,
              top: h.top,
              opacity: h.opacity,
              animationDuration: h.duration,
              animationDelay: h.delay,
            }}
          >
            <svg
              width={h.size}
              height={h.size}
              viewBox="0 0 24 24"
              fill="url(#floatingHeartGrad)"
              className="drop-shadow-[0_0_8px_rgba(244,63,94,0.45)]"
            >
              <defs>
                <linearGradient id="floatingHeartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fb7185" />
                  <stop offset="100%" stopColor="#be123c" />
                </linearGradient>
              </defs>
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
        ))}
      </div>

      {/* Sunset horizon glow & layered purple mountain silhouettes */}
      <div className="absolute inset-x-0 bottom-0 h-[44vh] min-h-[260px]">
        {/* Sun halo */}
        <div
          className="absolute left-1/2 -translate-x-1/2 bottom-[28%] w-[320px] h-[160px] rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 214, 138, 0.72) 0%, rgba(244, 114, 182, 0.28) 55%, transparent 75%)',
          }}
        />

        {/* Mountains SVG */}
        <svg
          viewBox="0 0 1440 420"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 w-full h-full"
        >
          <defs>
            <linearGradient id="mtnFar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5a2866" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#26103a" stopOpacity="0.98" />
            </linearGradient>
            <linearGradient id="mtnMid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3c184c" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#160a29" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="mtnNear" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#240e36" />
              <stop offset="100%" stopColor="#090518" />
            </linearGradient>
            <linearGradient id="lakeShimmer" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e56" stopOpacity="0.55" />
              <stop offset="35%" stopColor="#c94a6a" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#120926" stopOpacity="0.96" />
            </linearGradient>
          </defs>

          {/* Far ridge */}
          <path
            d="M0,250 Q160,175 340,220 T720,195 T1100,225 T1440,185 L1440,420 L0,420 Z"
            fill="url(#mtnFar)"
          />
          {/* Mid ridge */}
          <path
            d="M0,285 Q240,220 470,275 T940,245 T1440,275 L1440,420 L0,420 Z"
            fill="url(#mtnMid)"
          />

          {isLakeScene ? (
            <>
              {/* Shimmering sunset water plane for Birthday Reveal */}
              <rect x="0" y="290" width="1440" height="130" fill="url(#lakeShimmer)" />
              <ellipse cx="720" cy="325" rx="180" ry="18" fill="rgba(255, 214, 138, 0.38)" />
              <ellipse cx="720" cy="355" rx="120" ry="10" fill="rgba(255, 214, 138, 0.28)" />
              <ellipse cx="720" cy="382" rx="75" ry="6" fill="rgba(255, 214, 138, 0.22)" />
              {/* Left & right framing hills */}
              <path d="M0,275 Q180,310 350,420 L0,420 Z" fill="#110722" />
              <path d="M1440,275 Q1260,310 1090,420 L1440,420 Z" fill="#110722" />
            </>
          ) : (
            /* Foreground rolling velvet hills */
            <path
              d="M0,330 Q300,280 620,335 T1180,310 T1440,340 L1440,420 L0,420 Z"
              fill="url(#mtnNear)"
            />
          )}
        </svg>
      </div>
    </div>
  );
}
