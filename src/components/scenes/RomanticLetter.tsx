import type { BurstKind } from '../ParticleEffects';
import { RomanticLetterScene } from './letter/RomanticLetterScene';

interface RomanticLetterProps {
  recipientName: string;
  romanticLetter: string;
  isMuted: boolean;
  isFullscreen: boolean;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onComplete: () => void;
  onBurst: (kind: BurstKind, x?: number, y?: number, count?: number) => void;
}

export function RomanticLetter(props: RomanticLetterProps) {
  return <RomanticLetterScene {...props} />;
}
