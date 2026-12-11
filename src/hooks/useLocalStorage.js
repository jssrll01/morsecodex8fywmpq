import { useCallback, useEffect, useRef, useState } from 'react';
import { read, write, emit, STORAGE_EVENT } from '../utils/storage.js';

export default function useLocalStorage(key, initial) {
  const initialRef = useRef(initial);
  const [value, setValue] = useState(() => read(key, initial));

  useEffect(() => {
    const handler = (e) => {
      const k = e.detail && e.detail.key;
      if (!k || k === key || k === '*') setValue(read(key, initialRef.current));
    };
    window.addEventListener(STORAGE_EVENT, handler);
    return () => window.removeEventListener(STORAGE_EVENT, handler);
  }, [key]);

  const set = useCallback((next) => {
    const cur = read(key, initialRef.current);
    const v = typeof next === 'function' ? next(cur) : next;
    const ok = write(key, v);
    emit(key);
    return ok;
  }, [key]);

  return [value, set];
}
