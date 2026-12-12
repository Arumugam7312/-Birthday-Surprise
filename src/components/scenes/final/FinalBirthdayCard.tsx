import { motion, useReducedMotion } from 'motion/react';

interface FinalBirthdayCardProps {
  recipientName: string;
  senderName: string;
  finaleMessage: string;
}

export function FinalBirthdayCard({
  recipientName,
  senderName,
  finaleMessage,
}: FinalBirthdayCardProps) {
  const prefersReducedMotion = useReducedMotion();

  const easeOut = [0.16, 1, 0.3, 1] as const;

  return (
    <div className="relative w-full max-w-[420px] mx-auto">
      {/* Soft warm golden halo behind the card */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.88 }}
        animate={{ opacity: 0.72, scale: 1 }}
        transition={{ duration: prefersReducedMotion ? 0.2 : 1.0, ease: easeOut }}
        className="absolute -inset-5 rounded-[2.2rem] blur-3xl pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(251,191,36,0.22) 0%, rgba(217,70,239,0.14) 52%, transparent 78%)',
        }}
      />

      {/* Dark Translucent Purple Card with Thin Golden Border matching Reference 3 */}
      <motion.article
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: prefersReducedMotion ? 0.25 : 0.75, delay: 0.12, ease: easeOut }}
        className="relative z-10 w-full rounded-[24px] bg-[#1a0d38]/88 backdrop-blur-md border border-[#d4a64a]/60 px-7 py-9 sm:px-10 sm:py-10 text-center shadow-[0_24px_64px_rgba(6,3,20,0.75)]"
      >
        {/* Step 4: Golden Subtitle */}
        <motion.p
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.2 : 0.55, delay: prefersReducedMotion ? 0.1 : 0.42, ease: easeOut }}
          className="text-[11px] sm:text-xs tracking-[0.25em] uppercase text-[#f5c451] font-semibold mb-3.5"
        >
          Make a wish and let it fly.
        </motion.p>

        {/* Step 5: Main White Serif Heading */}
        <motion.h1
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.2 : 0.6, delay: prefersReducedMotion ? 0.15 : 0.68, ease: easeOut }}
          className="font-display text-4xl sm:text-[2.7rem] font-semibold text-white leading-[1.15] mb-5"
        >
          Happy Birthday,
          <br />
          {recipientName || 'Madhu'}
        </motion.h1>

        {/* Step 6: Supporting Message */}
        <motion.p
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.2 : 0.6, delay: prefersReducedMotion ? 0.2 : 0.96, ease: easeOut }}
          className="text-sm sm:text-[15px] text-white/90 leading-[1.65] max-w-[310px] sm:max-w-[335px] mx-auto mb-6"
        >
          {finaleMessage}
        </motion.p>

        {/* Step 7: Soft-Pink Italic Signature */}
        <motion.p
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.2 : 0.6, delay: prefersReducedMotion ? 0.25 : 1.24, ease: easeOut }}
          className="font-display italic text-lg sm:text-[1.22rem] text-[#f48fb1]"
        >
          Forever yours, {senderName || 'Your Special Someone'} ❤️
        </motion.p>
      </motion.article>
    </div>
  );
}
