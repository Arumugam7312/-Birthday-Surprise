import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Mic, MicOff, RotateCw, Wind } from 'lucide-react';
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

const INITIAL_CANDLES: CandleData[] = [
  { id: 1, x: 0, z: 0.4, height: 0.48, color: '#f472b6', lit: true },
  { id: 2, x: 0.38, z: 0.12, height: 0.44, color: '#c084fc', lit: true },
  { id: 3, x: 0.24, z: -0.32, height: 0.52, color: '#fb7185', lit: true },
  { id: 4, x: -0.24, z: -0.32, height: 0.46, color: '#f5d076', lit: true },
  { id: 5, x: -0.38, z: 0.12, height: 0.5, color: '#f9a8d4', lit: true },
];

export function BirthdayCakeScene({
  recipientName,
  personalMessage,
  onComplete,
  onBurst,
}: BirthdayCakeSceneProps) {
  const [candles, setCandles] = useState<CandleData[]>(INITIAL_CANDLES);
  const [blownOut, setBlownOut] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState('');

  const micStreamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const micRafRef = useRef<number>(0);

  const webglInfo = useMemo(() => detectSoftwareWebGL(), []);
  const litCount = candles.filter((c) => c.lit).length;

  const triggerCelebration = useCallback(() => {
    setBlownOut(true);
    audioEngine.playBlowWind();
    window.setTimeout(() => {
      audioEngine.playCelebration();
      onBurst('confetti', window.innerWidth / 2, window.innerHeight * 0.45, 75);
      onBurst('hearts', window.innerWidth / 2, window.innerHeight * 0.5, 36);
      onBurst('gold', window.innerWidth / 2, window.innerHeight * 0.42, 45);
    }, 240);
  }, [onBurst]);

  const handleExtinguishOne = useCallback(
    (id: number) => {
      audioEngine.playBlowWind();
      setCandles((prev) => {
        const next = prev.map((c) => (c.id === id ? { ...c, lit: false } : c));
        if (next.every((c) => !c.lit) && !blownOut) {
          window.setTimeout(triggerCelebration, 120);
        }
        return next;
      });
    },
    [blownOut, triggerCelebration],
  );

  const handleBlowAll = useCallback(() => {
    if (blownOut) return;
    audioEngine.playBlowWind();
    INITIAL_CANDLES.forEach((c, idx) => {
      window.setTimeout(() => {
        setCandles((prev) =>
          prev.map((item) => (item.id === c.id ? { ...item, lit: false } : item)),
        );
      }, idx * 85);
    });
    window.setTimeout(triggerCelebration, INITIAL_CANDLES.length * 85 + 80);
  }, [blownOut, triggerCelebration]);

  const handleRelight = () => {
    setBlownOut(false);
    setCandles(INITIAL_CANDLES.map((c) => ({ ...c, lit: true })));
  };

  const stopMic = useCallback(() => {
    cancelAnimationFrame(micRafRef.current);
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    micStreamRef.current = null;
    if (micCtxRef.current) {
      void micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
    setMicActive(false);
  }, []);

  const toggleMic = async () => {
    if (micActive) {
      stopMic();
      return;
    }
    setMicError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        setMicError('Audio detection unavailable');
        return;
      }
      const ctx = new AudioCtx();
      micCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicActive(true);

      const monitor = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const val = (data[i] - 128) / 128;
          sum += val * val;
        }
        const rms = Math.sqrt(sum / data.length);
        if (rms > 0.14) {
          stopMic();
          handleBlowAll();
          return;
        }
        micRafRef.current = requestAnimationFrame(monitor);
      };
      micRafRef.current = requestAnimationFrame(monitor);
    } catch {
      setMicError('Microphone permission declined');
      stopMic();
    }
  };

  useEffect(() => {
    return () => {
      stopMic();
    };
  }, [stopMic]);

  return (
    <div className="min-h-[88dvh] flex flex-col items-center justify-between text-center px-2 sm:px-4 py-3 sm:py-4">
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
          {blownOut
            ? `Every wish is yours, ${recipientName || 'My Love'}`
            : `Drag to rotate the 3D cake · Tap a flame or use the button (${litCount}/5 lit)`}
        </p>
      </div>

      {/* Responsive Interactive 3D Canvas Viewport for Mobile, Tablet, Laptop & Desktop */}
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
                celebrating={blownOut}
                isSoftwareGl={webglInfo.isSoftware}
                onExtinguishOne={handleExtinguishOne}
              />
            </Canvas>
          </Suspense>
        ) : (
          /* Graceful Styled Fallback if WebGL is unavailable */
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

      {/* Bottom Controls & Personalized Reveal */}
      <div className="w-full max-w-sm flex flex-col items-center gap-3 pb-2">
        <AnimatePresence mode="wait">
          {!blownOut ? (
            <motion.div
              key="blow-controls"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="w-full flex flex-col items-center gap-2.5"
            >
              <button
                type="button"
                onClick={handleBlowAll}
                className="w-full min-h-[50px] px-6 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-rose-400 text-[#1d0f2e] font-semibold text-sm tracking-[0.14em] uppercase shadow-[0_10px_28px_rgba(245,197,94,0.42)] hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Wind className="w-4 h-4" />
                Blow Out The Candles
              </button>

              {typeof navigator !== 'undefined' && navigator.mediaDevices && (
                <button
                  type="button"
                  onClick={toggleMic}
                  className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-medium border transition-colors flex items-center gap-1.5 cursor-pointer ${
                    micActive
                      ? 'bg-rose-500/25 border-rose-300/60 text-rose-100'
                      : 'bg-white/10 hover:bg-white/18 border-white/20 text-amber-100/85'
                  }`}
                >
                  {micActive ? (
                    <>
                      <Mic className="w-3.5 h-3.5" />
                      Listening — Blow into mic
                    </>
                  ) : (
                    <>
                      <MicOff className="w-3.5 h-3.5" />
                      Optional: Blow via Microphone
                    </>
                  )}
                </button>
              )}

              {micError && <p className="text-xs text-rose-300">{micError}</p>}
            </motion.div>
          ) : (
            <motion.div
              key="wish-revealed"
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="w-full rounded-2xl bg-[#190e36]/90 border border-amber-300/35 p-4 shadow-xl"
            >
              <p className="font-display italic text-lg text-amber-200 mb-1">
                Happy Birthday, {recipientName || 'My Love'}
              </p>
              <p className="text-xs sm:text-sm text-amber-50/90 leading-relaxed mb-4">
                {personalMessage}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRelight}
                  aria-label="Relight candles"
                  className="min-h-[44px] px-4 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-amber-100 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  Relight
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playKeyTap(7);
                    onComplete();
                  }}
                  className="flex-1 min-h-[44px] px-5 rounded-full bg-gradient-to-r from-amber-300 to-amber-400 text-[#1d0f2e] font-semibold text-xs tracking-[0.16em] uppercase flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
