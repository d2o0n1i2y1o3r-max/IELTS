export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="gold-trophy-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="50%" stopColor="#EAB308" />
          <stop offset="100%" stopColor="#CA8A04" />
        </linearGradient>
        <linearGradient id="gold-ring-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <filter id="gold-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Dark shield / circle backdrop */}
      <circle cx="20" cy="20" r="19" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />

      {/* Trophy Handles */}
      <path
        d="M 9 12 C 4 12, 4 23, 13 24"
        stroke="url(#gold-trophy-grad)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 31 12 C 36 12, 36 23, 27 24"
        stroke="url(#gold-trophy-grad)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* Trophy Cup Cup Body */}
      <path
        d="M 11 9 L 29 9 C 29 18, 26 25, 20 25 C 14 25, 11 18, 11 9 Z"
        fill="url(#gold-trophy-grad)"
        filter="url(#gold-glow)"
      />

      {/* Rim */}
      <rect x="10" y="7" width="20" height="3" rx="1.5" fill="url(#gold-ring-grad)" />

      {/* Trophy Stem & Pedestal Base */}
      <rect x="18" y="24" width="4" height="6" fill="url(#gold-ring-grad)" />
      <path d="M 13 30 L 27 30 L 29 35 L 11 35 Z" fill="url(#gold-trophy-grad)" />
      <rect x="10" y="34" width="20" height="2.5" rx="1" fill="#FEF08A" />

      {/* 9.0 Band Badge Text inside Trophy */}
      <rect x="14" y="13" width="12" height="7" rx="2" fill="#020617" opacity="0.85" />
      <text
        x="20"
        y="18.5"
        textAnchor="middle"
        fontSize="5.5"
        fontWeight="900"
        fill="#FDE047"
        fontFamily="sans-serif"
        letterSpacing="-0.2"
      >
        9.0
      </text>

      {/* Sparkles */}
      <path d="M 7 8 L 8 6 L 9 8 L 11 9 L 9 10 L 8 12 L 7 10 L 5 9 Z" fill="#FEF08A" />
      <path d="M 33 7 L 33.5 5.5 L 34 7 L 35.5 7.5 L 34 8 L 33.5 9.5 L 33 8 L 31.5 7.5 Z" fill="#FEF08A" />
    </svg>
  );
}
