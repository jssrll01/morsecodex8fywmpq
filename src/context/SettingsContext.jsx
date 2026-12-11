import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage.js';
import { DEFAULT_SETTINGS } from '../utils/settings.js';
import { setHapticsEnabled } from '../utils/haptics.js';

const Ctx = createContext(null);
const DARK = '(prefers-color-scheme: dark)';
const REDUCE = '(prefers-reduced-motion: reduce)';

export function SettingsProvider({ children }) {
  const [stored, setStored] = useLocalStorage('settings', DEFAULT_SETTINGS);
  const settings = useMemo(() => ({ ...DEFAULT_SETTINGS, ...stored }), [stored]);
  const [sysDark, setSysDark] = useState(() => window.matchMedia(DARK).matches);
  const [sysReduce, setSysReduce] = useState(() => window.matchMedia(REDUCE).matches);

  useEffect(() => {
    const a = window.matchMedia(DARK);
    const b = window.matchMedia(REDUCE);
    const fa = (e) => setSysDark(e.matches);
    const fb = (e) => setSysReduce(e.matches);
    a.addEventListener('change', fa);
    b.addEventListener('change', fb);
    return () => { a.removeEventListener('change', fa); b.removeEventListener('change', fb); };
  }, []);

  const theme = settings.theme === 'auto' ? (sysDark ? 'dark' : 'light') : settings.theme;
  const motion = settings.reducedMotion || sysReduce ? 'off' : settings.animations;

  useLayoutEffect(() => {
    const d = document.documentElement;
    d.dataset.theme = theme;
    d.dataset.accent = settings.accent;
    d.dataset.density = settings.density;
    d.dataset.radius = settings.radius;
    d.dataset.motion = motion;
    d.style.fontSize = (16 * settings.fontScale) / 100 + 'px';
    const meta = document.getElementById('meta-theme');
    if (meta) meta.setAttribute('content', getComputedStyle(document.body).backgroundColor);
  }, [theme, motion, settings.accent, settings.density, settings.radius, settings.fontScale]);

  useEffect(() => { setHapticsEnabled(settings.hapticsOn); }, [settings.hapticsOn]);

  const update = useCallback((patch) => setStored((s) => ({ ...DEFAULT_SETTINGS, ...s, ...patch })), [setStored]);
  const reset = useCallback(() => setStored(DEFAULT_SETTINGS), [setStored]);

  const value = useMemo(
    () => ({ settings, update, reset, theme, motion, motionOff: motion === 'off' }),
    [settings, update, reset, theme, motion]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSettings() {
  return useContext(Ctx);
}
