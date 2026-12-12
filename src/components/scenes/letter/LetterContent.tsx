import { TypewriterText } from './TypewriterText';

interface LetterContentProps {
  paragraphs: string[];
  activeStage: number;
  activeCharCount: number;
  isComplete: boolean;
}

export function LetterContent({
  paragraphs,
  activeStage,
  activeCharCount,
  isComplete,
}: LetterContentProps) {
  return (
    <div className="space-y-2.5 sm:space-y-3 text-center">
      {paragraphs.map((paragraph, idx) => {
        if (idx > activeStage && !isComplete) {
          return null;
        }

        const totalChars = Array.from(paragraph).length;
        const visibleChars =
          isComplete || idx < activeStage ? totalChars : activeCharCount;
        const showCursor = !isComplete && idx === activeStage;
        const isGreeting = idx === 0;
        const isSignature = idx >= paragraphs.length - 2;

        return (
          <TypewriterText
            key={idx}
            text={paragraph}
            visibleChars={visibleChars}
            showCursor={showCursor}
            isGreeting={isGreeting}
            isSignature={isSignature}
          />
        );
      })}
    </div>
  );
}
