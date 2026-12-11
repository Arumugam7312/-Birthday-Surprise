import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import type { BurstKind } from '../ParticleEffects';

interface BirthdayGiftProps {
  giftHeadline: string;
  giftNote: string;
  senderName: string;
  onComplete: () => void;
  onBurst: (kind: BurstKind, x?: number, y?: number, count?: number) => void;
}

export function BirthdayGift({
  giftHeadline,
  giftNote,
  senderName,
  onComplete,
  onBurst,
}: BirthdayGiftProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const [revealed, setRevealed] = useState(false);
  const [scratchPct, setScratchPct] = useState(0);
  const lastSampleRef = useRef(0);

  const paintGoldFoil = useCallback((canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#c8962e');
    grad.addColorStop(0.28, '#f7df8c');
    grad.addColorStop(0.55, '#d49d2a');
    grad.addColorStop(0.82, '#fae39c');
    grad.addColorStop(1, '#b8821d');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle brushed foil texture lines
    for (let i = 0; i < 180; i++) {
      ctx.strokeStyle =
        i % 2 === 0 ? 'rgba(255, 251, 235, 0.14)' : 'rgba(120, 74, 12, 0.12)';
      ctx.lineWidth = 1;
      const y = (i / 180) * h;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + (Math.sin(i) * 4));
      ctx.stroke();
    }

    // Subtle shimmer instruction etched in gold
    ctx.fillStyle = 'rgba(92, 54, 10, 0.55)';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RUB TO REVEAL YOUR GIFT', w / 2, h / 2 + 4);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width || 340));
    const h = Math.max(190, Math.round(rect.height || 220));
    canvas.width = w;
    canvas.height = h;
    paintGoldFoil(canvas);
  }, [paintGoldFoil]);

  const finishReveal = useCallback(() => {
    if (revealed) return;
    setRevealed(true);
    setScratchPct(100);
    audioEngine.playUnlockChime();
    const rect = canvasRef.current?.getBoundingClientRect();
    onBurst(
      'gold',
      rect ? rect.left + rect.width / 2 : window.innerWidth / 2,
      rect ? rect.top + rect.height / 2 : window.innerHeight / 2,
      54,
    );
  }, [revealed, onBurst]);

  const checkProgress = useCallback(() => {
    const now = performance.now();
    if (now - lastSampleRef.current < 140) return;
    lastSampleRef.current = now;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const stride = 16; // sample every 4th pixel for fast performance
    let total = 0;
    for (let i = 3; i < img.length; i += 4 * stride) {
      total++;
      if (img[i] < 40) cleared++;
    }
    const pct = total > 0 ? Math.round((cleared / total) * 100) : 0;
    setScratchPct(pct);
    if (pct >= 45) {
      finishReveal();
    }
  }, [finishReveal]);

  const scratchAt = (clientX: number, clientY: number) => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
    checkProgress();
  };

  return (
    <div className="min-h-[86dvh] flex flex-col items-center justify-between text-center px-4 py-6">
      {/* Header */}
      <div className="pt-2">
        <p className="text-[11px] tracking-[0.26em] uppercase text-amber-300/90 font-semibold mb-1">
          Chapter Three
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-white mb-1.5">
          A little something
        </h1>
        <p className="text-xs sm:text-sm text-amber-100/80">
          Scratch the gold &amp; unwrap your surprise
        </p>
      </div>

      {/* Golden Parchment + Scratch Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45 }}
        className="relative w-full max-w-[360px] my-4"
      >
        {/* Ambient golden glow */}
        <div className="absolute -inset-3 rounded-3xl bg-amber-400/18 blur-2xl pointer-events-none" />

        <div className="relative w-full min-h-[240px] rounded-2xl overflow-hidden shadow-[0_18px_45px_rgba(8,6,26,0.6)] border border-amber-200/45 bg-gradient-to-br from-[#fffdf7] via-[#fdf3da] to-[#f8e7be] flex flex-col items-center justify-center p-6">
          {/* Decorative parchment inner filigree frame */}
          <div className="absolute inset-2.5 rounded-xl border border-amber-600/30 pointer-events-none" />
          <div className="absolute inset-3.5 rounded-lg border border-dashed border-amber-700/20 pointer-events-none" />

          {/* Underlying Gift Message */}
          <div className="relative z-0 flex flex-col items-center text-center px-2">
            <span className="text-[10px] tracking-[0.26em] uppercase text-amber-800/70 font-semibold mb-2">
              Golden Gift Voucher
            </span>
            <h2 className="font-display italic text-2xl sm:text-3xl font-bold text-[#9a6210] tracking-wide mb-2.5">
              {giftHeadline || 'YOU ARE SO SPECIAL'}
            </h2>
            <p className="text-xs sm:text-sm text-amber-950/85 leading-relaxed max-w-[270px] mb-3">
              {giftNote}
            </p>
            <p className="font-display italic text-sm text-amber-800/80">
              — {senderName || 'Your Special Someone'}
            </p>
          </div>

          {/* Interactive Scratch Canvas Layer */}
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              isDrawingRef.current = true;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!isDrawingRef.current) return;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              isDrawingRef.current = false;
            }}
            onPointerCancel={() => {
              isDrawingRef.current = false;
            }}
            className={`absolute inset-0 w-full h-full z-10 touch-none cursor-grab active:cursor-grabbing transition-opacity duration-500 ${
              revealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          />
        </div>
      </motion.div>

      {/* Bottom Action */}
      <div className="w-full max-w-xs pb-2 flex flex-col items-center gap-2">
        {!revealed ? (
          <>
            <button
              type="button"
              onClick={finishReveal}
              className="w-full min-h-[48px] px-6 rounded-full bg-white/14 hover:bg-white/24 active:scale-[0.98] border border-white/25 text-amber-50 text-xs font-semibold tracking-[0.2em] uppercase transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              Scratch To Reveal
            </button>
            <p className="text-[11px] text-amber-200/60 tabular-nums">
              {scratchPct > 0 ? `${scratchPct}% unwrapped` : 'Swipe across the gold card above'}
            </p>
          </>
        ) : (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => {
              audioEngine.playKeyTap(4);
              onComplete();
            }}
            className="w-full min-h-[48px] px-6 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-300 text-[#1d0f2e] font-semibold text-xs tracking-[0.2em] uppercase shadow-[0_8px_24px_rgba(245,197,94,0.45)] hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            Continue
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        )}
      </div>
    </div>
  );
}
