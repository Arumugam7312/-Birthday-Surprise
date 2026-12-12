import { Volume2, VolumeX } from 'lucide-react';

interface SoundControlProps {
  isMuted: boolean;
  onToggle: () => void;
}

export function SoundControl({ isMuted, onToggle }: SoundControlProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
      title={isMuted ? 'Unmute audio' : 'Mute audio'}
      className="w-10 h-10 rounded-full bg-[#3a3238] hover:bg-[#4a3f47] active:scale-95 text-white flex items-center justify-center shadow-md transition-all cursor-pointer"
    >
      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
    </button>
  );
}
