import { useCallback, useMemo } from 'react';
import useLocalStorage from './useLocalStorage.js';
import { useToast } from '../context/ToastContext.jsx';
import { DEFAULT_STATS, applyDaily, applyRound, evaluate } from '../utils/stats.js';

export default function useStats() {
  const [raw, setRaw] = useLocalStorage('stats', DEFAULT_STATS);
  const toast = useToast();
  const stats = useMemo(() => ({ ...DEFAULT_STATS, ...raw }), [raw]);

  const commit = useCallback((fn) => {
    let fresh = [];
    setRaw((cur) => {
      const r = evaluate(fn({ ...DEFAULT_STATS, ...cur }));
      fresh = r.fresh;
      return r.stats;
    });
    fresh.forEach((b) => toast.success('Badge unlocked', b.label));
  }, [setRaw, toast]);

  const round = useCallback((r) => commit((s) => applyRound(s, r)), [commit]);
  const daily = useCallback((score) => commit((s) => applyDaily(s, score)), [commit]);
  const bump = useCallback((k, n = 1) => commit((s) => ({ ...s, [k]: (s[k] || 0) + n })), [commit]);

  return { stats, round, daily, bump };
}
