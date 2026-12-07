import { useEffect } from 'react';
import { useApp } from '../AppContext';
import type { StringKey } from '../content/strings';
import { Close, Replay } from './Icons';

/**
 * One line at the top when she comes back mid-training: what she finished last time.
 * Text only (no voice), so it never talks over the step's own guide. Goes away by itself.
 */
export function RecapBar({ step, onClose }: { step: number; onClose: () => void }) {
  const { t } = useApp();
  useEffect(() => {
    const id = setTimeout(onClose, 8000);
    return () => clearTimeout(id);
  }, [onClose]);

  const prev = `stepName${step - 1}` as StringKey;
  return (
    <div className="flex items-center gap-2 bg-mint-banner px-3 py-2 text-[14px] text-teal-dark motion-safe:animate-rise" role="status" data-recap>
      <Replay size={18} />
      <p className="min-w-0 flex-1 leading-snug">
        <span className="font-semibold">{t('welcomeBack')}</span> {t('lastTime').replace('{x}', t(prev))}
      </p>
      <button type="button" onClick={onClose} aria-label={t('close')} className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-white/50">
        <Close size={16} />
      </button>
    </div>
  );
}
