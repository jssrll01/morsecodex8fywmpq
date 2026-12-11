let deferred = null;
const listeners = new Set();
const fire = () => listeners.forEach((f) => f());

window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; fire(); });
window.addEventListener('appinstalled', () => { deferred = null; fire(); });

export function registerSW() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

export const canInstall = () => !!deferred;
export const subscribeInstall = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
export const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

export async function promptInstall() {
  if (!deferred) return 'unavailable';
  deferred.prompt();
  const res = await deferred.userChoice;
  deferred = null;
  fire();
  return res.outcome;
}
