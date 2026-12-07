import { describe, expect, it } from 'vitest';
import { buildLexicon, commitAll, commitFinished, pendingWord, suggest, toKannada } from './translit';

const lex = buildLexicon('ಬಸ್ ಹತ್ತು ಗಂಟೆಗೆ ಬರುತ್ತದೆ ತರಕಾರಿ ಬೆಲೆ ಜಾಸ್ತಿ ಆಗಿದೆ ನಾಳೆ ಬೆಳಿಗ್ಗೆ ಮಳೆ ಬರಬಹುದು ಅಮ್ಮ'.split(' '));

describe('toKannada', () => {
  it('spells letter by letter', () => {
    expect(toKannada('amma')).toBe('ಅಮ್ಮ');
    expect(toKannada('bas')).toBe('ಬಸ್');
    expect(toKannada('beLigge')).toBe('ಬೆಳಿಗ್ಗೆ');
    expect(toKannada('naaLe')).toBe('ನಾಳೆ');
  });
});

describe('suggest', () => {
  it('finds the known word from a loose spelling', () => {
    expect(suggest('beligge', lex)[0]).toBe('ಬೆಳಿಗ್ಗೆ');
    expect(suggest('hattu', lex)[0]).toBe('ಹತ್ತು');
    expect(suggest('gantege', lex)[0]).toBe('ಗಂಟೆಗೆ');
    expect(suggest('baruthade', lex)[0]).toBe('ಬರುತ್ತದೆ');
    expect(suggest('tarakari', lex)[0]).toBe('ತರಕಾರಿ');
    expect(suggest('jasti', lex)[0]).toBe('ಜಾಸ್ತಿ');
    expect(suggest('agide', lex)[0]).toBe('ಆಗಿದೆ');
  });
  it('offers the word while it is still being typed', () => {
    expect(suggest('taraka', lex)).toContain('ತರಕಾರಿ');
  });
});

describe('commit', () => {
  it('converts finished words and leaves the one being typed', () => {
    const t = commitFinished('bas hattu gan', lex);
    expect(t).toBe('ಬಸ್ ಹತ್ತು gan');
    expect(pendingWord(t)).toBe('gan');
    expect(commitAll('bas hattu gantege baruttade', lex)).toBe('ಬಸ್ ಹತ್ತು ಗಂಟೆಗೆ ಬರುತ್ತದೆ');
  });
});
