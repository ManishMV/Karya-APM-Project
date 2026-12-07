import { useMemo } from 'react';
import { useApp } from '../AppContext';

/** Deterministic shuffle that never returns the words already in the right order. */
export function shuffleTiles(words: string[], seed = 7): string[] {
  const out = [...words];
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let tries = 0; tries < 10; tries++) {
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    if (out.join(' ') !== words.join(' ')) break;
  }
  return out;
}

/**
 * Tap tiles to build the line. Placed tiles show in the answer box; tapping one removes it.
 * `placed` holds indices into `pool`.
 */
export function WordTiles({
  pool,
  placed,
  onChange,
  wrongIndex,
  solved,
}: {
  pool: string[];
  placed: number[];
  onChange: (p: number[]) => void;
  wrongIndex: number;
  solved: boolean;
}) {
  const { t } = useApp();
  const used = useMemo(() => new Set(placed), [placed]);
  const tile = 'min-h-[50px] rounded-xl px-3.5 text-[19px] font-medium transition active:scale-95 focus-visible:outline focus-visible:outline-4 focus-visible:outline-brand';

  return (
    <div className="space-y-3">
      <div
        className={`flex min-h-[116px] flex-wrap content-start gap-2 rounded-2xl border-2 p-3 transition-colors ${
          solved ? 'border-brand bg-brand-light' : 'border-dashed border-[#A9C5BE] bg-white'
        }`}
        aria-label={t('yourAnswer')}
      >
        {placed.length === 0 && <p className="m-auto px-2 text-center text-[15px] text-ink-soft">{t('tilesHint')}</p>}
        {placed.map((pi, k) => (
          <button
            key={`${pi}-${k}`}
            type="button"
            disabled={solved}
            onClick={() => onChange(placed.filter((_, x) => x !== k))}
            className={`${tile} motion-safe:animate-pop ${
              k === wrongIndex ? 'bg-[#FDE8E6] text-[#A3271C] ring-2 ring-[#E0675A] motion-safe:animate-shake' : solved ? 'bg-brand text-white' : 'bg-teal text-white'
            }`}
          >
            {pool[pi]}
          </button>
        ))}
        {wrongIndex === placed.length && !solved && (
          <span className="min-h-[50px] w-16 rounded-xl border-2 border-dashed border-[#E0675A] motion-safe:animate-pulse" aria-hidden />
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {pool.map((w, i) =>
          used.has(i) ? (
            <span key={i} className={`${tile} border-2 border-dashed border-[#C9D6D3] text-transparent`} aria-hidden>
              {w}
            </span>
          ) : (
            <button key={i} type="button" disabled={solved} onClick={() => onChange([...placed, i])} className={`${tile} border-2 border-[#C9D6D3] bg-white text-ink shadow-sm`}>
              {w}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
