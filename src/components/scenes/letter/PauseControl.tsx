import { Pause, Play } from 'lucide-react';

interface PauseControlProps {
  paused: boolean;
  onToggle: () => void;
}

export function PauseControl({ paused, onToggle }: PauseControlProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={paused ? 'Resume letter animation' : 'Pause letter animation'}
      title={paused ? 'Resume' : 'Pause'}
      className="w-10 h-10 rounded-full bg-[#3a3238] hover:bg-[#4a3f47] active:scale-95 text-white flex items-center justify-center shadow-md transition-all cursor-pointer"
    >
      {paused ? <Play className="w-4 h-4 fill-current ml-0.5" /> : <Pause className="w-4 h-4" />}
    </button>
  );
}
