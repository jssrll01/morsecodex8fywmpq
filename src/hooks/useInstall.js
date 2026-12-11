import { useEffect, useReducer } from 'react';
import { canInstall, isIOS, isStandalone, promptInstall, subscribeInstall } from '../utils/pwa.js';

export default function useInstall() {
  const [, tick] = useReducer((x) => x + 1, 0);
  useEffect(() => subscribeInstall(tick), []);
  return { canInstall: canInstall(), installed: isStandalone(), ios: isIOS(), install: promptInstall };
}
