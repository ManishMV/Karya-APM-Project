/**
 * Type Kannada with English letters: "amma" becomes ಅಮ್ಮ.
 * A simple phonetic scheme (the way people already text), plus word suggestions from a known word list,
 * so a loose spelling like "beligge" still finds ಬೆಳಿಗ್ಗೆ.
 */

// Longest first. Capitals are the "hard" letters (T ಟ, D ಡ, N ಣ, L ಳ, Sh ಷ), as in most phonetic keyboards.
const CONS: [string, string][] = [
  ['chh', 'ಛ'], ['kh', 'ಖ'], ['gh', 'ಘ'], ['ch', 'ಚ'], ['jh', 'ಝ'], ['Th', 'ಠ'], ['Dh', 'ಢ'], ['Sh', 'ಷ'],
  ['th', 'ತ'], ['dh', 'ಧ'], ['ph', 'ಫ'], ['bh', 'ಭ'], ['sh', 'ಶ'],
  ['k', 'ಕ'], ['g', 'ಗ'], ['c', 'ಚ'], ['j', 'ಜ'], ['T', 'ಟ'], ['D', 'ಡ'], ['N', 'ಣ'], ['t', 'ತ'], ['d', 'ದ'],
  ['n', 'ನ'], ['p', 'ಪ'], ['f', 'ಫ'], ['b', 'ಬ'], ['m', 'ಮ'], ['y', 'ಯ'], ['r', 'ರ'], ['l', 'ಲ'], ['L', 'ಳ'],
  ['v', 'ವ'], ['w', 'ವ'], ['s', 'ಸ'], ['h', 'ಹ'], ['z', 'ಜ'], ['q', 'ಕ'], ['x', 'ಕ್ಷ'],
];

// [typed, standalone vowel, vowel sign after a consonant]
const VOWELS: [string, string, string][] = [
  ['aa', 'ಆ', 'ಾ'], ['ai', 'ಐ', 'ೈ'], ['au', 'ಔ', 'ೌ'], ['ee', 'ಈ', 'ೀ'], ['ii', 'ಈ', 'ೀ'], ['oo', 'ಊ', 'ೂ'],
  ['uu', 'ಊ', 'ೂ'], ['ae', 'ಏ', 'ೇ'], ['A', 'ಆ', 'ಾ'], ['I', 'ಈ', 'ೀ'], ['U', 'ಊ', 'ೂ'], ['E', 'ಏ', 'ೇ'],
  ['O', 'ಓ', 'ೋ'], ['a', 'ಅ', ''], ['i', 'ಇ', 'ಿ'], ['u', 'ಉ', 'ು'], ['e', 'ಎ', 'ೆ'], ['o', 'ಒ', 'ೊ'],
];

const VIRAMA = '್';

function matchAt<T extends [string, ...string[]]>(table: T[], s: string, i: number): T | null {
  for (const row of table) if (s.startsWith(row[0], i)) return row;
  // Phone keyboards may capitalise by accident: fall back to the lowercase letter.
  const lower = s.slice(i).replace(/^[A-Z]/, (c) => c.toLowerCase());
  if (lower !== s.slice(i)) for (const row of table) if (lower.startsWith(row[0])) return row;
  return null;
}

/** One word of English letters to Kannada, letter by letter. */
export function toKannada(word: string): string {
  let out = '';
  let i = 0;
  while (i < word.length) {
    const c = matchAt(CONS, word, i);
    if (c) {
      out += c[1];
      i += c[0].length;
      const v = matchAt(VOWELS, word, i);
      if (v) {
        out += v[2];
        i += v[0].length;
      } else out += VIRAMA;
      continue;
    }
    const v = matchAt(VOWELS, word, i);
    if (v) {
      out += v[1];
      i += v[0].length;
      continue;
    }
    if (word[i] === 'M') out += 'ಂ';
    else if (word[i] === 'H') out += 'ಃ';
    else out += word[i];
    i++;
  }
  return out;
}

/* ---- Suggestions: compare rough "sound skeletons", so spelling doesn't have to be exact ---- */

const K_CONS: Record<string, string> = {
  ಕ: 'k', ಖ: 'k', ಗ: 'g', ಘ: 'g', ಙ: 'n', ಚ: 'c', ಛ: 'c', ಜ: 'j', ಝ: 'j', ಞ: 'n', ಟ: 't', ಠ: 't', ಡ: 'd', ಢ: 'd',
  ಣ: 'n', ತ: 't', ಥ: 't', ದ: 'd', ಧ: 'd', ನ: 'n', ಪ: 'p', ಫ: 'p', ಬ: 'b', ಭ: 'b', ಮ: 'm', ಯ: 'y', ರ: 'r', ಱ: 'r',
  ಲ: 'l', ಳ: 'l', ವ: 'v', ಶ: 's', ಷ: 's', ಸ: 's', ಹ: 'h',
};
const K_VOWEL: Record<string, string> = {
  ಅ: 'a', ಆ: 'a', ಇ: 'i', ಈ: 'i', ಉ: 'u', ಊ: 'u', ಋ: 'ru', ಎ: 'e', ಏ: 'e', ಐ: 'ai', ಒ: 'o', ಓ: 'o', ಔ: 'au',
  'ಾ': 'a', 'ಿ': 'i', 'ೀ': 'i', 'ು': 'u', 'ೂ': 'u', 'ೃ': 'ru', 'ೆ': 'e', 'ೇ': 'e', 'ೈ': 'ai', 'ೊ': 'o', 'ೋ': 'o', 'ೌ': 'au',
};

function squash(s: string) {
  return s.replace(/m/g, 'n').replace(/(.)\1+/g, '$1');
}

function skeletonOfKannada(w: string): string {
  let out = '';
  const ch = [...w];
  for (let i = 0; i < ch.length; i++) {
    const c = ch[i];
    if (K_CONS[c]) {
      out += K_CONS[c];
      const nx = ch[i + 1];
      if (nx === VIRAMA) i++;
      else if (!(nx && K_VOWEL[nx] && /[ಾ-ೌೃ]/.test(nx))) out += 'a';
    } else if (K_VOWEL[c]) out += K_VOWEL[c];
    else if (c === 'ಂ') out += 'n';
    else if (c === 'ಃ') out += 'h';
  }
  return squash(out);
}

function skeletonOfLatin(w: string): string {
  const s = w
    .toLowerCase()
    .replace(/aa/g, 'a').replace(/ee|ii/g, 'i').replace(/oo|uu/g, 'u')
    .replace(/w/g, 'v').replace(/f/g, 'p').replace(/z/g, 'j').replace(/q/g, 'k').replace(/x/g, 'ks')
    .replace(/([kgcjtdpbs])h/g, '$1');
  return squash(s);
}

function distance(a: string, b: string): number {
  const d = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return d[b.length];
}

export type Lexicon = { word: string; sk: string }[];

export function buildLexicon(words: Iterable<string>): Lexicon {
  const seen = new Set<string>();
  const out: Lexicon = [];
  for (const w of words) {
    const word = w.trim();
    if (!word || seen.has(word) || !/[ಀ-೿]/.test(word)) continue;
    seen.add(word);
    out.push({ word, sk: skeletonOfKannada(word) });
  }
  return out;
}

/** Up to 4 Kannada options for a word typed in English letters. The first is what Space picks. */
export function suggest(latin: string, lex: Lexicon): string[] {
  if (!latin) return [];
  const q = skeletonOfLatin(latin);
  const direct = toKannada(latin);
  const ranked = lex
    .map(({ word, sk }) => {
      if (sk === q) return { word, score: 0 };
      if (q.length >= 2 && sk.startsWith(q)) return { word, score: 0.5 + (sk.length - q.length) * 0.05 };
      const d = distance(q, sk) / Math.max(q.length, sk.length);
      return { word, score: d <= 0.34 ? 1 + d : Infinity };
    })
    .filter((r) => r.score < Infinity)
    .sort((a, b) => a.score - b.score);
  const exact = ranked.filter((r) => r.score === 0).map((r) => r.word);
  const rest = ranked.filter((r) => r.score > 0).map((r) => r.word);
  return [...new Set([...exact, direct, ...rest])].slice(0, 4);
}

/** Turn every finished English-letter word (one followed by a space) into Kannada. */
export function commitFinished(text: string, lex: Lexicon): string {
  return text.replace(/[A-Za-z]+(?=\s)/g, (w) => suggest(w, lex)[0] ?? toKannada(w));
}

/** The English-letter word she is in the middle of typing, if any. */
export function pendingWord(text: string): string {
  return /[A-Za-z]+$/.exec(text)?.[0] ?? '';
}

/** Convert everything, including the last unfinished word (used before Check / Submit). */
export function commitAll(text: string, lex: Lexicon): string {
  return commitFinished(text + ' ', lex).slice(0, -1);
}

export const hasLatin = (s: string) => /[A-Za-z]/.test(s);
export const hasKannada = (s: string) => /[ಀ-೿]/.test(s);

/* ---- Which way she types. Decided by the keyboard check, changeable on every typing screen. ---- */

export type TypeMode = 'native' | 'latin';
const MODE_KEY = 'learnhub.typeMode.v1';

export function loadTypeMode(): TypeMode {
  try {
    return localStorage.getItem(MODE_KEY) === 'latin' ? 'latin' : 'native';
  } catch {
    return 'native';
  }
}

export function saveTypeMode(m: TypeMode) {
  try {
    localStorage.setItem(MODE_KEY, m);
  } catch {
    /* private mode: falls back to the Kannada keyboard */
  }
}
