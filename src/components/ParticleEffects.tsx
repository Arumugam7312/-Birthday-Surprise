import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

export type BurstKind = 'gold' | 'hearts' | 'confetti';

export interface ParticleEffectsHandle {
  burst: (kind: BurstKind, originX?: number, originY?: number, count?: number) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  rotation: number;
  vRot: number;
  shape: 'circle' | 'heart' | 'rect';
  gravity: number;
}

const GOLD_PALETTE = ['#fde68a', '#f5d487', '#f59e0b', '#fffbeb', '#fcd34d'];
const HEART_PALETTE = ['#fb7185', '#f43f5e', '#f472b6', '#fda4af', '#fde68a'];
const CONFETTI_PALETTE = ['#f5d487', '#f472b6', '#c084fc', '#fb7185', '#38bdf8', '#fde68a'];

export const ParticleEffects = forwardRef<ParticleEffectsHandle>(function ParticleEffects(_, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawHeart = (x: number, y: number, size: number, rot: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      const s = size * 0.6;
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.1, s * 0.6, 0, s * 1.25);
      ctx.bezierCurveTo(s * 1.1, s * 0.6, s, -s * 0.4, 0, s * 0.35);
      ctx.fill();
      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const list = particlesRef.current;

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.rotation += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          list.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;

        if (p.shape === 'heart') {
          drawHeart(p.x, p.y, p.size, p.rotation);
        } else if (p.shape === 'rect') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, (p.size * 2) / 3);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useImperativeHandle(ref, () => ({
    burst(kind: BurstKind, originX?: number, originY?: number, count = 42) {
      if (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }
      const cx = originX ?? window.innerWidth / 2;
      const cy = originY ?? window.innerHeight / 2;

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed =
          kind === 'confetti' ? 3 + Math.random() * 7 : 1.5 + Math.random() * 4.5;
        const palette =
          kind === 'hearts'
            ? HEART_PALETTE
            : kind === 'confetti'
              ? CONFETTI_PALETTE
              : GOLD_PALETTE;

        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * 24,
          y: cy + (Math.random() - 0.5) * 24,
          vx: Math.cos(angle) * speed,
          vy:
            kind === 'hearts'
              ? -1.8 - Math.random() * 3.5
              : Math.sin(angle) * speed - (kind === 'confetti' ? 3.5 : 1.2),
          size: kind === 'hearts' ? 9 + Math.random() * 9 : 4 + Math.random() * 6,
          alpha: 1,
          decay: kind === 'confetti' ? 0.009 + Math.random() * 0.008 : 0.013 + Math.random() * 0.01,
          color: palette[Math.floor(Math.random() * palette.length)],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.14,
          shape: kind === 'hearts' ? 'heart' : kind === 'confetti' ? 'rect' : 'circle',
          gravity: kind === 'hearts' ? -0.02 : kind === 'confetti' ? 0.14 : 0.05,
        });
      }
    },
  }));

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-40 pointer-events-none"
    />
  );
});
