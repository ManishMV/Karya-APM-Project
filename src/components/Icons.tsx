import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };
const base = (size = 24): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
});

export const ArrowCircle = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <circle cx="12" cy="12" r="11" fill="currentColor" stroke="none" />
    <path d="M7 12h9m-4-4 4 4-4 4" stroke="#00875A" strokeWidth={2.4} />
  </svg>
);
export const Play = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5Z" fill="currentColor" stroke="none" />
  </svg>
);
export const Replay = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);
export const Turtle = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M4 15c0-4 3.5-7 8-7s8 3 8 7H4Z" />
    <path d="M8 8.6 10 15m6-6.4L14 15M5 15l-1 3m15-3 1 3M20 13h1.5a1.5 1.5 0 0 0 0-3H19" />
  </svg>
);
export const EarOff = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M6 8.5a6 6 0 0 1 10.6-3.8M18 9c0 2.5-1.2 3.6-2.3 4.6-1 .9-1.7 1.6-1.7 3.4a3 3 0 0 1-5.4 1.8" />
    <path d="M10 9.5a2 2 0 0 1 3-1.7M3 3l18 18" />
  </svg>
);
export const Speaker = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
  </svg>
);
export const Bell = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z" fill="currentColor" />
    <path d="M10 20.5a2 2 0 0 0 4 0" />
  </svg>
);
export const Menu = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M3 6h18M3 12h18M3 18h18" />
  </svg>
);
export const ArrowLeft = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);
export const Plus = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const Award = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <rect x="3" y="4" width="13" height="11" rx="1.5" fill="currentColor" stroke="none" />
    <path d="M6 8h7M6 11h4" stroke="#fff" />
    <circle cx="17.5" cy="14" r="3.5" fill="#fff" />
    <path d="M16 17.5 15.5 21l2-1 2 1-.5-3.5" />
  </svg>
);
export const Refresh = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v3" fill="currentColor" />
    <path d="M3 7v11a2 2 0 0 0 2 2h7" fill="none" />
    <path d="M21 17a4 4 0 1 1-1.2-2.8M21 13v3h-3" />
  </svg>
);
export const Qr = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4" />
    <path d="M8 8h3v3H8zM13 13h3v3h-3zM13 8h3M8 13v3" />
  </svg>
);
export const Gear = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" />
  </svg>
);
export const Power = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M12 3v8M7 6.5a7 7 0 1 0 10 0" />
  </svg>
);
export const Doc = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M8 3h7l4 4v11a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
    <path d="M15 3v4h4M5 7v13a1 1 0 0 0 1 1h10" />
  </svg>
);
export const User = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p} stroke="none">
    <circle cx="12" cy="8" r="4.5" fill="#D9A066" />
    <path d="M3.5 22a8.5 8.5 0 0 1 17 0Z" fill="#1E5BA8" />
  </svg>
);
export const Headphones = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
    <rect x="3" y="14" width="4.5" height="7" rx="1.5" fill="currentColor" />
    <rect x="16.5" y="14" width="4.5" height="7" rx="1.5" fill="currentColor" />
  </svg>
);
export const Check = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" strokeWidth={3} />
  </svg>
);
export const Clipboard = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <rect x="5" y="4" width="14" height="17" rx="2" fill="#fff" stroke="#F2B233" strokeWidth={2} />
    <rect x="9" y="2.5" width="6" height="3.5" rx="1" fill="#F2B233" stroke="none" />
    <path d="m8.5 13 2.5 2.5 4.5-5" stroke="#00875A" strokeWidth={2.4} />
  </svg>
);
export const Clock = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);
export const Download = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M12 4v11m-5-5 5 5 5-5M5 20h14" />
  </svg>
);
export const Info = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 11v6M12 7.5v.5" />
  </svg>
);
export const Close = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
export const Pencil = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M4 20l1-4L16 5a2 2 0 0 1 3 3L8 19l-4 1Z" fill="#F2B233" stroke="#0A3A3B" />
    <path d="M14 7l3 3" stroke="#0A3A3B" />
  </svg>
);

/** Original "tap here" finger, echoing the hint on the app's bottom buttons. */
export const TapHand = ({ size = 36 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
    <circle cx="12" cy="12" r="10" fill="#fff" opacity=".28" className="motion-safe:animate-pulse" />
    <path
      d="M12 12c0-1.7 2.6-1.7 2.6 0v8.2l1-.2v-2.6c0-1.6 2.5-1.6 2.5 0v2.4l1-.1v-1.4c0-1.6 2.5-1.6 2.5 0v1.8l1 .1c0-1.5 2.4-1.5 2.4 0v5.8c0 4.4-3.2 7.5-7.6 7.5h-.8c-2.6 0-4.4-1.2-5.8-3.2l-3.9-5.6c-.9-1.4.9-2.9 2.1-1.7l2.9 2.9V12Z"
      fill="#F7CBA4"
      stroke="#C98D63"
      strokeWidth="1"
    />
  </svg>
);

export const Eye = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
