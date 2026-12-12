import { useEffect } from 'react';
import { Volume2, VolumeX, Music, Pause, Maximize2, Minimize2 } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';
import type { MusicTheme } from '../types/birthday';

interface BackgroundAudioProps {
  musicTheme: MusicTheme;
  customAudioDataUrl: string;
  isMuted: boolean;
  isPlaying: boolean;
  onToggleMute: () => void;
  onTogglePlay: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  isLightBackdrop?: boolean;
}

export function BackgroundAudio({
  musicTheme,
  customAudioDataUrl,
  isMuted,
  isPlaying,
  onToggleMute,
  onTogglePlay,
  isFullscreen,
  onToggleFullscreen,
  isLightBackdrop = false,
}: BackgroundAudioProps) {
  useEffect(() => {
    audioEngine.setTheme(musicTheme, customAudioDataUrl);
  }, [musicTheme, customAudioDataUrl]);

  useEffect(() => {
    audioEngine.setMuted(isMuted);
  }, [isMuted]);

  const btnStyle = isLightBackdrop
    ? 'bg-[#5c1638]/75 hover:bg-[#5c1638]/90 border-[#5c1638]/25 text-white shadow-md'
    : 'bg-white/10 hover:bg-white/20 border-white/15 text-amber-100';

  return (
    <>
      {/* Top-right floating utility controls matching reference video */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleMute}
          title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full border transition-colors cursor-pointer ${btnStyle}`}
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          className={`min-h-[44px] min-w-[44px] hidden sm:flex items-center justify-center rounded-full border transition-colors cursor-pointer ${btnStyle}`}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Bottom-left subtle music play/pause control matching reference video */}
      <div className="fixed bottom-4 left-4 z-50">
        <button
          type="button"
          onClick={onTogglePlay}
          title={isPlaying ? 'Pause Music' : 'Play Music'}
          aria-label={isPlaying ? 'Pause Music' : 'Play Music'}
          className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full border transition-colors cursor-pointer ${btnStyle}`}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Music className="w-4 h-4" />}
        </button>
      </div>
    </>
  );
}
