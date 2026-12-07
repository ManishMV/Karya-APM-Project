import { useEffect, useRef, useState } from 'react';
import { useApp, useOnMount, useSpeaking, useStopOnUnmount } from '../AppContext';
import { log } from '../lib/events';
import { hasKannada, hasLatin, toKannada, type TypeMode } from '../lib/translit';
import { Check } from './Icons';
import { PromptBubble, usePrompt } from './PromptBubble';
import { BigButton, LearnHeader, Screen, TextButton } from './ui';

const WORD = 'ಅಮ್ಮ';

/**
 * Before her first typing clip (Kannada only): can she type Kannada letters?
 * Kannada letters → keep her keyboard. English letters, or "I can't type Kannada" → type in English letters,
 * shown in Kannada. She never fails this; it only picks the easier way in. The guide says each step out loud.
 */
export function KeyboardCheck({ step, onDone }: { step: number; onDone: (mode: TypeMode) => void }) {
  const { t } = useApp();
  const prompt = usePrompt('kb_check');
  const speaking = useSpeaking();
  const [text, setText] = useState('');
  const [cant, setCant] = useState(false);
  useStopOnUnmount();

  const result: 'kannada' | 'latin' | 'cant' | null = hasKannada(text) ? 'kannada' : hasLatin(text) ? 'latin' : cant ? 'cant' : null;
  const mode: TypeMode = result === 'kannada' ? 'native' : 'latin';

  useOnMount(() => void prompt.play('kb_check'));

  // Speak once when the way in is decided: "your keyboard works", or "English letters are fine".
  const spoken = useRef<'native' | 'latin' | null>(null);
  useEffect(() => {
    if (!result || spoken.current === mode) return;
    spoken.current = mode;
    void prompt.play(mode === 'native' ? 'kb_ok' : 'kb_latin');
  }, [result, mode, prompt]);

  const finish = () => {
    log('keyboard_check', { result, typed: text, mode });
    onDone(mode);
  };

  return (
    <Screen
      header={
        <LearnHeader
          title={t('learning')}
          step={step}
          speaking={speaking}
          onAvatar={() => void prompt.play(prompt.key, true)}
          avatarLabel={t('hearAgain')}
        />
      }
      footer={
        <BigButton hint={!!result} onClick={finish} disabled={!result}>
          {t('continue')}
        </BigButton>
      }
    >
      <div className="pt-1" />
      <PromptBubble k={prompt.key} word={prompt.word} onReplay={() => void prompt.play(prompt.key, true)} />

      <p className="mt-5 text-[44px] font-semibold leading-tight text-ink">{WORD}</p>

      <label className="mt-3 block">
        <span className="sr-only">{t('kbPlaceholder')}</span>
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
        <p className="mt-3 flex items-center gap-2 rounded-xl bg-brand-light px-4 py-3 text-[24px] font-semibold text-brand-dark motion-safe:animate-rise" role="status">
          <Check size={22} /> {text.trim()}
        </p>
      )}

      {result === 'latin' && (
        <p className="mt-3 rounded-xl bg-brand-light px-4 py-3 text-[15px] text-ink-soft motion-safe:animate-rise" role="status">
          <span className="font-mono">{text.trim()}</span> → <span className="text-[26px] font-semibold text-ink">{toKannada(text.trim())}</span>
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
