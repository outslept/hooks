import { useCallback } from "react";
import { useLatest } from "./useLatest";

/**
 * Returns a referentially stable callback that always invokes the latest version of `fn`.
 *
 * @category Effects
 * @param fn - Callback function to stabilize
 * @returns Referentially stable wrapper function
 *
 * @example
 * ```tsx
 * const handleSubmit = useEventCallback((data: FormData) => {
 *   send(data, latestProp);
 * });
 * ```
 */
export function useEventCallback<T extends (...args: Array<never>) => unknown>(fn: T): T {
  const fnRef = useLatest(fn);

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the wrapper has the signature of fn, which TS cannot prove for a generic T
  return useCallback((...args: Parameters<T>) => fnRef.current(...args), [fnRef]) as T;
}
