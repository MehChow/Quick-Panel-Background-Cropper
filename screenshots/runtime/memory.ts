import { useSyncExternalStore } from "react";

type Value = boolean | number | string;
const instances = new Map<string, Map<string, Value>>();
const existing = new Set<string>();
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function getStore(id: string) {
  let store = instances.get(id);
  if (!store) {
    store = new Map<string, Value>();
    instances.set(id, store);
  }
  return store;
}

export function resetPreferences() {
  instances.forEach((store) => store.clear());
  existing.clear();
  notify();
}

export function existsMMKV(id: string) {
  const store = instances.get(id);
  return existing.has(id) || (store !== undefined && store.size > 0);
}

export function deleteMMKV(id: string) {
  instances.get(id)?.clear();
  existing.delete(id);
  notify();
  return true;
}

export function createMMKV(config?: { id?: string }) {
  const id = config?.id ?? "quick-panel-v2";
  existing.add(id);
  const store = getStore(id);
  return {
    id,
    get length() {
      return store.size;
    },
    getString: (key: string) => {
      const value = store.get(key);
      return typeof value === "string" ? value : undefined;
    },
    getBoolean: (key: string) => {
      const value = store.get(key);
      return typeof value === "boolean" ? value : undefined;
    },
    set: (key: string, value: Value) => {
      existing.add(id);
      store.set(key, value);
      notify();
    },
    remove: (key: string) => {
      const removed = store.delete(key);
      notify();
      return removed;
    },
    contains: (key: string) => store.has(key),
    getAllKeys: () => Array.from(store.keys()),
    clearAll: () => {
      store.clear();
      notify();
    },
    trim: () => {},
  };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useMMKVString(key: string, instance?: { id?: string }) {
  const id = instance?.id ?? "quick-panel-v2";
  const store = getStore(id);
  const value = useSyncExternalStore(subscribe, () => {
    const raw = store.get(key);
    return typeof raw === "string" ? raw : undefined;
  });
  return [
    value,
    (next?: string) => {
      if (next === undefined) store.delete(key);
      else {
        existing.add(id);
        store.set(key, next);
      }
      notify();
    },
  ] as const;
}
