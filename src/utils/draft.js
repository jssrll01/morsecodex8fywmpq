import { write, emit } from './storage.js';

export function sendToTranslator(go, text, dir = 'text') {
  write('draft', { dir, text });
  emit('draft');
  go('/translator');
}
