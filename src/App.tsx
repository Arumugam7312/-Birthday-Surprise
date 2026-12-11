/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import {
  BIRTHDAY_CONFIG,
  isFutureBirthdayDate,
  type SceneId,
} from './types/birthday';
import { audioEngine } from './utils/audioEngine';
import { AtmosphericBackdrop } from './components/AtmosphericBackdrop';
import { BackgroundAudio } from './components/BackgroundAudio';
import { ParticleEffects, type BurstKind, type ParticleEffectsHandle } from './components/ParticleEffects';
import { SceneTransition } from './components/SceneTransition';
import { BirthdayEntrance } from './components/scenes/BirthdayEntrance';
import { BirthdayCountdown } from './components/scenes/BirthdayCountdown';
import { BirthdayReveal } from './components/scenes/BirthdayReveal';
import { WishCollectionScene } from './components/scenes/WishCollectionScene';
import { BirthdayCakeScene } from './components/scenes/BirthdayCakeScene';
import { BirthdayGift } from './components/scenes/BirthdayGift';
import { RomanticLetter } from './components/scenes/RomanticLetter';
import { LanternReleaseScene } from './components/scenes/LanternReleaseScene';

const STORY_FLOW: SceneId[] = [
  'entrance',
  'countdown',
  'reveal',
  'wishes',
  'cake',
  'gift',
  'letter',
  'lanterns',
];

export default function App() {
  const config = BIRTHDAY_CONFIG;
  const [scene, setScene] = useState<SceneId>('entrance');
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const particleRef = useRef<ParticleEffectsHandle | null>(null);

  const handleBurst = useCallback(
    (kind: BurstKind, x?: number, y?: number, count?: number) => {
      particleRef.current?.burst(kind, x, y, count);
    },
    [],
  );

  const handleStartMusic = useCallback(() => {
    audioEngine.unlockAndStartMusic(config.musicTheme, config.customAudioDataUrl);
    setIsPlaying(true);
  }, [config.musicTheme, config.customAudioDataUrl]);

  const handleTogglePlay = useCallback(() => {
    const playing = audioEngine.toggleMusic();
    setIsPlaying(playing);
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      audioEngine.dispose();
    };
  }, []);

  const handleEntranceUnlock = useCallback(() => {
    if (isFutureBirthdayDate(config.birthdayDate)) {
      setScene('countdown');
    } else {
      setScene('reveal');
    }
  }, [config.birthdayDate]);

  const activeProgressIndex = STORY_FLOW.indexOf(scene);

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-[100dvh] w-full overflow-x-hidden flex flex-col">
        {/* Shared Midnight-Purple Mountain & Starry Sunset Sky */}
        <AtmosphericBackdrop scene={scene} />

        {/* Celebratory Sparkle, Heart & Confetti Canvas Overlay */}
        <ParticleEffects ref={particleRef} />

        {/* Audio & Fullscreen Controls */}
        <BackgroundAudio
          musicTheme={config.musicTheme}
          customAudioDataUrl={config.customAudioDataUrl}
          isMuted={isMuted}
          isPlaying={isPlaying}
          onToggleMute={handleToggleMute}
          onTogglePlay={handleTogglePlay}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
        />

        {/* Subtle Chapter Progress Dots at Top-Left */}
        {activeProgressIndex >= 0 && (
          <nav
            aria-label="Story progress"
            className="fixed top-6 left-5 z-40 hidden sm:flex items-center gap-1.5"
          >
            {STORY_FLOW.map((stepId, idx) => {
              const isCurrent = stepId === scene;
              const isVisited = idx < activeProgressIndex;
              return (
                <button
                  key={stepId}
                  type="button"
                  onClick={() => setScene(stepId)}
                  aria-label={`Go to ${stepId}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    isCurrent
                      ? 'w-6 bg-amber-300'
                      : isVisited
                        ? 'w-2 bg-amber-200/65 hover:bg-amber-200'
                        : 'w-1.5 bg-white/25 hover:bg-white/45'
                  }`}
                />
              );
            })}
          </nav>
        )}

        {/* Interactive Scene Stage */}
        <SceneTransition sceneKey={scene}>
          {scene === 'entrance' && (
            <BirthdayEntrance
              passcode={config.passcode}
              passcodeEnabled={config.passcodeEnabled}
              recipientName={config.recipientName}
              onUnlock={handleEntranceUnlock}
              onStartMusic={handleStartMusic}
              onBurst={handleBurst}
            />
          )}

          {scene === 'countdown' && (
            <BirthdayCountdown
              recipientName={config.recipientName}
              birthdayDate={config.birthdayDate}
              onProceedToReveal={() => setScene('reveal')}
            />
          )}

          {scene === 'reveal' && (
            <BirthdayReveal
              recipientName={config.recipientName}
              subtitle={config.revealSubtitle}
              photos={config.photos}
              onPlayJourney={() => setScene('wishes')}
              onBurst={handleBurst}
            />
          )}

          {scene === 'wishes' && (
            <WishCollectionScene
              onComplete={() => setScene('cake')}
              onBurst={handleBurst}
            />
          )}

          {scene === 'cake' && (
            <BirthdayCakeScene
              recipientName={config.recipientName}
              personalMessage={config.personalMessage}
              onComplete={() => setScene('gift')}
              onBurst={handleBurst}
            />
          )}

          {scene === 'gift' && (
            <BirthdayGift
              giftHeadline={config.giftHeadline}
              giftNote={config.giftNote}
              senderName={config.senderName}
              onComplete={() => setScene('letter')}
              onBurst={handleBurst}
            />
          )}

          {scene === 'letter' && (
            <RomanticLetter
              romanticLetter={config.romanticLetter}
              senderName={config.senderName}
              onComplete={() => setScene('lanterns')}
              onBurst={handleBurst}
            />
          )}

          {scene === 'lanterns' && (
            <LanternReleaseScene
              recipientName={config.recipientName}
              senderName={config.senderName}
              finaleMessage={config.finaleMessage}
              onReplay={() => setScene('entrance')}
              onBurst={handleBurst}
            />
          )}
        </SceneTransition>
      </main>
    </MotionConfig>
  );
}
