import { useWakeLock } from "@/hooks/useWakeLock";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "vitest-browser-react";

Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);

class FakeWakeLockSentinel extends EventTarget {
  released = false;
  readonly type = "screen" as const;
  releaseCalls = 0;

  async release(): Promise<void> {
    this.releaseCalls += 1;
    this.released = true;
    this.dispatchEvent(new Event("release"));
  }
}

describe("useWakeLock", () => {
  const originalWakeLock = Object.getOwnPropertyDescriptor(navigator, "wakeLock");
  const originalVisibility = Object.getOwnPropertyDescriptor(document, "visibilityState");

  afterEach(() => {
    if (originalWakeLock) {
      Object.defineProperty(navigator, "wakeLock", originalWakeLock);
    } else {
      Reflect.deleteProperty(navigator, "wakeLock");
    }
    if (originalVisibility) {
      Object.defineProperty(document, "visibilityState", originalVisibility);
    } else {
      Reflect.deleteProperty(document, "visibilityState");
    }
  });

  it("acquires wake lock, reacquires on visibilitychange after release, and releases on disable", async () => {
    Object.defineProperty(document, "visibilityState", {
      value: "visible",
      configurable: true,
    });

    const sentinels: Array<FakeWakeLockSentinel> = [];
    Object.defineProperty(navigator, "wakeLock", {
      value: {
        request: async () => {
          const s = new FakeWakeLockSentinel();
          sentinels.push(s);
          return s;
        },
      },
      configurable: true,
    });

    const { result, rerender, act } = await renderHook((enabled: boolean = true) =>
      useWakeLock(enabled),
    );

    await expect.poll(() => result.current.isLocked).toBe(true);
    expect(result.current.isSupported).toBe(true);
    expect(sentinels).toHaveLength(1);

    await act(async () => {
      sentinels[0].dispatchEvent(new Event("release"));
    });
    expect(result.current.isLocked).toBe(false);

    await act(async () => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect.poll(() => result.current.isLocked).toBe(true);
    expect(sentinels).toHaveLength(2);

    await rerender(false);
    expect(result.current.isLocked).toBe(false);
    expect(sentinels[1].releaseCalls).toBe(1);
  });

  it("captures request errors via error state and onError callback, and handles unsupported API", async () => {
    Object.defineProperty(document, "visibilityState", {
      value: "visible",
      configurable: true,
    });
    Object.defineProperty(navigator, "wakeLock", {
      value: {
        request: async () => {
          throw new Error("NotAllowedError");
        },
      },
      configurable: true,
    });

    const onError = vi.fn();
    const { result, unmount: unmountFailing } = await renderHook(() =>
      useWakeLock(true, { onError }),
    );

    await expect.poll(() => result.current.error?.message).toBe("NotAllowedError");
    expect(result.current.isLocked).toBe(false);
    expect(onError).toHaveBeenCalledTimes(1);
    // A mounted hook keeps its visibilitychange listener and would react to the next scenario.
    await unmountFailing();

    Object.defineProperty(navigator, "wakeLock", {
      value: undefined,
      configurable: true,
    });
    const { result: unsupported } = await renderHook(() => useWakeLock(true));
    expect(unsupported.current.isSupported).toBe(false);
    expect(unsupported.current.isLocked).toBe(false);
  });

  it("does not request a second sentinel while a request is pending", async () => {
    Object.defineProperty(document, "visibilityState", {
      value: "visible",
      configurable: true,
    });
    const sentinels: Array<FakeWakeLockSentinel> = [];
    const resolvers: Array<() => void> = [];
    let calls = 0;
    Object.defineProperty(navigator, "wakeLock", {
      value: {
        request: () => {
          calls += 1;
          return new Promise<FakeWakeLockSentinel>((resolve) => {
            resolvers.push(() => {
              const sentinel = new FakeWakeLockSentinel();
              sentinels.push(sentinel);
              resolve(sentinel);
            });
          });
        },
      },
      configurable: true,
    });
    const { result, act } = await renderHook(() => useWakeLock(true));
    await act(async () => {
      document.dispatchEvent(new Event("visibilitychange"));
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(calls).toBe(1);
    await act(async () => {
      resolvers[0]?.();
    });
    await expect.poll(() => result.current.isLocked).toBe(true);
    expect(sentinels).toHaveLength(1);
  });
});
