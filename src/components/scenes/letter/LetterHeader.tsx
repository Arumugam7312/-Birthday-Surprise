interface LetterHeaderProps {
  title?: string;
}

export function LetterHeader({ title = 'A Message From My Heart' }: LetterHeaderProps) {
  return (
    <h1 className="font-display italic font-semibold text-xl sm:text-[1.35rem] text-[#a0234d] text-center tracking-wide select-none">
      {title}
    </h1>
  );
}
