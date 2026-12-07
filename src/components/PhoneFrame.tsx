import { useEffect, useState, type ReactNode } from 'react';

const SCREEN_W = 360;
const SCREEN_H = 740;
const BEZEL = 12;
const FRAME_W = SCREEN_W + BEZEL * 2;
const FRAME_H = SCREEN_H + BEZEL * 2;

/** Scale that makes the whole phone fit the space left under the top bar. */
export function usePhoneScale(reservedTop: number) {
  const calc = () => Math.min(1, Math.max(0.55, (window.innerHeight - reservedTop) / FRAME_H));
  const [scale, setScale] = useState(calc);
  useEffect(() => {
    const on = () => setScale(calc());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reservedTop]);
  return scale;
}

function StatusBar() {
  return (
    <div className="flex h-6 shrink-0 items-center justify-between bg-teal-dark px-5 text-[11px] font-semibold text-white" aria-hidden>
      <span>9:41</span>
      <span className="flex items-center gap-1.5">
        <svg width="16" height="10" viewBox="0 0 16 10">
          <rect x="0" y="7" width="3" height="3" rx=".5" fill="#fff" />
          <rect x="4.3" y="5" width="3" height="5" rx=".5" fill="#fff" />
          <rect x="8.6" y="2.5" width="3" height="7.5" rx=".5" fill="#fff" />
          <rect x="12.9" y="0" width="3" height="10" rx=".5" fill="#fff" opacity=".4" />
        </svg>
        <span className="text-[10px] opacity-90">3G</span>
        <svg width="22" height="11" viewBox="0 0 22 11">
          <rect x=".5" y=".5" width="18" height="10" rx="2.5" fill="none" stroke="#fff" />
          <rect x="2" y="2" width="11" height="7" rx="1.2" fill="#F2B233" />
          <rect x="19.5" y="3.5" width="2" height="4" rx="1" fill="#fff" />
        </svg>
      </span>
    </div>
  );
}

/** 360×740 phone for the desktop reviewer view, scaled down to fit short windows. */
export function PhoneFrame({ children, scale }: { children: ReactNode; scale: number }) {
  return (
    <div style={{ width: FRAME_W * scale, height: FRAME_H * scale }} className="shrink-0">
      <div
        style={{ width: FRAME_W, height: FRAME_H, padding: BEZEL, transform: `scale(${scale})`, transformOrigin: 'top left' }}
        className="rounded-[46px] bg-[#16201F] shadow-[0_30px_60px_-20px_rgba(10,58,59,.55),inset_0_0_0_2px_#2c3a39]"
      >
        <div className="flex h-full w-full flex-col overflow-hidden rounded-[34px] bg-teal-dark">
          <StatusBar />
          <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
          <div className="flex h-4 shrink-0 items-center justify-center bg-teal-dark" aria-hidden>
            <span className="h-1 w-28 rounded-full bg-white/70" />
          </div>
        </div>
      </div>
    </div>
  );
}

export const PHONE = { FRAME_W, FRAME_H };
