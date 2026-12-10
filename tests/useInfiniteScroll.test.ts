import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import type { UseInfiniteScrollOptions } from "@/hooks/useInfiniteScroll";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "vitest-browser-react";

Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);

describe("useInfiniteScroll", () => {
  let rootEl: HTMLDivElement;
  let sentinel: HTMLDivElement;

  beforeEach(() => {
    rootEl = document.createElement("div");
    rootEl.style.width = "100px";
    rootEl.style.height = "100px";
    rootEl.style.overflow = "auto";
    sentinel = document.createElement("div");
    sentinel.style.width = "50px";
    sentinel.style.height = "50px";
    rootEl.append(sentinel);
    document.body.append(rootEl);
  });

  afterEach(() => {
    rootEl.remove();
  });

  it("triggers onLoadMore when sentinel intersects root, tracks isLoading, and ignores concurrent calls", async () => {
    let resolveLoad!: () => void;
    let notifyStarted!: () => void;
    const started = new Promise<void>((r) => {
      notifyStarted = r;
    });
    const loadGate = new Promise<void>((r) => {
      resolveLoad = r;
    });
    let callCount = 0;

    const { result, rerender, act, unmount } = await renderHook((props?: { hasMore: boolean }) =>
      useInfiniteScroll(
        sentinel,
        () => {
          callCount += 1;
          notifyStarted();
          return loadGate;
        },
        {
          root: rootEl,
          rootMargin: "0px 0px 100px 0px",
          threshold: [0, 0.5],
          hasMore: props?.hasMore ?? true,
        },
      ),
    );

    await act(async () => {
      await started;
    });
    expect(result.current.isLoading).toBe(true);
    expect(callCount).toBe(1);

    await act(async () => {
      await result.current.loadMore();
    });
    expect(callCount).toBe(1);

    // The sentinel never leaves the viewport here, so end the feed before the page finishes
    // to keep the call count deterministic.
    await rerender({ hasMore: false });
    await act(async () => {
      resolveLoad();
      await loadGate;
    });
    expect(result.current.isLoading).toBe(false);
    expect(callCount).toBe(1);

    await unmount();
  });

  it("loads the next page after a finished load while the sentinel is still visible", async () => {
    let callCount = 0;

    const { result, rerender, unmount } = await renderHook((props?: { hasMore: boolean }) =>
      useInfiniteScroll(
        sentinel,
        () => {
          callCount += 1;
        },
        { root: rootEl, rootMargin: "0px", hasMore: props?.hasMore ?? true },
      ),
    );

    await expect.poll(() => callCount).toBeGreaterThanOrEqual(3);

    // The sentinel stays visible, so end the feed explicitly.
    await rerender({ hasMore: false });
    await expect.poll(() => result.current.isLoading).toBe(false);

    await unmount();
  });

  it("pauses automatic loading after a failure, reports it, and resumes on a manual retry", async () => {
    const failure = new Error("network down");
    const onError = vi.fn();
    let shouldFail = true;
    let callCount = 0;

    const { result, act, unmount } = await renderHook(() =>
      useInfiniteScroll(
        sentinel,
        () => {
          callCount += 1;
          if (shouldFail) {
            throw failure;
          }
        },
        { root: rootEl, rootMargin: "0px", onError },
      ),
    );

    await expect.poll(() => result.current.error).toBe(failure);
    expect(onError).toHaveBeenCalledWith(failure);
    expect(callCount).toBe(1);

    await act(async () => {
      await new Promise((resolve) => {
        setTimeout(resolve, 100);
      });
    });
    expect(callCount).toBe(1);

    shouldFail = false;
    await act(async () => {
      await result.current.loadMore();
    });
    expect(callCount).toBeGreaterThanOrEqual(2);
    expect(result.current.error).toBeNull();

    await unmount();
  });

  it("does not load when hasMore is false, enabled is false, or sentinel is null", async () => {
    let callCount = 0;

    const { result, rerender, act } = await renderHook(
      (props?: UseInfiniteScrollOptions & { target?: HTMLElement | null }) =>
        useInfiniteScroll(
          props && "target" in props ? (props.target ?? null) : sentinel,
          () => {
            callCount += 1;
          },
          props ?? { root: rootEl, rootMargin: "0px", hasMore: false, enabled: true },
        ),
    );

    await act(async () => {
      await result.current.loadMore();
    });
    expect(callCount).toBe(0);

    await rerender({ root: rootEl, rootMargin: "0px", hasMore: true, enabled: false });
    await act(async () => {
      await result.current.loadMore();
    });
    expect(callCount).toBe(0);

    await rerender({ root: rootEl, rootMargin: "0px", hasMore: true, enabled: true, target: null });
    expect(result.current.isLoading).toBe(false);
  });

  it("avoids state updates if unmounted while onLoadMore is still pending", async () => {
    let resolveLoad!: () => void;
    let notifyStarted!: () => void;
    const started = new Promise<void>((r) => {
      notifyStarted = r;
    });
    const loadGate = new Promise<void>((r) => {
      resolveLoad = r;
    });

    const { result, act, unmount } = await renderHook(() =>
      useInfiniteScroll(
        sentinel,
        () => {
          notifyStarted();
          return loadGate;
        },
        { root: rootEl, rootMargin: "0px" },
      ),
    );

    await act(async () => {
      await started;
    });
    expect(result.current.isLoading).toBe(true);

    await unmount();
    await act(async () => {
      resolveLoad();
      await loadGate;
    });
  });
});
