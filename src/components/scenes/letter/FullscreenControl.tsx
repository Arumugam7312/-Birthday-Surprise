import { Maximize2, Minimize2 } from 'lucide-react';

interface FullscreenControlProps {
  isFullscreen: boolean;
  onToggle: () => void;
}

export function FullscreenControl({ isFullscreen, onToggle }: FullscreenControlProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
      title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
      className="w-10 h-10 rounded-full bg-[#3a3238] hover:bg-[#4a3f47] active:scale-95 text-white flex items-center justify-center shadow-md transition-all cursor-pointer"
    >
      {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
    </button>
  );
}
