export default function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="rounded-lg shrink-0"
    >
      <defs>
        <linearGradient id="ieltso-navy-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0F1D36" />
          <stop offset="100%" stopColor="#070E1C" />
        </linearGradient>
        <linearGradient id="ieltso-crimson-arc" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#BE123C" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="512" height="512" rx="112" fill="url(#ieltso-navy-bg)" />
      <path
        d="M 118 205 A 150 150 0 0 1 372 135"
        stroke="#FFFFFF"
        strokeWidth="18"
        strokeLinecap="round"
        fill="none"
        opacity="0.95"
      />
      <path
        d="M 394 307 A 150 150 0 0 1 140 377"
        stroke="url(#ieltso-crimson-arc)"
        strokeWidth="18"
        strokeLinecap="round"
        fill="none"
      />
      <text
        x="256"
        y="286"
        textAnchor="middle"
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
        fontSize="108"
        fontWeight="900"
        letterSpacing="-3"
      >
        <tspan fill="#FFFFFF">IELTS</tspan>
        <tspan fill="#E11D48">O</tspan>
      </text>
    </svg>
  );
}
