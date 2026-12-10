import { useCallback, useEffect, useRef, useState } from "react";
import type { EventListenerTarget } from "./useEventListener";
import { useLatest } from "./useLatest";
import { resolveTargetElement } from "@/lib/event-target";

export interface UseInfiniteScrollOptions {
  /** Scrollable root container element or ref (default: browser viewport) */
  root?: EventListenerTarget<HTMLElement>;
  /** Margin around the root element used to trigger loading early (default: `'0px 0px 200px 0px'`) */
  rootMargin?: string;
  /** Intersection ratio threshold(s) to trigger `onLoadMore` (default: `0`) */
  threshold?: number | Array<number>;
  /** Whether more items are available to load (default: `true`) */
  hasMore?: boolean;
  /** Whether the intersection observer is active (default: `true`) */
  enabled?: boolean;
  /** Callback invoked when `onLoadMore` throws or rejects; automatic loading stays paused until `loadMore` is called */
  onError?: (error: Error) => void;
}

export interface UseInfiniteScrollReturn {
  /** Whether `onLoadMore` is currently executing */
  isLoading: boolean;
  /** Error from the last failed `onLoadMore` call, or `null`; automatic loading is paused while it is set */
  error: Error | null;
  /** Manually triggers `onLoadMore` if not already loading and `hasMore` is `true`; clears `error` and never rejects */
  loadMore: () => Promise<void>;
}

/**
 * Triggers an asynchronous `onLoadMore` callback when a sentinel element scrolls into view using `IntersectionObserver`.
 *
 * @category DOM
 * @param sentinelTarget - Sentinel DOM element or React ref placed at the end of the list
 * @param onLoadMore - Callback invoked to fetch or append the next page of items
 * @param options - Intersection observer options, `hasMore` flag, `enabled` state, and `onError` callback
 * @returns `isLoading` and `error` state with a manual `loadMore` trigger function
 *
 * @example
 * ```tsx
 * const { isLoading } = useInfiniteScroll(sentinelRef, fetchNextPage, {
 *   hasMore: hasNextPage,
 * });
 * ```
 */
export function useInfiniteScroll(
  sentinelTarget: EventListenerTarget<HTMLElement>,
  onLoadMore: () => void | Promise<void>,
  options: UseInfiniteScrollOptions = {},
): UseInfiniteScrollReturn {
  const {
    root,
    rootMargin = "0px 0px 200px 0px",
    threshold = 0,
    hasMore = true,
    enabled = true,
    onError,
  } = options;

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);
  const [loadCycle, setLoadCycle] = useState<number>(0);
  const isLoadingRef: { current: boolean } = useRef(false);
  const isMountedRef: { current: boolean } = useRef(true);
  const onLoadMoreRef = useLatest(onLoadMore);
  const onErrorRef = useLatest(onError);
  const thresholdRef = useLatest(threshold);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const loadMore = useCallback(async (): Promise<void> => {
    if (isLoadingRef.current || !hasMore || !enabled) {
      return;
    }
    isLoadingRef.current = true;
    setIsLoading(true);
    setError(null);
    try {
      await onLoadMoreRef.current();
    } catch (error) {
      const failure =
        error instanceof Error ? error : new Error("onLoadMore failed", { cause: error });
      if (isMountedRef.current) {
        setError(failure);
      }
      onErrorRef.current?.(failure);
    } finally {
      isLoadingRef.current = false;
      if (isMountedRef.current) {
        setIsLoading(false);
        setLoadCycle((cycle) => cycle + 1);
      }
    }
  }, [hasMore, enabled, onLoadMoreRef, onErrorRef]);

  const thresholdKey = Array.isArray(threshold) ? threshold.join(",") : String(threshold);
  // After a failure the same retry would loop forever while the sentinel is visible, so observation
  // stays off until the caller retries through `loadMore`.
  const isPaused = error !== null;

  useEffect(() => {
    if (
      !enabled ||
      !hasMore ||
      isPaused ||
      typeof window === "undefined" ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }
    const sentinel = resolveTargetElement(sentinelTarget);
    if (!sentinel) {
      return;
    }
    const rootElement = resolveTargetElement(root);
    // An observer only reports changes, so one that outlives a load stays silent while the sentinel
    // remains in view. `loadCycle` changes after every finished load to recreate it, and a fresh
    // observer reports the current intersection right away. `isLoading` cannot serve as that signal:
    // a load that settles before React renders batches true -> false into no change at all.
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          void loadMore();
        }
      },
      {
        root: rootElement,
        rootMargin,
        threshold: thresholdRef.current,
      },
    );
    observer.observe(sentinel);
    return () => {
      observer.disconnect();
    };
  }, [
    sentinelTarget,
    root,
    rootMargin,
    thresholdKey,
    thresholdRef,
    hasMore,
    enabled,
    isPaused,
    loadCycle,
    loadMore,
  ]);

  return {
    isLoading,
    error,
    loadMore,
  };
}

export default useInfiniteScroll;
