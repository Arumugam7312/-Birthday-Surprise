interface TypewriterTextProps {
  text: string;
  visibleChars: number;
  showCursor: boolean;
  isGreeting?: boolean;
  isSignature?: boolean;
}

export function TypewriterText({
  text,
  visibleChars,
  showCursor,
  isGreeting = false,
  isSignature = false,
}: TypewriterTextProps) {
  // Split by Unicode code points so emojis like 🥰, 🎉, 💝 never render as broken surrogates
  const chars = Array.from(text);
  const shown = chars.slice(0, visibleChars).join('');

  return (
    <p
      className={`font-display italic text-center leading-[1.55] text-[#4c1d2e] ${
        isGreeting
          ? 'text-[15.5px] sm:text-[16.5px] font-semibold text-[#6b1d38]'
          : isSignature
            ? 'text-[14.5px] sm:text-[15.5px] font-medium text-[#6b1d38]'
            : 'text-[13.5px] sm:text-[14.5px]'
      }`}
    >
      <span>{shown}</span>
      {showCursor && (
        <span
          aria-hidden="true"
          className="inline-block w-[2px] h-[1.05em] bg-[#ec4899] align-middle ml-0.5 rounded-full animate-pulse"
        />
      )}
    </p>
  );
}
