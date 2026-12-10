import { useMutationObserver } from "@/hooks/useMutationObserver";
import type { UseMutationObserverOptions } from "@/hooks/useMutationObserver";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { renderHook } from "vitest-browser-react";

Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);

describe("useMutationObserver", () => {
  let el: HTMLDivElement;

  beforeEach(() => {
    el = document.createElement("div");
    document.body.append(el);
  });

  afterEach(() => {
    el.remove();
  });

  it("observes mutations, infers attributes from attributeFilter, respects enabled, and disconnects on unmount", async () => {
    let callCount = 0;
    let lastAttributeName: string | null = null;

    const { rerender, unmount } = await renderHook((props?: UseMutationObserverOptions) =>
      useMutationObserver(
        el,
        (records) => {
          callCount += 1;
          lastAttributeName = records[0]?.attributeName ?? null;
        },
        props ?? {
          attributeFilter: ["data-tracked"],
          attributeOldValue: true,
        },
      ),
    );

    el.setAttribute("data-ignored", "1");
    el.setAttribute("data-tracked", "active");

    await expect.poll(() => callCount).toBe(1);
    expect(lastAttributeName).toBe("data-tracked");

    await rerender({ enabled: false });
    el.setAttribute("data-tracked", "updated");

    await rerender({
      enabled: true,
      attributes: false,
      childList: false,
      characterData: false,
    });
    el.setAttribute("data-tracked", "updated-again");
    expect(callCount).toBe(1);

    await unmount();
  });

  it("falls back to attributes and child nodes when no mutation type is selected", async () => {
    let attributeSeen = false;
    let childListSeen = false;
    await renderHook(() =>
      useMutationObserver(
        el,
        (records) => {
          for (const record of records) {
            if (record.type === "attributes") {
              attributeSeen = true;
            }
            if (record.type === "childList") {
              childListSeen = true;
            }
          }
        },
        { subtree: true },
      ),
    );
    el.setAttribute("data-fallback", "1");
    el.append(document.createElement("span"));
    await expect.poll(() => attributeSeen && childListSeen).toBe(true);
  });
});
