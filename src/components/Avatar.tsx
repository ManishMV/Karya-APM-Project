/**
 * Original guide character (not traced from any existing app):
 * a woman with hair in a side-parted bun, bindi, gold studs, a saree with a border.
 */
export function Avatar({ size = 96, speaking = false, onClick, label }: { size?: number; speaking?: boolean; onClick?: () => void; label?: string }) {
  const svg = (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden className="block">
      <defs>
        <clipPath id="av-clip">
          <circle cx="50" cy="50" r="46" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="46" fill="#DCDDDC" />
      <g clipPath="url(#av-clip)">
        {/* bun behind head */}
        <circle cx="70" cy="30" r="11" fill="#2B1B14" />
        {/* neck */}
        <rect x="43" y="58" width="14" height="14" rx="4" fill="#A8694A" />
        {/* saree / blouse */}
        <path d="M14 100c2-18 16-28 36-28s34 10 36 28Z" fill="#E8B04A" />
        <path d="M30 100c3-14 9-22 20-24l8 24Z" fill="#0F7A5A" />
        <path d="M50 76l8 24h-4l-7-22Z" fill="#F4D58A" />
        {/* face */}
        <ellipse cx="50" cy="45" rx="17" ry="19" fill="#B9774F" />
        {/* hair cap with side part */}
        <path d="M32 45c-2-15 7-26 19-26 12 0 20 9 19 23-3-7-9-12-17-13-5 4-12 8-21 16Z" fill="#2B1B14" />
        {/* ears + studs */}
        <ellipse cx="33" cy="47" rx="2.6" ry="4" fill="#A8694A" />
        <ellipse cx="67" cy="47" rx="2.6" ry="4" fill="#A8694A" />
        <circle cx="33" cy="51.5" r="1.8" fill="#F2C14E" />
        <circle cx="67" cy="51.5" r="1.8" fill="#F2C14E" />
        {/* brows, eyes */}
        <path d="M40 39.5q4-2.2 7 0M53 39.5q3-2.2 7 0" stroke="#2B1B14" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <ellipse cx="43.5" cy="45" rx="1.8" ry="2.2" fill="#1E1410" />
        <ellipse cx="56.5" cy="45" rx="1.8" ry="2.2" fill="#1E1410" />
        {/* bindi */}
        <circle cx="50" cy="38" r="1.5" fill="#C8323A" />
        {/* cheeks */}
        <circle cx="40" cy="51" r="2.8" fill="#C9694F" opacity=".45" />
        <circle cx="60" cy="51" r="2.8" fill="#C9694F" opacity=".45" />
        {/* nose + smile */}
        <path d="M50 47v3.5" stroke="#8E5338" strokeWidth="1.3" strokeLinecap="round" />
        {speaking ? (
          <ellipse cx="50" cy="55.5" rx="4.2" ry="2.8" fill="#7A2E26" className="motion-safe:animate-[pulse_.5s_ease-in-out_infinite]" />
        ) : (
          <path d="M45 54.5q5 4 10 0" stroke="#7A2E26" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        )}
      </g>
      <circle cx="50" cy="50" r="46" fill="none" stroke="#4FC08D" strokeWidth="3" />
    </svg>
  );
  const ring = speaking ? 'motion-safe:animate-ring' : '';
  if (!onClick) return <span className={`inline-block rounded-full ${ring}`}>{svg}</span>;
  return (
    <button type="button" onClick={onClick} aria-label={label} className={`rounded-full ${ring} focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand`}>
      {svg}
    </button>
  );
}
