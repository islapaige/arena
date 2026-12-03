// Our own drawing: a sun setting over a turquoise wave.
export function SunLogo({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 132 132" aria-hidden="true">
      <circle cx="66" cy="66" r="64" fill="#F8D9B4" />
      <circle cx="66" cy="62" r="26" fill="#F2B441" />
      <circle cx="66" cy="62" r="18" fill="#D9622B" />
      <g stroke="#D9622B" strokeWidth="4" strokeLinecap="round">
        <line x1="66" y1="22" x2="66" y2="30" />
        <line x1="96" y1="34" x2="91" y2="39" />
        <line x1="36" y1="34" x2="41" y2="39" />
        <line x1="106" y1="62" x2="98" y2="62" />
        <line x1="26" y1="62" x2="34" y2="62" />
      </g>
      <path d="M12 96 Q39 84 66 96 T120 96 L120 112 Q66 140 12 112 Z" fill="#1E9C97" />
      <path d="M14 104 Q40 92 66 104 T118 104" stroke="#BFE7E2" strokeWidth="3" fill="none" />
    </svg>
  );
}
