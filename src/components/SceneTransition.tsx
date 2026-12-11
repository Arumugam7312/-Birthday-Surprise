import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { SceneId } from '../types/birthday';

interface SceneTransitionProps {
  sceneKey: SceneId;
  children: ReactNode;
}

export function SceneTransition({ sceneKey, children }: SceneTransitionProps) {
  const prefersReducedMotion = useReducedMotion();
  const isCakeScene = sceneKey === 'cake';

  return (
    <div className="relative z-10 min-h-[100dvh] w-full flex items-center justify-center px-3 sm:px-6 py-4 sm:py-6">
      <div
        className={`w-full mx-auto transition-all duration-300 ${
          isCakeScene
            ? 'max-w-[460px] md:max-w-[640px] lg:max-w-[760px]'
            : 'max-w-[440px] md:max-w-[500px]'
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={sceneKey}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 18, scale: 0.975 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -14, scale: 0.985 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.15 : 0.42,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="w-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
