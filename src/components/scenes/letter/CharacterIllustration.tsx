export function CharacterIllustration() {
  return (
    <svg
      viewBox="0 0 96 64"
      className="w-14 h-10 sm:w-16 sm:h-11 select-none pointer-events-none drop-shadow-[0_3px_6px_rgba(131,24,67,0.12)]"
      aria-hidden="true"
    >
      {/* Soft shadow beneath kittens */}
      <ellipse cx="48" cy="57" rx="34" ry="5" fill="#f3c6d6" opacity="0.55" />

      {/* LEFT KITTEN: Cream-Ginger Tabby */}
      <g transform="translate(8, 8)">
        {/* Tail */}
        <path
          d="M6 42 Q-2 36 3 28"
          fill="none"
          stroke="#d9a066"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        {/* Ears */}
        <polygon points="8,16 10,4 19,11" fill="#e6b88a" stroke="#7c5234" strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="27,11 36,4 38,16" fill="#e6b88a" stroke="#7c5234" strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="10.5,14 11.5,7.5 16.5,11.5" fill="#f9a8d4" />
        <polygon points="29.5,11.5 34.5,7.5 35.5,14" fill="#f9a8d4" />
        {/* Body */}
        <ellipse cx="23" cy="39" rx="13" ry="12" fill="#f3d2b3" stroke="#7c5234" strokeWidth="1.5" />
        {/* Head */}
        <ellipse cx="23" cy="22" rx="16" ry="13.5" fill="#f3d2b3" stroke="#7c5234" strokeWidth="1.5" />
        {/* Forehead stripes */}
        <line x1="23" y1="9.5" x2="23" y2="14" stroke="#c88a55" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="19" y1="10.5" x2="20" y2="14" stroke="#c88a55" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="27" y1="10.5" x2="26" y2="14" stroke="#c88a55" strokeWidth="1.6" strokeLinecap="round" />
        {/* Eyes & cheeks */}
        <circle cx="17" cy="22" r="1.9" fill="#3f2618" />
        <circle cx="29" cy="22" r="1.9" fill="#3f2618" />
        <ellipse cx="13" cy="25" rx="2.6" ry="1.6" fill="#fb7185" opacity="0.55" />
        <ellipse cx="33" cy="25" rx="2.6" ry="1.6" fill="#fb7185" opacity="0.55" />
        {/* Tiny nose & mouth */}
        <polygon points="22,24 24,24 23,25.4" fill="#ec4899" />
        <path d="M20.5 26.5 Q23 28.2 25.5 26.5" fill="none" stroke="#5c3a24" strokeWidth="1.3" strokeLinecap="round" />
        {/* Paws */}
        <ellipse cx="17" cy="48" rx="4" ry="2.6" fill="#fff7ed" stroke="#7c5234" strokeWidth="1.2" />
        <ellipse cx="29" cy="48" rx="4" ry="2.6" fill="#fff7ed" stroke="#7c5234" strokeWidth="1.2" />
      </g>

      {/* RIGHT KITTEN: Soft Silver-Gray Kitten */}
      <g transform="translate(46, 10)">
        {/* Tail */}
        <path
          d="M36 40 Q44 34 39 26"
          fill="none"
          stroke="#9ca3af"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        {/* Ears */}
        <polygon points="7,15 9,3 18,10" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="26,10 35,3 37,15" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="9.5,13 10.5,6.5 15.5,10.5" fill="#fbcfe8" />
        <polygon points="28.5,10.5 33.5,6.5 34.5,13" fill="#fbcfe8" />
        {/* Body */}
        <ellipse cx="22" cy="37" rx="12.5" ry="11.5" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
        {/* Head */}
        <ellipse cx="22" cy="21" rx="15" ry="13" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
        {/* Eyes & cheeks */}
        <circle cx="16.5" cy="21" r="1.8" fill="#1e293b" />
        <circle cx="27.5" cy="21" r="1.8" fill="#1e293b" />
        <ellipse cx="12.5" cy="24" rx="2.5" ry="1.5" fill="#fb7185" opacity="0.55" />
        <ellipse cx="31.5" cy="24" rx="2.5" ry="1.5" fill="#fb7185" opacity="0.55" />
        {/* Nose & smile */}
        <polygon points="21,23 23,23 22,24.4" fill="#ec4899" />
        <path d="M19.5 25.5 Q22 27.2 24.5 25.5" fill="none" stroke="#334155" strokeWidth="1.3" strokeLinecap="round" />
        {/* Paws */}
        <ellipse cx="16.5" cy="46" rx="3.8" ry="2.5" fill="#f8fafc" stroke="#475569" strokeWidth="1.2" />
        <ellipse cx="27.5" cy="46" rx="3.8" ry="2.5" fill="#f8fafc" stroke="#475569" strokeWidth="1.2" />
      </g>
    </svg>
  );
}
