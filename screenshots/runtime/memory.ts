import { useSyncExternalStore } from "react";

const values = new Map<string, string>();
const listeners = new Set<() => void>();
function set(key: string, value?: string) {
  if (value === undefined) values.delete(key);
  else values.set(key, value);
  listeners.forEach(listener => listener());
}
export function resetPreferences() { values.clear(); }
export function createMMKV() {
  return { getString: (key: string) => values.get(key), set, remove: (key: string) => set(key) };
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function useMMKVString(key: string) {
  const value = useSyncExternalStore(subscribe, () => values.get(key));
  return [value, (next: string) => set(key, next)] as const;
}
