import { useEffect, useState } from 'react';

export default function useReady(ms = 240) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const wait = document.documentElement.dataset.motion === 'off' ? 60 : ms;
    const t = setTimeout(() => setReady(true), wait);
    return () => clearTimeout(t);
  }, [ms]);
  return ready;
}
