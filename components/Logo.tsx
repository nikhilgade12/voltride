export function Bolt({ size = 28, color = '#0F7B5F' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
    </svg>
  );
}

export function Logo({ href = '/' }: { href?: string }) {
  return (
    <a href={href} className="logo">
      <Bolt />
      VoltRide Pool
    </a>
  );
}
