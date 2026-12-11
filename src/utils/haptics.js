let enabled = true;
export const setHapticsEnabled = (v) => { enabled = !!v; };
export function tap(ms = 10) {
  if (enabled && navigator.vibrate) navigator.vibrate(ms);
}
