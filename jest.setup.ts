import "react-native-gesture-handler/jestSetup";

process.env.EXPO_OS = "web";

Object.defineProperty(globalThis, "fetch", {
  configurable: true,
  value: jest.fn(),
  writable: true,
});

type MockMmkvValue = boolean | number | string;
type MockMmkvMap = Map<string, MockMmkvValue>;

export interface MockMmkvFaults {
  clearAllError?: Partial<Record<string, Error | (() => Error | null)>>;
  createError?: Partial<Record<string, Error | (() => Error | null)>>;
  deleteError?: Partial<Record<string, Error | (() => Error | null)>>;
  deleteReturnsFalse?: Set<string>;
  existsError?: Partial<Record<string, Error | (() => Error | null)>>;
  getAllKeysError?: Partial<Record<string, Error | (() => Error | null)>>;
  getStringError?: Partial<Record<string, Error | (() => Error | null)>>;
  setError?: Partial<Record<string, Error | (() => Error | null)>>;
  skipClearForIds?: Set<string>;
}

const mockDefaultV2StorageId = "quick-panel-v2";
const mockMmkvInstances = new Map<string, MockMmkvMap>();
const mockMmkvListeners = new Map<string, Set<(key: string) => void>>();
const mockMmkvExistingIds = new Set<string>();
const mockMmkvFaults: MockMmkvFaults = {};

function mockGetOrCreateInstanceMap(id: string): MockMmkvMap {
  let map = mockMmkvInstances.get(id);
  if (!map) {
    map = new Map<string, MockMmkvValue>();
    mockMmkvInstances.set(id, map);
  }
  return map;
}

function mockGetInstanceListeners(id: string): Set<(key: string) => void> {
  let listeners = mockMmkvListeners.get(id);
  if (!listeners) {
    listeners = new Set<(key: string) => void>();
    mockMmkvListeners.set(id, listeners);
  }
  return listeners;
}

function mockMaybeThrowFault(
  faultMap: Partial<Record<string, Error | (() => Error | null)>> | undefined,
  id: string,
) {
  const fault = faultMap?.[id];
  if (!fault) {
    return;
  }
  const error = typeof fault === "function" ? fault() : fault;
  if (error) {
    throw error;
  }
}

const activeV2Store = mockGetOrCreateInstanceMap(mockDefaultV2StorageId);

Object.assign(globalThis, {
  __mmkvStore: activeV2Store,
  __mmkvInstances: mockMmkvInstances,
  __mmkvExistingIds: mockMmkvExistingIds,
  __mmkvFaults: mockMmkvFaults,
});

jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en" }],
}));

jest.mock("react-native-mmkv", () => {
  const React = require("react");

  const createInstanceHandle = (id: string) => {
    const store = mockGetOrCreateInstanceMap(id);
    const listeners = mockGetInstanceListeners(id);

    const notifyListeners = (key: string) => {
      listeners.forEach((listener) => listener(key));
    };

    return {
      id,
      get length() {
        return store.size;
      },
      get size() {
        return store.size;
      },
      get byteSize() {
        return store.size;
      },
      isReadOnly: false,
      isEncrypted: false,
      addOnValueChangedListener: (listener: (key: string) => void) => {
        listeners.add(listener);
        return {
          remove: () => {
            listeners.delete(listener);
          },
        };
      },
      clearAll: () => {
        mockMaybeThrowFault(mockMmkvFaults.clearAllError, id);
        if (mockMmkvFaults.skipClearForIds?.has(id)) {
          return;
        }
        const keys = Array.from(store.keys());
        store.clear();
        keys.forEach(notifyListeners);
      },
      contains: (key: string) => store.has(key),
      getAllKeys: () => {
        mockMaybeThrowFault(mockMmkvFaults.getAllKeysError, id);
        return Array.from(store.keys());
      },
      getBoolean: (key: string) => {
        const value = store.get(key);
        return typeof value === "boolean" ? value : undefined;
      },
      getNumber: (key: string) => {
        const value = store.get(key);
        return typeof value === "number" ? value : undefined;
      },
      getString: (key: string) => {
        mockMaybeThrowFault(mockMmkvFaults.getStringError, id);
        const value = store.get(key);
        return typeof value === "string" ? value : undefined;
      },
      remove: (key: string) => {
        if (mockMmkvFaults.skipClearForIds?.has(id)) {
          return false;
        }
        const existed = store.delete(key);
        notifyListeners(key);
        return existed;
      },
      set: (key: string, value: MockMmkvValue) => {
        mockMaybeThrowFault(mockMmkvFaults.setError, id);
        mockMmkvExistingIds.add(id);
        store.set(key, value);
        notifyListeners(key);
      },
      trim: () => {},
    };
  };

  const defaultHandle = createInstanceHandle(mockDefaultV2StorageId);

  const createMMKV = (config?: { id?: string }) => {
    const id = config?.id ?? "mmkv.default";
    mockMaybeThrowFault(mockMmkvFaults.createError, id);
    mockMmkvExistingIds.add(id);
    return createInstanceHandle(id);
  };

  const existsMMKV = (id: string) => {
    mockMaybeThrowFault(mockMmkvFaults.existsError, id);
    const store = mockMmkvInstances.get(id);
    return mockMmkvExistingIds.has(id) || (store !== undefined && store.size > 0);
  };

  const deleteMMKV = (id: string) => {
    mockMaybeThrowFault(mockMmkvFaults.deleteError, id);
    if (mockMmkvFaults.deleteReturnsFalse?.has(id)) {
      return false;
    }
    const store = mockMmkvInstances.get(id);
    const keys = store ? Array.from(store.keys()) : [];
    store?.clear();
    mockMmkvExistingIds.delete(id);
    const listeners = mockMmkvListeners.get(id);
    if (listeners) {
      keys.forEach((key) => listeners.forEach((listener) => listener(key)));
    }
    return true;
  };

  const useMMKVString = (key: string, mmkvInstance = defaultHandle) => {
    const target = mmkvInstance ?? defaultHandle;
    const value = React.useSyncExternalStore(
      React.useCallback(
        (onStoreChange: () => void) => {
          const subscription = target.addOnValueChangedListener(
            (changedKey: string) => {
              if (changedKey === key) {
                onStoreChange();
              }
            },
          );
          return () => subscription.remove();
        },
        [key, target],
      ),
      React.useCallback(() => target.getString(key), [key, target]),
      React.useCallback(() => target.getString(key), [key, target]),
    );

    return [
      value,
      (nextValue: string | undefined) => {
        if (nextValue === undefined) {
          target.remove(key);
          return;
        }
        target.set(key, nextValue);
      },
    ] as const;
  };

  const useMMKVBoolean = (key: string, mmkvInstance = defaultHandle) => {
    const target = mmkvInstance ?? defaultHandle;
    const value = React.useSyncExternalStore(
      React.useCallback(
        (onStoreChange: () => void) => {
          const subscription = target.addOnValueChangedListener(
            (changedKey: string) => {
              if (changedKey === key) {
                onStoreChange();
              }
            },
          );
          return () => subscription.remove();
        },
        [key, target],
      ),
      React.useCallback(() => target.getBoolean(key), [key, target]),
      React.useCallback(() => target.getBoolean(key), [key, target]),
    );

    return [
      value,
      (nextValue: boolean | undefined) => {
        if (nextValue === undefined) {
          target.remove(key);
          return;
        }
        target.set(key, nextValue);
      },
    ] as const;
  };

  return {
    createMMKV,
    deleteMMKV,
    existsMMKV,
    useMMKVBoolean,
    useMMKVString,
  };
});

jest.mock("react-native-worklets", () =>
  jest.requireActual("react-native-worklets/src/mock"),
);

// Reanimated 4.7.1's mock imports ./index -> initializers.native.ts, which calls
// ReanimatedModule.setCSSEventHandler() on JSReanimated (where it throws under Jest).
jest.mock("react-native-reanimated/src/ReanimatedModule", () => {
  const actual = jest.requireActual("react-native-reanimated/src/ReanimatedModule");
  actual.ReanimatedModule.setCSSEventHandler = () => {};
  return actual;
});

jest.mock("react-native-reanimated", () => {
  const Reanimated = require("react-native-reanimated/mock");
  Reanimated.default.call = () => {};
  return Reanimated;
});

beforeEach(() => {
  mockMmkvInstances.forEach((store) => store.clear());
  mockMmkvListeners.forEach((listeners) => listeners.clear());
  mockMmkvExistingIds.clear();
  delete mockMmkvFaults.clearAllError;
  delete mockMmkvFaults.createError;
  delete mockMmkvFaults.deleteError;
  delete mockMmkvFaults.deleteReturnsFalse;
  delete mockMmkvFaults.existsError;
  delete mockMmkvFaults.getAllKeysError;
  delete mockMmkvFaults.getStringError;
  delete mockMmkvFaults.setError;
  delete mockMmkvFaults.skipClearForIds;
});
