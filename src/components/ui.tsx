import type { ReactNode } from 'react';
import { ArrowCircle, Speaker, TapHand } from './Icons';
import { Avatar } from './Avatar';
import { STEP_COUNT } from '../content/reviewerNotes';
import { useApp } from '../AppContext';

/** A line of text where one word can be lit up while it's spoken. */
export function KaraokeLine({ text, active, className = '' }: { text: string; active: number; className?: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span className={className}>
      {words.map((w, i) => (
        <span key={i}>
          <span
            className={`rounded-md px-0.5 transition-colors duration-150 ${
              i === active ? 'bg-brand-light text-brand-dark' : i < active ? 'text-ink' : active >= 0 ? 'text-ink/70' : 'text-ink'
            }`}
          >
            {w}
          </span>{' '}
        </span>
      ))}
    </span>
  );
}

export function Sub({ children }: { children: ReactNode }) {
  if (!children) return null;
  return <span className="mt-1 block text-[12px] font-normal leading-snug text-[#8A9391]">{children}</span>;
}

/** White speech bubble, like the app's guide instructions. Tap to hear again. */
export function Bubble({
  children,
  sub,
  onReplay,
  replayLabel,
  tail = 'top-right',
  big = false,
}: {
  children: ReactNode;
  sub?: ReactNode;
  onReplay?: () => void;
  replayLabel?: string;
  tail?: 'top-right' | 'top-center' | 'none';
  big?: boolean;
}) {
  const tailCls =
    tail === 'top-right'
      ? 'before:right-8 before:-top-2'
      : tail === 'top-center'
        ? 'before:left-1/2 before:-translate-x-1/2 before:-top-2'
        : 'before:hidden';
  return (
    <div
      className={`relative rounded-md bg-white px-4 py-3 shadow-[0_2px_10px_rgba(10,58,59,.12)] before:absolute before:h-4 before:w-4 before:rotate-45 before:bg-white ${tailCls}`}
    >
      <div className="relative flex items-start gap-3">
        <p className={`flex-1 ${big ? 'text-[21px] leading-[1.55]' : 'text-[17px] leading-[1.5]'} text-ink`}>
          {children}
          <Sub>{sub}</Sub>
        </p>
        {onReplay && (
          <button
            type="button"
            onClick={onReplay}
            aria-label={replayLabel}
            className="-mr-1 -mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-full text-brand hover:bg-brand-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
          >
            <Speaker size={22} />
          </button>
        )}
      </div>
    </div>
  );
}

/** Full-width solid green button with the tap hint and circled arrow, as on the app's bottom buttons. */
export function BigButton({
  children,
  onClick,
  disabled,
  hint = false,
  arrow = true,
  variant = 'primary',
  sub,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  hint?: boolean;
  arrow?: boolean;
  variant?: 'primary' | 'outline';
  sub?: ReactNode;
}) {
  const cls =
    variant === 'primary'
      ? 'bg-brand text-white active:bg-brand-dark disabled:bg-[#9DC9B6]'
      : 'bg-white text-teal border-2 border-teal/80 active:bg-mint-bg';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`relative flex min-h-[60px] w-full items-center justify-center gap-3 rounded-[10px] px-14 py-2 text-[18px] font-semibold transition-[transform,background] active:scale-[.99] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal ${cls}`}
    >
      {hint && !disabled && (
        <span className="absolute left-4 top-1/2 -translate-y-1/2">
          <TapHand />
        </span>
      )}
      <span className="flex flex-col items-center leading-tight">
        <span>{children}</span>
        {sub && <span className="text-[11px] font-normal opacity-80">{sub}</span>}
      </span>
      {arrow && <ArrowCircle size={26} className={variant === 'primary' ? 'text-white' : 'text-teal'} />}
    </button>
  );
}

export function TextButton({ children, onClick, icon }: { children: ReactNode; onClick: () => void; icon?: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mx-auto flex min-h-[48px] items-center justify-center gap-2 rounded-lg px-4 text-[16px] font-semibold text-brand hover:bg-brand-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
    >
      {icon}
      {children}
    </button>
  );
}

/** Teal header for the learning steps: title, progress, and the guide in the corner (like the app's form screens). */
export function LearnHeader({
  title,
  step,
  speaking = false,
  onAvatar,
  avatarLabel,
  avatar = true,
  tag = step >= 1 && step <= 6 ? 'practice' : step === 7 ? 'real' : null, // Steps 1–6 practice, 7 the real batch
  tagLabel,
}: {
  title: string;
  step: number;
  /** Practice (gold clips, instant help) vs real (reviewed later). Derived from the step by default. */
  tag?: 'practice' | 'real' | null;
  tagLabel?: string;
  speaking?: boolean;
  onAvatar?: () => void;
  avatarLabel?: string;
  avatar?: boolean;
}) {
  const { t } = useApp();
  const label = tagLabel ?? (tag === 'practice' ? t('practiceTag') : tag === 'real' ? t('realTag') : undefined);
  return (
    <header className="relative z-10 bg-teal px-4 py-3 text-white">
      <div className="flex min-h-[44px] items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <h1 className="truncate text-[17px] font-semibold">{title}</h1>
            {tag && label && (
              <span
                data-mode-tag={tag}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-semibold leading-5 ${
                  tag === 'practice' ? 'bg-mint-banner text-teal-dark' : 'bg-[#F2B233] text-teal-dark'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${tag === 'practice' ? 'bg-brand' : 'bg-teal-dark'}`} aria-hidden />
                {/* The fallback font sits text ~2px high in its line box; nudge it to the optical centre. */}
                <span className="translate-y-[2px]">{label}</span>
              </span>
            )}
          </div>
          {/* Learning progress covers steps 1–8. The next-day review sits outside it. */}
          {step <= STEP_COUNT && (
            <div className="mt-2 flex gap-1" role="progressbar" aria-label={title} aria-valuemin={1} aria-valuemax={STEP_COUNT} aria-valuenow={step}>
              {Array.from({ length: STEP_COUNT }, (_, i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? 'bg-brand-soft' : 'bg-white/20'}`} />
              ))}
            </div>
          )}
        </div>
        {avatar && <Avatar size={58} speaking={speaking} onClick={onAvatar} label={avatarLabel} />}
      </div>
    </header>
  );
}

/** Screen layout: header, scrolling body, pinned footer. */
export function Screen({ header, children, footer, pattern = false }: { header?: ReactNode; children: ReactNode; footer?: ReactNode; pattern?: boolean }) {
  return (
    <div className={`flex h-full flex-col bg-mint-bg ${pattern ? 'bg-pattern' : ''}`}>
      {header}
      <main className="flex-1 overflow-y-auto overscroll-contain px-4 pb-4">{children}</main>
      {footer && <footer className="space-y-1 px-4 pb-4 pt-2">{footer}</footer>}
    </div>
  );
}

export function PlayBig({ onClick, label, playing, small = false }: { onClick: () => void; label: string; playing: boolean; small?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`grid ${small ? 'h-[72px] w-[72px]' : 'h-24 w-24'} place-items-center rounded-full bg-teal text-white shadow-lg transition active:scale-95 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-brand ${playing ? 'motion-safe:animate-ring' : ''}`}
    >
      {playing ? <Speaker size={40} /> : <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden><path d="M8 5v14l11-7z" fill="currentColor" /></svg>}
    </button>
  );
}
