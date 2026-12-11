import {
  LATIN, DIGITS, PUNCT, EXTENDED, CYRILLIC, GREEK, PROSIGNS, AMBIGUOUS_PROSIGNS, ERROR_CODE
} from '../data/morseData.js';

const cache = {};
const PROSIGN_BY_NAME = new Map(PROSIGNS.map((p) => [p.name, p.code]));
const PROSIGN_BY_CODE = new Map();
PROSIGNS.forEach((p) => { if (!PROSIGN_BY_CODE.has(p.code)) PROSIGN_BY_CODE.set(p.code, p.name); });

export const ALPHABETS = [
  { value: 'intl', label: 'International (Latin)' },
  { value: 'cyrillic', label: 'Cyrillic' },
  { value: 'greek', label: 'Greek' }
];

export const SEPARATORS = {
  slash: { label: 'Slash ( / )', word: ' / ' },
  pipe: { label: 'Pipe ( | )', word: ' | ' },
  wide: { label: 'Wide space', word: '   ' }
};

export function getTables(alphabet = 'intl') {
  if (cache[alphabet]) return cache[alphabet];
  const enc = new Map();
  const dec = new Map();
  const add = (obj) => {
    Object.entries(obj).forEach(([ch, code]) => {
      enc.set(ch, code);
      if (!dec.has(code)) dec.set(code, ch);
    });
  };
  if (alphabet === 'cyrillic') add(CYRILLIC);
  else if (alphabet === 'greek') add(GREEK);
  add(LATIN); add(DIGITS); add(PUNCT); add(EXTENDED);
  cache[alphabet] = { enc, dec };
  return cache[alphabet];
}

const SMART = { '‘': "'", '’': "'", '“': '"', '”': '"', '–': '-', '—': '-', '…': '...', '\u00a0': ' ' };

export function encode(text, opts = {}) {
  const { alphabet = 'intl', invalid = 'skip' } = opts;
  const { enc } = getTables(alphabet);
  const chars = Array.from(String(text || '').replace(/[‘’“”–—…\u00a0]/g, (c) => SMART[c]));
  const words = [];
  const bad = [];
  let cur = [];
  const flush = () => { if (cur.length) { words.push(cur); cur = []; } };
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === '<') {
      const m = /^<([A-Za-z]{2,3})>/.exec(chars.slice(i, i + 5).join(''));
      if (m && PROSIGN_BY_NAME.has(m[1].toUpperCase())) {
        const name = m[1].toUpperCase();
        cur.push({ ch: '<' + name + '>', code: PROSIGN_BY_NAME.get(name), prosign: true });
        i += m[0].length - 1;
        continue;
      }
    }
    if (/\s/.test(ch)) { flush(); continue; }
    const up = ch.toUpperCase();
    const code = enc.get(up);
    if (code) cur.push({ ch: up, code });
    else {
      bad.push(ch);
      if (invalid === 'signal') cur.push({ ch, code: ERROR_CODE, invalid: true });
    }
  }
  flush();
  const letters = words.flat();
  const code = words.map((w) => w.map((l) => l.code).join(' ')).join(' / ');
  return { words, letters, code, invalid: Array.from(new Set(bad)), count: letters.length };
}

export function formatCode(code, s = {}) {
  const dot = s.dotChar || '.';
  const dash = s.dashChar || '-';
  const sep = SEPARATORS[s.separator] || SEPARATORS.slash;
  return String(code || '')
    .split(' / ')
    .map((w) => w.replace(/[.-]/g, (c) => (c === '.' ? dot : dash)))
    .join(sep.word);
}

export function normalizeMorse(input) {
  return String(input || '').replace(/[.•·∙●*]/g, '.').replace(/[-—–−_▬‒]/g, '-');
}

export function morseWords(input) {
  const n = normalizeMorse(input)
    .replace(/\r?\n/g, ' / ')
    .replace(/\s*[\/|]\s*/g, ' / ')
    .replace(/ {3,}/g, ' / ');
  return n
    .split(' / ')
    .map((w) => w.trim().split(/\s+/).filter(Boolean))
    .filter((w) => w.length);
}

export function decode(input, opts = {}) {
  const { alphabet = 'intl', prosigns = false } = opts;
  const { dec } = getTables(alphabet);
  const bad = [];
  const outWords = [];
  morseWords(input).forEach((w) => {
    const out = [];
    w.forEach((code) => {
      let ch = '#';
      if (!/^[.-]+$/.test(code)) bad.push(code);
      else {
        const ps = PROSIGN_BY_CODE.get(code);
        const ambiguous = AMBIGUOUS_PROSIGNS.includes(code);
        if (ps && (!dec.has(code) || (prosigns && ambiguous))) ch = '<' + ps + '>';
        else if (dec.has(code)) ch = dec.get(code);
        else bad.push(code);
      }
      out.push({ code, ch });
    });
    outWords.push(out);
  });
  const letters = outWords.flat();
  return {
    text: outWords.map((w) => w.map((l) => l.ch).join('')).join(' '),
    code: outWords.map((w) => w.map((l) => l.code).join(' ')).join(' / '),
    letters,
    invalid: Array.from(new Set(bad)),
    count: letters.length
  };
}

export function timing(wpm = 15, farnsworth = 0) {
  const c = Math.min(60, Math.max(5, wpm));
  const dot = 1200 / c;
  let letter = dot * 3;
  let word = dot * 7;
  if (farnsworth > 0 && farnsworth < c) {
    const s = Math.max(2, farnsworth);
    const ta = ((60 * c - 37.2 * s) / (19 * c * s)) * 1000;
    letter = ta * 3;
    word = ta * 7;
  }
  return { dot, dash: dot * 3, gap: dot, letter, word };
}

export function buildEvents(code, tm) {
  const events = [];
  let at = 0;
  let li = 0;
  const words = String(code || '').split(' / ').map((w) => w.trim()).filter(Boolean);
  words.forEach((w, wi) => {
    const letters = w.split(' ').filter(Boolean);
    letters.forEach((letter, ci) => {
      for (let k = 0; k < letter.length; k++) {
        const sym = letter[k];
        const ms = sym === '.' ? tm.dot : tm.dash;
        events.push({ on: true, ms, at, letter: li, sym });
        at += ms;
        if (k < letter.length - 1) { events.push({ on: false, ms: tm.gap, at, letter: li, sym: null }); at += tm.gap; }
      }
      li += 1;
      if (ci < letters.length - 1) { events.push({ on: false, ms: tm.letter, at, letter: -1, sym: null }); at += tm.letter; }
    });
    if (wi < words.length - 1) { events.push({ on: false, ms: tm.word, at, letter: -1, sym: null }); at += tm.word; }
  });
  return { events, total: at, letters: li };
}

export function codeStats(code) {
  const s = String(code || '');
  let dots = 0, dashes = 0;
  for (let i = 0; i < s.length; i++) { if (s[i] === '.') dots++; else if (s[i] === '-') dashes++; }
  return { dots, dashes };
}

export function paris(wpm) { return 1200 / wpm; }
