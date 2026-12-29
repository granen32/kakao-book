'use client';
import { useCallback, useSyncExternalStore } from 'react';
const EVENT = 'books-storage';
function subscribe(callback: () => void) {
  window.addEventListener('storage', callback); window.addEventListener(EVENT, callback);
  return () => { window.removeEventListener('storage', callback); window.removeEventListener(EVENT, callback); };
}
// Snapshot은 원시 문자열로 유지해야 useSyncExternalStore의 무한 렌더를 막을 수 있습니다.
export function usePersistentState<T>(key: string, fallback: T, validate: (value: unknown) => value is T) {
  const snapshot = useSyncExternalStore(subscribe, () => {
    try { return localStorage.getItem(key); } catch { return null; }
  }, () => null);
  let value = fallback;
  try { const parsed: unknown = snapshot ? JSON.parse(snapshot) : null; if (validate(parsed)) value = parsed; } catch { /* 손상된 저장 데이터는 기본값 사용 */ }
  const update = useCallback((next: T) => {
    try { localStorage.setItem(key, JSON.stringify(next)); window.dispatchEvent(new Event(EVENT)); return true; }
    catch { return false; }
  }, [key]);
  return [value, update] as const;
}
