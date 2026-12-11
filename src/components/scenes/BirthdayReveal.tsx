import { motion } from 'motion/react';
import { Flame, Heart, PartyPopper, Sparkles, Star } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import type { PhotoMemory } from '../../types/birthday';
import type { BurstKind } from '../ParticleEffects';

interface BirthdayRevealProps {
  recipientName: string;
  subtitle: string;
  photos: PhotoMemory[];
  onPlayJourney: () => void;
  onBurst: (kind: BurstKind, x?: number, y?: number, count?: number) => void;
}

export function BirthdayReveal({
  recipientName,
  subtitle,
  photos,
  onPlayJourney,
  onBurst,
}: BirthdayRevealProps) {
  const handleStart = () => {
    audioEngine.playUnlockChime();
    onBurst('gold', window.innerWidth / 2, window.innerHeight * 0.72, 48);
    onPlayJourney();
  };

  const emblems = [
    { Icon: Heart, color: 'text-rose-300', label: 'Love' },
    { Icon: Sparkles, color: 'text-amber-300', label: 'Magic' },
    { Icon: Star, color: 'text-yellow-200', label: 'Wishes' },
    { Icon: Flame, color: 'text-orange-300', label: 'Light' },
    { Icon: PartyPopper, color: 'text-pink-300', label: 'Joy' },
  ];

  return (
    <div className="relative min-h-[86dvh] flex flex-col items-center justify-between text-center px-5 pt-14 pb-8">
      {/* Upper drifting sky lanterns */}
      <div aria-hidden="true" className="pointer-events-none">
        {[
          { left: '16%', top: '8%', scale: 0.78 },
          { left: '78%', top: '14%', scale: 0.9 },
        ].map((l, idx) => (
          <motion.div
            key={idx}
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 5 + idx, repeat: Infinity, ease: 'easeInOut' }}
            style={{ left: l.left, top: l.top, transform: `scale(${l.scale})` }}
            className="absolute"
          >
            <div className="w-9 h-11 rounded-t-2xl rounded-b-lg bg-gradient-to-b from-amber-200 via-amber-400 to-orange-600 shadow-[0_0_24px_rgba(251,191,36,0.65)] opacity-90" />
          </motion.div>
        ))}
      </div>

      {/* Central Hero Reveal */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65 }}
        className="my-auto flex flex-col items-center"
      >
        <p className="text-[11px] tracking-[0.28em] uppercase text-amber-100/85 mb-3">
          With all my heart
        </p>

        <h1 className="font-display text-5xl sm:text-6xl font-semibold text-white leading-[1.06] drop-shadow-[0_6px_28px_rgba(8,6,26,0.55)] mb-3">
          Happy Birthday,
          <span className="block text-amber-200 mt-1">{recipientName || 'My Love'}</span>
        </h1>

        <p className="text-sm sm:text-base text-amber-50/90 max-w-xs leading-relaxed mb-6">
          {subtitle || 'Another trip around the sun'}
        </p>

        {/* Optional Keepsake Photos uploaded in Customizer */}
        {photos.length > 0 && (
          <div className="flex items-center justify-center gap-3 mb-6 flex-wrap">
            {photos.slice(0, 3).map((photo, idx) => (
              <motion.div
                key={photo.id}
                initial={{ opacity: 0, rotate: idx % 2 === 0 ? -4 : 4, scale: 0.9 }}
                animate={{ opacity: 1, rotate: idx % 2 === 0 ? -3 : 3, scale: 1 }}
                transition={{ delay: 0.15 * idx }}
                className="w-20 h-24 p-1.5 bg-amber-50 rounded-md shadow-xl"
              >
                <img
                  src={photo.dataUrl}
                  alt={photo.caption || 'Memory'}
                  referrerPolicy="no-referrer"
                  className="w-full h-16 object-cover rounded-sm"
                />
                <p className="text-[9px] text-slate-700 truncate mt-1 font-medium">
                  {photo.caption || 'Memory'}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Bottom Emblem Row & PLAY CTA matching reference video */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.2 }}
        className="w-full max-w-xs flex flex-col items-center gap-4"
      >
        <div className="flex items-center justify-center gap-2.5">
          {emblems.map(({ Icon, color, label }, idx) => (
            <button
              key={label}
              type="button"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                audioEngine.playCatchSparkle(idx + 1);
                onBurst(idx === 0 ? 'hearts' : 'gold', rect.left + rect.width / 2, rect.top, 20);
              }}
              aria-label={label}
              className={`w-11 h-11 rounded-full bg-white/12 hover:bg-white/22 border border-white/20 flex items-center justify-center ${color} transition-transform active:scale-90 cursor-pointer shadow-md`}
            >
              <Icon className="w-4 h-4" />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleStart}
          className="w-full min-h-[50px] rounded-full bg-white/16 hover:bg-white/26 active:scale-[0.98] border border-white/30 text-white font-semibold text-sm tracking-[0.22em] uppercase shadow-[0_10px_30px_rgba(8,6,26,0.45)] transition-all cursor-pointer"
        >
          Play
        </button>
      </motion.div>
    </div>
  );
}
