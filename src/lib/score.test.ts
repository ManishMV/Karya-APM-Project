import { describe, expect, it } from 'vitest';
import { band, classifyMistakes, mostCommonMistake, cer, firstWrongTile, graphemes, normalize, score, wordDiff } from './score';

const GOLD = 'ನಾಳೆ ಬೆಳಿಗ್ಗೆ ಮಳೆ ಬರಬಹುದು';

describe('normalize', () => {
  it('collapses spaces, trims, strips punctuation', () => {
    expect(normalize('  ನಾಳೆ   ಬೆಳಿಗ್ಗೆ, ಮಳೆ ಬರಬಹುದು। ')).toBe(GOLD);
  });
  it('applies NFC', () => {
    // ೊ (U+0CCA) decomposes to ೆ + ೂ (U+0CC6 U+0CC2) in NFD
    const decomposed = 'ಕೊ';
    expect(normalize(decomposed)).toBe('ಕೊ');
  });
});

describe('graphemes', () => {
  it('keeps a consonant and its vowel sign together', () => {
    expect(graphemes('ನಾಳೆ')).toEqual(['ನಾ', 'ಳೆ']);
  });
});

describe('cer', () => {
  it('exact match is 0', () => {
    expect(cer(GOLD, GOLD)).toBe(0);
    expect(band(cer(GOLD, GOLD))).toBe('great');
  });

  it('one wrong letter is "almost", never "great"', () => {
    const oneWrong = 'ನಾಲೆ ಬೆಳಿಗ್ಗೆ ಮಳೆ ಬರಬಹುದು'; // ಳೆ → ಲೆ
    const c = cer(oneWrong, GOLD);
    expect(c).toBeGreaterThan(0);
    expect(band(c)).toBe('almost');
  });

  it('a dropped syllable at the end is "almost", never "great"', () => {
    const g = 'ತರಕಾರಿ ಬೆಲೆ ಜಾಸ್ತಿ ಆಗಿದೆ';
    expect(band(cer('ತರಕಾರಿ ಬೆಲೆ ಜಾಸ್ತಿ ಆಗಿ', g))).toBe('almost');
  });

  it('a missing word lands in "almost"', () => {
    const missing = 'ನಾಳೆ ಮಳೆ ಬರಬಹುದು'; // dropped ಬೆಳಿಗ್ಗೆ
    const c = cer(missing, GOLD);
    expect(c).toBeLessThanOrEqual(0.35);
    expect(band(c)).toBe('almost');
  });

  it('extra spaces do not count as errors', () => {
    expect(cer('   ನಾಳೆ    ಬೆಳಿಗ್ಗೆ  ಮಳೆ   ಬರಬಹುದು  ', GOLD)).toBe(0);
  });

  it('empty input is a full miss', () => {
    expect(cer('', GOLD)).toBe(1);
    expect(cer('   ', GOLD)).toBe(1);
    expect(band(cer('', GOLD))).toBe('retry');
  });

  it('English is case-insensitive', () => {
    expect(cer('it might rain tomorrow morning', 'It might rain tomorrow morning.')).toBe(0);
  });
});

describe('band thresholds', () => {
  it('great only at 0, almost up to 35%', () => {
    expect(band(0)).toBe('great');
    expect(band(0.01)).toBe('almost');
    expect(band(0.35)).toBe('almost');
    expect(band(0.3501)).toBe('retry');
  });
});

describe('wordDiff', () => {
  it('marks only the wrong word', () => {
    const d = wordDiff('ನಾಲೆ ಬೆಳಿಗ್ಗೆ ಮಳೆ ಬರಬಹುದು', GOLD);
    expect(d.map((t) => t.status)).toEqual(['wrong', 'ok', 'ok', 'ok']);
    expect(d[0].goldIndex).toBe(0);
  });

  it('inserts a missing word in place', () => {
    const d = wordDiff('ನಾಳೆ ಮಳೆ ಬರಬಹುದು', GOLD);
    expect(d.map((t) => [t.text, t.status])).toEqual([
      ['ನಾಳೆ', 'ok'],
      ['ಬೆಳಿಗ್ಗೆ', 'missing'],
      ['ಮಳೆ', 'ok'],
      ['ಬರಬಹುದು', 'ok'],
    ]);
  });

  it('flags extra words', () => {
    const d = wordDiff('ನಾಳೆ ಬೆಳಿಗ್ಗೆ ಜೋರಾಗಿ ಮಳೆ ಬರಬಹುದು', GOLD);
    expect(d.filter((t) => t.status === 'extra').map((t) => t.text)).toEqual(['ಜೋರಾಗಿ']);
  });

  it('empty answer → all missing', () => {
    expect(wordDiff('', GOLD).every((t) => t.status === 'missing')).toBe(true);
  });
});

describe('score', () => {
  it('bundles cer, band and words', () => {
    const r = score(GOLD, GOLD);
    expect(r.band).toBe('great');
    expect(r.words).toHaveLength(4);
  });
});

describe('firstWrongTile', () => {
  const gold = ['ನಾಳೆ', 'ಬೆಳಿಗ್ಗೆ', 'ಮಳೆ'];
  it('returns -1 when correct', () => expect(firstWrongTile(gold, gold)).toBe(-1));
  it('finds the first wrong position', () => expect(firstWrongTile(['ನಾಳೆ', 'ಮಳೆ', 'ಬೆಳಿಗ್ಗೆ'], gold)).toBe(1));
  it('flags an incomplete answer at the first empty slot', () => expect(firstWrongTile(['ನಾಳೆ'], gold)).toBe(1));
});

describe('classifyMistakes', () => {
  it('labels a dropped vowel sign in Kannada', () => {
    expect(classifyMistakes('ತರಕಾರಿ ಬೆಲೆ ಜಾಸ್ತಿ ಆಗಿದ', 'ತರಕಾರಿ ಬೆಲೆ ಜಾಸ್ತಿ ಆಗಿದೆ')).toEqual(['vowel_sign']);
  });
  it('labels a missing word', () => {
    expect(classifyMistakes('Vegetable prices gone up', 'Vegetable prices have gone up')).toEqual(['missing_word']);
  });
  it('labels an extra word', () => {
    expect(classifyMistakes('the bus comes at at ten', 'the bus comes at ten')).toEqual(['extra_word']);
  });
  it('labels Kannada typed in English letters as wrong script', () => {
    expect(classifyMistakes('naale beligge male barabahudu', 'ನಾಳೆ ಬೆಳಿಗ್ಗೆ ಮಳೆ ಬರಬಹುದು')).toEqual([
      'wrong_script',
      'wrong_script',
      'wrong_script',
      'wrong_script',
    ]);
  });
  it('labels a missing double letter as spelling', () => {
    expect(classifyMistakes('ನಾಳೆ ಬೆಳಿಗೆ ಮಳೆ ಬರಬಹುದು', 'ನಾಳೆ ಬೆಳಿಗ್ಗೆ ಮಳೆ ಬರಬಹುದು')).toEqual(['spelling']);
  });
  it('labels other wrong words as spelling', () => {
    expect(classifyMistakes('the bas comes', 'the bus comes')).toEqual(['spelling']);
  });
  it('returns nothing for a correct answer', () => {
    expect(classifyMistakes('ದಯವಿಟ್ಟು ಬಾಗಿಲು ಮುಚ್ಚಿ', 'ದಯವಿಟ್ಟು ಬಾಗಿಲು ಮುಚ್ಚಿ')).toEqual([]);
  });
});

describe('mostCommonMistake', () => {
  it('picks the most frequent kind', () => {
    expect(
      mostCommonMistake([
        { answer: 'a c', gold: 'a b c' },
        { answer: 'x z', gold: 'x y z' },
        { answer: 'the bas', gold: 'the bus' },
      ]),
    ).toBe('missing_word');
  });
  it('returns null when everything is right', () => {
    expect(mostCommonMistake([{ answer: 'a b', gold: 'a b' }])).toBeNull();
  });
});
