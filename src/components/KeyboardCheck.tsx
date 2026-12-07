import { useState } from 'react';
import { useApp, useSub } from '../AppContext';
import { STRINGS } from '../content/strings';
import { log } from '../lib/events';
import { hasKannada, hasLatin, toKannada, type TypeMode } from '../lib/translit';
import { Check } from './Icons';
import { BigButton, Bubble, LearnHeader, Screen, Sub, TextButton } from './ui';

const WORD = 'ಅಮ್ಮ';

/**
 * Before her first typing clip (Kannada only): can she type Kannada letters?
 * Kannada letters → keep her keyboard. English letters, or "I can't type Kannada" → type in English letters,
 * shown in Kannada. She never fails this; it only picks the easier way in.
 */
export function KeyboardCheck({ step, onDone }: { step: number; onDone: (mode: TypeMode) => void }) {
  const { t } = useApp();
  const sub = useSub();
  const en = STRINGS.en;
  const [text, setText] = useState('');
  const [cant, setCant] = useState(false);

  const result: 'kannada' | 'latin' | 'cant' | null = hasKannada(text) ? 'kannada' : hasLatin(text) ? 'latin' : cant ? 'cant' : null;
  const mode: TypeMode = result === 'kannada' ? 'native' : 'latin';

  const finish = () => {
    log('keyboard_check', { result, typed: text, mode });
    onDone(mode);
  };

  return (
    <Screen
      header={<LearnHeader title={t('learning')} step={step} avatar={false} />}
      footer={
        <BigButton hint={!!result} onClick={finish} disabled={!result}>
          {t('continue')}
        </BigButton>
      }
    >
      <div className="mt-3">
        <Bubble sub={sub(en.kbTitle)}>
          <span className="text-[19px] font-semibold">{t('kbTitle')}</span>
        </Bubble>
      </div>

      <p className="mt-5 text-[17px] font-medium text-ink">
        {t('kbAsk')}
        <Sub>{sub(en.kbAsk)}</Sub>
      </p>
      <p className="mt-1 text-[40px] font-semibold leading-tight text-ink">{WORD}</p>

      <label className="mt-3 block">
        <span className="sr-only">{t('kbAsk')}</span>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={cant ? 'amma' : t('kbPlaceholder')}
          className="block w-full rounded-xl border-2 border-[#C9D6D3] bg-white px-4 py-3 text-[24px] text-ink outline-none placeholder:text-[17px] placeholder:text-[#9AA5A3] focus:border-brand"
        />
      </label>

      {result === 'kannada' && (
        <p className="mt-3 flex items-center gap-2 rounded-xl bg-brand-light px-4 py-3 text-[17px] font-semibold text-brand-dark motion-safe:animate-rise" role="status">
          <Check size={20} /> <span>{t('kbOk')}<Sub>{sub(en.kbOk)}</Sub></span>
        </p>
      )}

      {result === 'latin' && (
        <div className="mt-3 rounded-xl bg-brand-light px-4 py-3 motion-safe:animate-rise" role="status">
          <p className="text-[16px] font-medium text-brand-dark">
            {t('kbLatin')}
            <Sub>{sub(en.kbLatin)}</Sub>
          </p>
          <p className="mt-2 text-[15px] text-ink-soft">
            <span className="font-mono">{text}</span> → <span className="text-[26px] font-semibold text-ink">{toKannada(text.trim())}</span>
          </p>
        </div>
      )}

      {result === 'cant' && (
        <p className="mt-3 rounded-xl bg-[#FFF4E2] px-4 py-3 text-[16px] font-medium text-[#8A5A12] motion-safe:animate-rise" role="status">
          {t('kbHelp')}
          <Sub>{sub(en.kbHelp)}</Sub>
        </p>
      )}

      {!result && (
        <div className="mt-4">
          <TextButton onClick={() => setCant(true)}>{t('kbCant')}</TextButton>
        </div>
      )}
    </Screen>
  );
}
