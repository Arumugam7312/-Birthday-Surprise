import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight, Mic, MicOff, Wind } from 'lucide-react';
import * as THREE from 'three';
import { audioEngine } from '../../utils/audioEngine';
import type { BurstKind } from '../ParticleEffects';
import type { CandleData } from './CandleSystem';

const Canvas = lazy(() =>
  import('@react-three/fiber').then((mod) => ({ default: mod.Canvas })),
);
const Cake3D = lazy(() =>
  import('./Cake3D').then((mod) => ({ default: mod.Cake3D })),
);

type CakeInteractionState =
  | 'idle'
  | 'wishMoment'
  | 'microphoneListening'
  | 'extinguishing'
  | 'celebration';

type WishMode = 'button' | 'mic';

interface BirthdayCakeSceneProps {
  recipientName: string;
  personalMessage: string;
  onComplete: () => void;
  onBurst: (kind: BurstKind, x?: number, y?: number, count?: number) => void;
}

function detectSoftwareWebGL(): { supported: boolean; isSoftware: boolean } {
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) return { supported: false, isSoftware: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return {
      supported: true,
      isSoftware: /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu),
    };
  } catch {
    return { supported: false, isSoftware: true };
  }
}

function seededValue(seed: number): number {
  const x = Math.sin(seed * 17.13 + 31.7) * 43758.5453;
  return x - Math.floor(x);
}

const INITIAL_CANDLES: CandleData[] = [
  { id: 1, x: 0, z: 0.4, height: 0.48, color: '#f472b6', lit: true },
  { id: 2, x: 0.38, z: 0.12, height: 0.44, color: '#c084fc', lit: true },
  { id: 3, x: 0.24, z: -0.32, height: 0.52, color: '#fb7185', lit: true },
  { id: 4, x: -0.24, z: -0.32, height: 0.46, color: '#f5d076', lit: true },
  { id: 5, x: -0.38, z: 0.12, height: 0.5, color: '#f9a8d4', lit: true },
];

function WishMomentOverlay({ visible }: { visible: boolean }) {
  const prefersReducedMotion = useReducedMotion();

  const overlayHearts = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: `${(8 + seededValue(i + 1) * 84).toFixed(1)}%`,
        top: `${(10 + seededValue(i + 31) * 78).toFixed(1)}%`,
        size: 14 + Math.floor(seededValue(i + 61) * 12),
        duration: 3.4 + seededValue(i + 91) * 2.2,
        delay: seededValue(i + 121) * 1.2,
      })),
    [],
  );

  const overlayGlows = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => ({
        id: i,
        left: `${(6 + seededValue(i + 201) * 88).toFixed(1)}%`,
        top: `${(8 + seededValue(i + 231) * 84).toFixed(1)}%`,
        size: 3 + Math.floor(seededValue(i + 261) * 4),
        duration: 2.2 + seededValue(i + 291) * 1.8,
        delay: seededValue(i + 321) * 1.5,
      })),
    [],
  );

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="wish-moment-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.18 : 0.45, ease: 'easeInOut' }}
          role="dialog"
          aria-live="polite"
          aria-label="Make a wish"
          className="fixed inset-0 z-50 flex items-center justify-center px-6 bg-[#0d071e]/75 backdrop-blur-md overflow-hidden select-none"
        >
          {/* Soft pink and purple atmosphere */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(244, 114, 182, 0.24) 0%, rgba(168, 85, 247, 0.18) 42%, rgba(13, 7, 30, 0.6) 80%)',
            }}
          />

          {/* Small glowing particles */}
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
            {overlayGlows.map((p) => (
              <motion.span
                key={p.id}
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: [0.25, 0.9, 0.25], scale: [0.85, 1.25, 0.85] }
                }
                transition={{
                  duration: p.duration,
                  repeat: Infinity,
                  delay: p.delay,
                  ease: 'easeInOut',
                }}
                style={{
                  left: p.left,
                  top: p.top,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                }}
                className="absolute rounded-full bg-amber-200/85 shadow-[0_0_10px_rgba(253,230,138,0.8)]"
              />
            ))}
          </div>

          {/* Floating pink hearts */}
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
            {overlayHearts.map((h) => (
              <motion.div
                key={h.id}
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { y: [0, -18, 0], x: [0, 5, -5, 0], opacity: [0.4, 0.82, 0.4] }
                }
                transition={{
                  duration: h.duration,
                  repeat: Infinity,
                  delay: h.delay,
                  ease: 'easeInOut',
                }}
                style={{ left: h.left, top: h.top }}
                className="absolute"
              >
                <svg
                  width={h.size}
                  height={h.size}
                  viewBox="0 0 24 24"
                  fill="#f472b6"
                  className="drop-shadow-[0_0_10px_rgba(244,114,182,0.55)]"
                >
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </motion.div>
            ))}
          </div>

          {/* Centered Exact Wish Message (No countdown, no timer, no extra text) */}
          <motion.p
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: prefersReducedMotion ? 0.18 : 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 font-display italic text-4xl sm:text-5xl md:text-6xl font-medium text-white text-center leading-tight drop-shadow-[0_6px_30px_rgba(244,114,182,0.48)]"
          >
            Close your eyes
            <span className="block mt-1">&amp; make a wish</span>
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function BirthdayCakeScene({
  recipientName,
  personalMessage,
  onComplete,
  onBurst,
}: BirthdayCakeSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const [candles, setCandles] = useState<CandleData[]>(INITIAL_CANDLES);
  const [interactionState, setInteractionState] = useState<CakeInteractionState>('idle');
  const [contextLost, setContextLost] = useState(false);
  const [micError, setMicError] = useState('');
  const [requestingMic, setRequestingMic] = useState(false);

  const stateRef = useRef<CakeInteractionState>('idle');
  const wishTimerRef = useRef<number | null>(null);
  const extinguishTimerRef = useRef<number | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const micRafRef = useRef<number>(0);

  const webglInfo = useMemo(() => detectSoftwareWebGL(), []);
  const litCount = candles.filter((c) => c.lit).length;
  const isCelebrating =
    interactionState === 'extinguishing' || interactionState === 'celebration';

  const setSceneState = useCallback((next: CakeInteractionState) => {
    stateRef.current = next;
    setInteractionState(next);
  }, []);

  const clearWishTimers = useCallback(() => {
    if (wishTimerRef.current !== null) {
      window.clearTimeout(wishTimerRef.current);
      wishTimerRef.current = null;
    }
    if (extinguishTimerRef.current !== null) {
      window.clearTimeout(extinguishTimerRef.current);
      extinguishTimerRef.current = null;
    }
  }, []);

  const stopMic = useCallback(() => {
    cancelAnimationFrame(micRafRef.current);
    micRafRef.current = 0;
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    micStreamRef.current = null;
    if (micCtxRef.current) {
      void micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
  }, []);

  const extinguishAllAndCelebrate = useCallback(() => {
    if (
      stateRef.current === 'extinguishing' ||
      stateRef.current === 'celebration'
    ) {
      return;
    }

    stopMic();
    clearWishTimers();
    setSceneState('extinguishing');

    // Extinguish all 5 candles together smoothly
    setCandles((prev) => prev.map((c) => ({ ...c, lit: false })));
    audioEngine.playBlowWind();

    // Launch celebration sequence as smoke rises
    extinguishTimerRef.current = window.setTimeout(() => {
      setSceneState('celebration');
      audioEngine.playCelebration();
      onBurst('gold', window.innerWidth / 2, window.innerHeight * 0.42, 56);
      onBurst('hearts', window.innerWidth / 2, window.innerHeight * 0.48, 42);
      onBurst('confetti', window.innerWidth / 2, window.innerHeight * 0.44, 85);
    }, 380);
  }, [clearWishTimers, onBurst, setSceneState, stopMic]);

  const startMicrophoneBlowDetection = useCallback(() => {
    const stream = micStreamRef.current;
    if (!stream || stateRef.current !== 'microphoneListening') return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      setMicError('Audio detection is unavailable in this browser. Please use the button above.');
      stopMic();
      setSceneState('idle');
      return;
    }

    try {
      const ctx = new AudioCtx();
      micCtxRef.current = ctx;
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.65;
      source.connect(analyser);

      const timeData = new Uint8Array(analyser.fftSize);
      const freqData = new Uint8Array(analyser.frequencyBinCount);

      let baselineSum = 0;
      let baselineSamples = 0;
      let baselineRms = 0.025;
      let consecutiveBlowFrames = 0;
      const startTime = performance.now();

      const monitor = () => {
        if (stateRef.current !== 'microphoneListening') {
          return;
        }

        analyser.getByteTimeDomainData(timeData);
        analyser.getByteFrequencyData(freqData);

        let sumSq = 0;
        for (let i = 0; i < timeData.length; i++) {
          const v = (timeData[i] - 128) / 128;
          sumSq += v * v;
        }
        const rms = Math.sqrt(sumSq / timeData.length);

        // Low-frequency airflow turbulence (bins 1..20)
        let lowEnergy = 0;
        const lowEnd = Math.min(20, freqData.length);
        for (let i = 1; i < lowEnd; i++) {
          lowEnergy += freqData[i];
        }
        const avgLowEnergy = lowEnergy / Math.max(1, lowEnd - 1);

        const elapsed = performance.now() - startTime;
        if (elapsed < 350) {
          baselineSum += rms;
          baselineSamples++;
          baselineRms = Math.max(0.015, baselineSum / baselineSamples);
        } else {
          const volumeThreshold = Math.max(0.085, baselineRms * 2.4);
          const isBlowFrame = rms > volumeThreshold && avgLowEnergy > 45;
          if (isBlowFrame) {
            consecutiveBlowFrames++;
          } else {
            consecutiveBlowFrames = Math.max(0, consecutiveBlowFrames - 1);
          }

          // Require ~6 sustained frames (~100ms+) so short clicks/noise do not falsely trigger
          if (consecutiveBlowFrames >= 6) {
            extinguishAllAndCelebrate();
            return;
          }
        }

        micRafRef.current = requestAnimationFrame(monitor);
      };

      micRafRef.current = requestAnimationFrame(monitor);
    } catch {
      setMicError('Could not start microphone analysis. Please use the button above.');
      stopMic();
      setSceneState('idle');
    }
  }, [extinguishAllAndCelebrate, setSceneState, stopMic]);

  const startWishMoment = useCallback(
    (mode: WishMode) => {
      if (stateRef.current !== 'idle' && stateRef.current !== 'microphoneListening') {
        return;
      }
      clearWishTimers();
      setMicError('');
      setSceneState('wishMoment');

      // Internal 3-second silent wish duration (no visible countdown or timer)
      wishTimerRef.current = window.setTimeout(() => {
        wishTimerRef.current = null;
        if (stateRef.current !== 'wishMoment') return;

        if (mode === 'button') {
          extinguishAllAndCelebrate();
        } else {
          setSceneState('microphoneListening');
          startMicrophoneBlowDetection();
        }
      }, 3000);
    },
    [clearWishTimers, extinguishAllAndCelebrate, setSceneState, startMicrophoneBlowDetection],
  );

  const handleNormalBlowClick = useCallback(() => {
    if (stateRef.current === 'microphoneListening') {
      // Manual fallback while listening: extinguish smoothly right away
      extinguishAllAndCelebrate();
      return;
    }
    if (stateRef.current !== 'idle') return;
    startWishMoment('button');
  }, [extinguishAllAndCelebrate, startWishMoment]);

  const handleMicButtonClick = async () => {
    if (requestingMic || stateRef.current !== 'idle') return;
    setMicError('');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError(
        'Microphone blowing is not supported in this browser. Please use "Blow Out The Candles".',
      );
      return;
    }

    setRequestingMic(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      setRequestingMic(false);
      // Permission granted — show 3-second wish moment first while candles remain lit
      startWishMoment('mic');
    } catch {
      setRequestingMic(false);
      stopMic();
      setMicError(
        'Microphone access is unavailable. You can still blow out the candles with the button above.',
      );
    }
  };

  const handleExtinguishOne = useCallback(
    (id: number) => {
      if (
        stateRef.current !== 'idle' &&
        stateRef.current !== 'microphoneListening'
      ) {
        return;
      }
      audioEngine.playBlowWind();
      setCandles((prev) => {
        const next = prev.map((c) => (c.id === id ? { ...c, lit: false } : c));
        if (next.every((c) => !c.lit)) {
          window.setTimeout(() => {
            extinguishAllAndCelebrate();
          }, 150);
        }
        return next;
      });
    },
    [extinguishAllAndCelebrate],
  );

  useEffect(() => {
    return () => {
      clearWishTimers();
      stopMic();
    };
  }, [clearWishTimers, stopMic]);

  return (
    <div className="min-h-[88dvh] flex flex-col items-center justify-between text-center px-2 sm:px-4 py-3 sm:py-4">
      {/* Full-screen 3-second Wish Overlay (no visible countdown or timer) */}
      <WishMomentOverlay visible={interactionState === 'wishMoment'} />

      {/* Header */}
      <div className="pt-1 sm:pt-2 shrink-0">
        <p className="text-[11px] tracking-[0.26em] uppercase text-amber-300/90 font-semibold mb-1">
          Chapter Two
        </p>
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold text-white leading-tight mb-1">
          Make a wish &amp;
          <span className="block">Blow the candles.</span>
        </h1>
        <p className="text-xs sm:text-sm text-amber-100/75">
          {isCelebrating
            ? `Every wish is yours, ${recipientName || 'My Love'}`
            : `Drag to rotate the 3D cake · Tap a flame or use the button (${litCount}/5 lit)`}
        </p>
      </div>

      {/* Responsive Interactive 3D Canvas Viewport */}
      <div className="relative w-full h-[360px] sm:h-[410px] md:h-[440px] lg:h-[470px] max-h-[54dvh] min-h-[310px] my-1">
        {webglInfo.supported && !contextLost ? (
          <Suspense
            fallback={
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-amber-100/80">
                <div className="w-10 h-10 rounded-full border-2 border-amber-300/30 border-t-amber-300 animate-spin" />
                <p className="text-xs tracking-wider uppercase">Preparing 3D Cake...</p>
              </div>
            }
          >
            <Canvas
              shadows={!webglInfo.isSoftware}
              dpr={webglInfo.isSoftware ? 1 : [1, 2]}
              camera={{ position: [0, 1.38, 6.7], fov: 38 }}
              gl={{
                antialias: !webglInfo.isSoftware,
                alpha: true,
                powerPreference: 'high-performance',
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.1,
              }}
              onCreated={({ gl }) => {
                gl.outputColorSpace = THREE.SRGBColorSpace;
                const dom = gl.domElement;
                dom.addEventListener('webglcontextlost', (e) => {
                  e.preventDefault();
                  setContextLost(true);
                });
                dom.addEventListener('webglcontextrestored', () => {
                  setContextLost(false);
                });
              }}
              className="w-full h-full touch-none"
            >
              <Cake3D
                candles={candles}
                celebrating={isCelebrating}
                isSoftwareGl={webglInfo.isSoftware}
                onExtinguishOne={handleExtinguishOne}
              />
            </Canvas>
          </Suspense>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center rounded-3xl bg-white/8 border border-white/15 p-6">
            <div className="w-40 h-32 rounded-2xl bg-gradient-to-b from-pink-400 to-purple-500 border-2 border-amber-200/70 flex items-center justify-center shadow-xl mb-3">
              <span className="font-display text-2xl text-white">Happy Birthday</span>
            </div>
            <p className="text-xs text-amber-100/80">
              3D WebGL preview paused on this device
            </p>
          </div>
        )}
      </div>

      {/* Bottom Controls & Celebration Reveal */}
      <div className="w-full max-w-sm flex flex-col items-center gap-3 pb-2">
        <AnimatePresence mode="wait">
          {!isCelebrating ? (
            <motion.div
              key="blow-controls"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="w-full flex flex-col items-center gap-2.5"
            >
              <button
                type="button"
                disabled={interactionState === 'wishMoment' || requestingMic}
                onClick={handleNormalBlowClick}
                className="w-full min-h-[50px] px-6 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-rose-400 text-[#1d0f2e] font-semibold text-sm tracking-[0.14em] uppercase shadow-[0_10px_28px_rgba(245,197,94,0.42)] hover:brightness-105 active:scale-[0.98] disabled:opacity-60 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Wind className="w-4 h-4" />
                {interactionState === 'microphoneListening'
                  ? 'Blow Out Manually'
                  : 'Blow Out The Candles'}
              </button>

              <button
                type="button"
                disabled={
                  requestingMic ||
                  interactionState === 'wishMoment' ||
                  interactionState === 'microphoneListening'
                }
                onClick={handleMicButtonClick}
                className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-medium border transition-colors flex items-center gap-1.5 cursor-pointer disabled:cursor-default ${
                  interactionState === 'microphoneListening'
                    ? 'bg-rose-500/25 border-rose-300/60 text-rose-100'
                    : 'bg-white/10 hover:bg-white/18 border-white/20 text-amber-100/85'
                }`}
              >
                {interactionState === 'microphoneListening' ? (
                  <>
                    <Mic className="w-3.5 h-3.5" />
                    Listening — blow gently toward your mic
                  </>
                ) : requestingMic ? (
                  <>
                    <Mic className="w-3.5 h-3.5" />
                    Requesting microphone access...
                  </>
                ) : (
                  <>
                    <MicOff className="w-3.5 h-3.5" />
                    Optional: Blow via Microphone
                  </>
                )}
              </button>

              {micError && (
                <p className="text-xs text-rose-200 max-w-xs leading-relaxed">
                  {micError}
                </p>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="wish-revealed"
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 14, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="w-full rounded-2xl bg-[#190e36]/90 border border-amber-300/35 p-4 sm:p-5 shadow-xl"
            >
              <p className="text-[11px] tracking-[0.22em] uppercase text-amber-300 font-semibold mb-1">
                Happy Birthday, {recipientName ? recipientName.toUpperCase() : 'MY LOVE'} ❤️
              </p>
              <p className="font-display italic text-xl sm:text-2xl text-white mb-1.5">
                Your wish is on its way! ❤️
              </p>
              <p className="text-xs sm:text-sm text-amber-50/90 leading-relaxed mb-4">
                May all your dreams come true. May your life always shine as beautifully as you do.
                {personalMessage ? ` ${personalMessage}` : ''}
              </p>

              <button
                type="button"
                onClick={() => {
                  audioEngine.playKeyTap(7);
                  onComplete();
                }}
                className="w-full min-h-[46px] px-5 rounded-full bg-gradient-to-r from-amber-300 to-amber-400 text-[#1d0f2e] font-semibold text-xs tracking-[0.16em] uppercase flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
