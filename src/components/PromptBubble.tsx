import { useCallback, useState } from 'react';
import { useApp, useSay, useSub } from '../AppContext';
import { PROMPTS, subtitleFor, type PromptKey } from '../content/prompts';
import { Bubble, KaraokeLine } from './ui';

/** The guide's current instruction, with karaoke highlighting while it's spoken. */
export function usePrompt(initial: PromptKey) {
  const say = useSay();
  const [key, setKey] = useState<PromptKey>(initial);
  const [word, setWord] = useState(-1);
  const play = useCallback(
    (k: PromptKey = initial, replay = false) => {
      setKey(k);
      setWord(-1);
      return say(k, { onWord: setWord, replay });
    },
    [say, initial],
  );
  return { key, word, play };
}

export function PromptBubble({ k, word, onReplay }: { k: PromptKey; word: number; onReplay: () => void }) {
  const { lang, t } = useApp();
  const sub = useSub();
  return (
    <div className="mt-3" aria-live="polite">
      <Bubble sub={sub(subtitleFor(k))} onReplay={onReplay} replayLabel={t('hearAgain')}>
        <KaraokeLine text={PROMPTS[k][lang]} active={word} />
      </Bubble>
    </div>
  );
}
