import { useState } from 'react';
import { useApp } from '../AppContext';
import { TypingTask } from '../components/TypingTask';
import { KeyboardCheck } from '../components/KeyboardCheck';
import { saveTypeMode } from '../lib/translit';

export default function Step6Typing() {
  const { t, clips, next, lang } = useApp();
  const [idx, setIdx] = useState(0);
  // Kannada: check the keyboard once before the first typing clip.
  const [kbDone, setKbDone] = useState(lang !== 'kn');
  const clip = clips.typing[idx];

  if (!kbDone) {
    return (
      <KeyboardCheck
        step={6}
        onDone={(m) => {
          saveTypeMode(m);
          setKbDone(true);
        }}
      />
    );
  }

  return (
    <TypingTask
      key={clip.id}
      clip={clip}
      mode="practice"
      intro={idx === 0 ? 'type_1' : null}
      step={6}
      chip={
        <span className="rounded-full border-2 border-pill bg-pill-bg px-3 py-0.5 text-[14px] font-semibold text-pill">
          {t('clip')} {idx + 1}/{clips.typing.length}
        </span>
      }
      onDone={() => (idx + 1 < clips.typing.length ? setIdx(idx + 1) : next())}
    />
  );
}
