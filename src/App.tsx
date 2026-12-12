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
import { BirthdayGreetingCard } from './components/scenes/BirthdayGreetingCard';
import { BalloonPopScene } from './components/scenes/BalloonPopScene';
import { WishCollectionScene } from './components/scenes/WishCollectionScene';
import { BirthdayCakeScene } from './components/scenes/BirthdayCakeScene';
import { BirthdayGift } from './components/scenes/BirthdayGift';
import { RomanticLetter } from './components/scenes/RomanticLetter';
import { LanternReleaseScene } from './components/scenes/LanternReleaseScene';
import { OneLastThingScene } from './components/scenes/gift/OneLastThingScene';
import { FinalBirthdayScene } from './components/scenes/final/FinalBirthdayScene';

const STORY_FLOW: SceneId[] = [
  'entrance',
  'countdown',
  'reveal',
  'greetingCard',
  'balloons',
  'wishes',
  'cake',
  'gift',
  'letter',
  'lanterns',
  'oneLastThing',
  'finalBirthday',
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
    audioEngine.setTheme(config.musicTheme, config.customAudioDataUrl);
  }, [config.musicTheme, config.customAudioDataUrl]);

  useEffect(() => {
    audioEngine.setMuted(isMuted);
  }, [isMuted]);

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
  const isLightBackdrop =
    scene === 'greetingCard' || scene === 'balloons' || scene === 'letter';

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-[100dvh] w-full overflow-x-hidden flex flex-col">
        {/* Shared Midnight-Purple Mountain & Pastel Pink Backdrops */}
        <AtmosphericBackdrop scene={scene} />

        {/* Celebratory Sparkle, Heart & Confetti Canvas Overlay */}
        <ParticleEffects ref={particleRef} />

        {/* Audio & Fullscreen Controls (letter scene renders its own inside the mobile frame) */}
        {scene !== 'letter' && (
          <BackgroundAudio
            musicTheme={config.musicTheme}
            customAudioDataUrl={config.customAudioDataUrl}
            isMuted={isMuted}
            isPlaying={isPlaying}
            onToggleMute={handleToggleMute}
            onTogglePlay={handleTogglePlay}
            isFullscreen={isFullscreen}
            onToggleFullscreen={handleToggleFullscreen}
            isLightBackdrop={isLightBackdrop}
          />
        )}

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
                    isLightBackdrop
                      ? isCurrent
                        ? 'w-6 bg-[#9d174d]'
                        : isVisited
                          ? 'w-2 bg-[#9d174d]/60 hover:bg-[#9d174d]'
                          : 'w-1.5 bg-[#9d174d]/25 hover:bg-[#9d174d]/45'
                      : isCurrent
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
              onPlayJourney={() => setScene('greetingCard')}
              onBurst={handleBurst}
            />
          )}

          {scene === 'greetingCard' && (
            <BirthdayGreetingCard
              recipientName={config.recipientName}
              subtitle={config.greetingSubtitle}
              question={config.greetingQuestion}
              yesMessage={config.greetingYesMessage}
              onComplete={() => setScene('balloons')}
              onBurst={handleBurst}
            />
          )}

          {scene === 'balloons' && (
            <BalloonPopScene
              miniMessages={config.balloonMiniMessages}
              finalMessage={config.balloonFinalMessage}
              onComplete={() => setScene('wishes')}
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
              recipientName={config.recipientName}
              romanticLetter={config.romanticLetter}
              isMuted={isMuted}
              isFullscreen={isFullscreen}
              onToggleMute={handleToggleMute}
              onToggleFullscreen={handleToggleFullscreen}
              onComplete={() => setScene('lanterns')}
              onBurst={handleBurst}
            />
          )}

          {scene === 'lanterns' && (
            <LanternReleaseScene
              onComplete={() => setScene('oneLastThing')}
              onBurst={handleBurst}
            />
          )}

          {scene === 'oneLastThing' && (
            <OneLastThingScene
              onComplete={() => setScene('finalBirthday')}
              onBurst={handleBurst}
            />
          )}

          {scene === 'finalBirthday' && (
            <FinalBirthdayScene
              recipientName={config.recipientName}
              senderName={config.senderName}
              finaleMessage={config.finaleMessage}
              onBurst={handleBurst}
            />
          )}
        </SceneTransition>
      </main>
    </MotionConfig>
  );
}
