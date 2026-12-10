import type { Dispatch, SetStateAction } from "react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useEventCallback } from "./useEventCallback";
import { useHydrated } from "./useHydrated";
import { useLatest } from "./useLatest";

export interface StorageOptions<T> {
  /** Custom serializer function (default: `JSON.stringify`) */
  serializer?: (value: T) => string;
  /** Custom deserializer function (default: `JSON.parse`) */
  deserializer?: (value: string) => T;
  /** Read storage during the first client render; set to `false` on server-rendered pages so that render matches the server and the stored value is applied after mount (default: `true`) */
  initializeWithValue?: boolean;
  /** Callback invoked when reading, writing, or parsing storage throws an error */
  onError?: (error: unknown) => void;
}

export type UseLocalStorageOptions<T> = StorageOptions<T>;

export type UseStorageReturn<T> = [
  value: T,
  setValue: Dispatch<SetStateAction<T>>,
  removeValue: () => void,
];

const CUSTOM_STORAGE_EVENT = "custom-web-storage-change";

interface CustomStorageEventDetail {
  key: string;
  newValue: string | null;
  storageArea: Storage;
  /** Id of the hook instance that wrote the value; it already holds the exact value and skips the echo */
  source: string;
}

function resolveInitial<T>(initialValue: T | (() => T)): T {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- typeof cannot exclude T from being a function, so the updater branch needs the assertion
  return typeof initialValue === "function" ? (initialValue as () => T)() : initialValue;
}

export function useWebStorage<T>(
  storageType: "localStorage" | "sessionStorage",
  key: string,
  initialValue: T | (() => T),
  options: StorageOptions<T> = {},
): UseStorageReturn<T> {
  const {
    serializer = JSON.stringify,
    deserializer = JSON.parse,
    initializeWithValue = true,
    onError,
  } = options;

  const isHydrated = useHydrated();
  const sourceId = useId();
  const serializerRef = useLatest(serializer);
  const deserializerRef = useLatest(deserializer);
  const initialValueRef = useLatest(initialValue);
  const onErrorRef = useLatest(onError);

  const getStorage = useCallback((): Storage | null => {
    if (typeof window === "undefined") {
      return null;
    }
    try {
      return window[storageType];
    } catch (error) {
      onErrorRef.current?.(error);
      return null;
    }
  }, [storageType, onErrorRef]);

  const readValue = useCallback((): T => {
    const fallback = resolveInitial(initialValueRef.current);
    const storage = getStorage();
    if (!storage) {
      return fallback;
    }
    try {
      const raw = storage.getItem(key);
      if (raw === null) {
        return fallback;
      }
      // oxlint-disable-next-line typescript/no-unsafe-return -- the default deserializer is JSON.parse, which returns any; T describes the stored shape
      return deserializerRef.current(raw);
    } catch (error) {
      onErrorRef.current?.(error);
      return fallback;
    }
  }, [getStorage, key, initialValueRef, deserializerRef, onErrorRef]);

  const [storedValue, setStoredValue] = useState<T>(() => {
    const fallback = resolveInitial(initialValue);
    if (!initializeWithValue || typeof window === "undefined") {
      return fallback;
    }
    try {
      const storage = window[storageType];
      if (!storage) {
        return fallback;
      }
      const raw = storage.getItem(key);
      if (raw === null) {
        return fallback;
      }
      // oxlint-disable-next-line typescript/no-unsafe-return -- the default deserializer is JSON.parse, which returns any; T describes the stored shape
      return deserializer(raw);
    } catch (error) {
      onError?.(error);
      return fallback;
    }
  });

  // Updated synchronously with every state change so functional updaters called back to back
  // in one batch see each other's result instead of the value from the last render.
  const latestValueRef: { current: T } = useRef(storedValue);

  const commitValue = useCallback((next: T) => {
    latestValueRef.current = next;
    setStoredValue(next);
  }, []);

  useEffect(() => {
    const syncStoredValue = () => {
      commitValue(readValue());
    };
    syncStoredValue();
  }, [key, readValue, commitValue]);

  const setValue: Dispatch<SetStateAction<T>> = useEventCallback((value: SetStateAction<T>) => {
    try {
      const currentValue = isHydrated ? latestValueRef.current : readValue();
      const nextValue =
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- typeof cannot exclude T from being a function, so the updater branch needs the assertion
        typeof value === "function" ? (value as (prevState: T) => T)(currentValue) : value;
      commitValue(nextValue);
      const storage = getStorage();
      if (storage) {
        const serialized = serializerRef.current(nextValue);
        storage.setItem(key, serialized);
        window.dispatchEvent(
          new CustomEvent<CustomStorageEventDetail>(CUSTOM_STORAGE_EVENT, {
            detail: {
              key,
              newValue: serialized,
              storageArea: storage,
              source: sourceId,
            },
          }),
        );
      }
    } catch (error) {
      onErrorRef.current?.(error);
    }
  });

  const removeValue = useEventCallback(() => {
    try {
      const fallback = resolveInitial(initialValueRef.current);
      commitValue(fallback);
      const storage = getStorage();
      if (storage) {
        storage.removeItem(key);
        window.dispatchEvent(
          new CustomEvent<CustomStorageEventDetail>(CUSTOM_STORAGE_EVENT, {
            detail: {
              key,
              newValue: null,
              storageArea: storage,
              source: sourceId,
            },
          }),
        );
      }
    } catch (error) {
      onErrorRef.current?.(error);
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const storage = getStorage();
    if (!storage) {
      return;
    }

    const handleStorageEvent = (event: StorageEvent) => {
      if (event.storageArea !== storage) {
        return;
      }
      if (event.key !== key && event.key !== null) {
        return;
      }
      if (event.key === null || event.newValue === null) {
        commitValue(resolveInitial(initialValueRef.current));
        return;
      }
      try {
        // oxlint-disable-next-line typescript/no-unsafe-argument -- the default deserializer is JSON.parse, which returns any; T describes the stored shape
        commitValue(deserializerRef.current(event.newValue));
      } catch (error) {
        onErrorRef.current?.(error);
      }
    };

    const handleCustomEvent = (event: Event) => {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the listener is registered for the custom event dispatched by this module
      const customEvent = event as CustomEvent<CustomStorageEventDetail>;
      const detail = customEvent.detail;
      if (!detail || detail.storageArea !== storage || detail.key !== key) {
        return;
      }
      // The writer already holds the exact value; re-reading the serialized form would lose
      // anything JSON cannot represent (Date, Map, undefined).
      if (detail.source === sourceId) {
        return;
      }
      if (detail.newValue === null) {
        commitValue(resolveInitial(initialValueRef.current));
        return;
      }
      try {
        // oxlint-disable-next-line typescript/no-unsafe-argument -- the default deserializer is JSON.parse, which returns any; T describes the stored shape
        commitValue(deserializerRef.current(detail.newValue));
      } catch (error) {
        onErrorRef.current?.(error);
      }
    };

    window.addEventListener("storage", handleStorageEvent);
    window.addEventListener(CUSTOM_STORAGE_EVENT, handleCustomEvent);
    return () => {
      window.removeEventListener("storage", handleStorageEvent);
      window.removeEventListener(CUSTOM_STORAGE_EVENT, handleCustomEvent);
    };
  }, [key, getStorage, initialValueRef, deserializerRef, onErrorRef, commitValue, sourceId]);

  return [storedValue, setValue, removeValue];
}

/**
 * Persists and synchronizes state with `window.localStorage` across components and browser tabs.
 *
 * @category Storage
 * @param key - `localStorage` key to read and write
 * @param initialValue - Fallback initial value or lazy initializer function
 * @param options - Custom serialization, SSR initialization, and error handling options
 * @returns Tuple of `[storedValue, setValue, removeValue]`
 *
 * @example
 * ```tsx
 * const [theme, setTheme, removeTheme] = useLocalStorage('theme', 'light');
 * ```
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T | (() => T),
  options: UseLocalStorageOptions<T> = {},
): UseStorageReturn<T> {
  return useWebStorage("localStorage", key, initialValue, options);
}

export default useLocalStorage;
