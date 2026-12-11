import { dayDiff, todayKey } from './format.js';
import { MOTD, PHRASES } from '../data/morseData.js';

export const DEFAULT_STATS = {
  rounds: 0, correct: 0, total: 0, bestWpm: 0, streak: 0, bestStreak: 0, last: '', days: {},
  daily: { date: '', score: 0 }, dailyDone: 0, tapChars: 0, translations: 0, unlocked: {}
};

export const BADGES = [
  { id: 'first', icon: 'Sparkles', label: 'First Signal', desc: 'Finish your first practice round', test: (s) => s.rounds >= 1 },
  { id: 'ten', icon: 'Target', label: 'Ten Rounds', desc: 'Finish 10 practice rounds', test: (s) => s.rounds >= 10 },
  { id: 'c100', icon: 'CheckCheck', label: 'Century', desc: 'Answer 100 items correctly', test: (s) => s.correct >= 100 },
  { id: 'sharp', icon: 'Crosshair', label: 'Sharp Ear', desc: '90% accuracy over 30+ answers', test: (s) => s.total >= 30 && s.correct / s.total >= 0.9 },
  { id: 's3', icon: 'Flame', label: 'Three Day Streak', desc: 'Practice 3 days in a row', test: (s) => s.bestStreak >= 3 },
  { id: 's7', icon: 'Flame', label: 'Seven Day Streak', desc: 'Practice 7 days in a row', test: (s) => s.bestStreak >= 7 },
  { id: 'w20', icon: 'Gauge', label: 'Twenty WPM', desc: 'Copy correctly at 20 WPM', test: (s) => s.bestWpm >= 20 },
  { id: 'daily', icon: 'CalendarCheck', label: 'Daily Operator', desc: 'Complete a daily challenge', test: (s) => s.dailyDone >= 1 },
  { id: 'tap', icon: 'Radio', label: 'Key Master', desc: 'Tap out 50 characters', test: (s) => s.tapChars >= 50 },
  { id: 'tr', icon: 'Languages', label: 'Translator', desc: 'Translate 25 messages', test: (s) => s.translations >= 25 }
];

function touch(s, n = 1) {
  const t = todayKey();
  const days = { ...s.days, [t]: (s.days[t] || 0) + n };
  let streak = s.streak;
  if (s.last !== t) streak = s.last && dayDiff(t, s.last) === 1 ? s.streak + 1 : 1;
  return { ...s, days, streak, bestStreak: Math.max(s.bestStreak, streak), last: t };
}

export const liveStreak = (s) => (s.last && dayDiff(todayKey(), s.last) <= 1 ? s.streak : 0);

export function applyRound(s, r) {
  return touch({
    ...s,
    rounds: s.rounds + 1,
    correct: s.correct + (r.correct || 0),
    total: s.total + (r.total || 0),
    bestWpm: Math.max(s.bestWpm, r.wpm || 0)
  }, r.total || 1);
}

export function applyDaily(s, score) {
  return touch({ ...s, dailyDone: s.dailyDone + 1, daily: { date: todayKey(), score } }, 1);
}

export function evaluate(s) {
  const fresh = BADGES.filter((b) => !s.unlocked[b.id] && b.test(s));
  if (!fresh.length) return { stats: s, fresh };
  const unlocked = { ...s.unlocked };
  fresh.forEach((b) => { unlocked[b.id] = Date.now(); });
  return { stats: { ...s, unlocked }, fresh };
}

function seed() {
  const k = todayKey();
  let h = 2166136261;
  for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function dailyPhrase() {
  const pool = PHRASES.filter((p) => p.text.length <= 18);
  return pool[seed() % pool.length].text;
}

export const messageOfTheDay = () => MOTD[seed() % MOTD.length];
