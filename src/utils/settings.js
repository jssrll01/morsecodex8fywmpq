export const DEFAULT_SETTINGS = {
  theme: 'auto',
  accent: 'amber',
  fontScale: 100,
  density: 'comfortable',
  radius: 'soft',
  dotChar: '.',
  dashChar: '-',
  separator: 'slash',
  alphabet: 'intl',
  wpm: 15,
  farnsworthOn: false,
  farnsworth: 10,
  frequency: 600,
  volume: 0.7,
  waveform: 'sine',
  soundOn: true,
  hapticsOn: true,
  flashOn: false,
  loop: false,
  animations: 'full',
  reducedMotion: false,
  startPage: '/translator',
  navLabels: true,
  invalidMode: 'skip',
  prosignsPreferred: false,
  autoSaveHistory: true,
  liveTranslate: true,
  keyerWpm: 15,
  dailyGoal: 10,
  onboarded: false
};

export const ACCENTS = [
  { id: 'amber', label: 'Amber', h: 38 },
  { id: 'copper', label: 'Copper', h: 18 },
  { id: 'rose', label: 'Rose', h: 350 },
  { id: 'jade', label: 'Jade', h: 158 },
  { id: 'sky', label: 'Sky', h: 198 },
  { id: 'lime', label: 'Lime', h: 88 }
];

export const SYMBOL_STYLES = [
  { id: 'classic', label: 'Classic  . -', dot: '.', dash: '-' },
  { id: 'bullet', label: 'Bullet  \u2022 \u2014', dot: '\u2022', dash: '\u2014' },
  { id: 'mid', label: 'Mid dot  \u00b7 \u2013', dot: '\u00b7', dash: '\u2013' },
  { id: 'block', label: 'Block  \u25cf \u25ac', dot: '\u25cf', dash: '\u25ac' }
];

export const WAVEFORMS = [
  { value: 'sine', label: 'Sine (soft)' },
  { value: 'triangle', label: 'Triangle' },
  { value: 'square', label: 'Square (sharp)' },
  { value: 'sawtooth', label: 'Sawtooth (buzzy)' }
];
