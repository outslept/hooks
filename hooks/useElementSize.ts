import { useState } from "react";
import type { EventListenerTarget } from "./useEventListener";
import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect";
import { useResizeObserver } from "./useResizeObserver";
import type { UseResizeObserverOptions } from "./useResizeObserver";
import { resolveTargetElement } from "@/lib/event-target";

export interface ElementSize {
  /** Measured width of the element in pixels */
  width: number;
  /** Measured height of the element in pixels */
  height: number;
}

export interface UseElementSizeOptions extends UseResizeObserverOptions {
  /** Initial width used during SSR and before the first measurement (default: `0`) */
  initialWidth?: number | undefined;
  /** Initial height used during SSR and before the first measurement (default: `0`) */
  initialHeight?: number | undefined;
}

function measureElement(element: Element, box: ResizeObserverBoxOptions): ElementSize {
  const rect = element.getBoundingClientRect();

  if (box === "border-box") {
    return { width: rect.width, height: rect.height };
  }

  if (typeof window === "undefined" || typeof window.getComputedStyle !== "function") {
    return { width: rect.width, height: rect.height };
  }

  const style = window.getComputedStyle(element);
  const paddingX =
    (Number.parseFloat(style.paddingLeft) || 0) + (Number.parseFloat(style.paddingRight) || 0);
  const paddingY =
    (Number.parseFloat(style.paddingTop) || 0) + (Number.parseFloat(style.paddingBottom) || 0);
  const borderX =
    (Number.parseFloat(style.borderLeftWidth) || 0) +
    (Number.parseFloat(style.borderRightWidth) || 0);
  const borderY =
    (Number.parseFloat(style.borderTopWidth) || 0) +
    (Number.parseFloat(style.borderBottomWidth) || 0);

  const contentWidth = Math.max(0, rect.width - paddingX - borderX);
  const contentHeight = Math.max(0, rect.height - paddingY - borderY);

  if (box === "device-pixel-content-box") {
    const dpr = window.devicePixelRatio || 1;
    return {
      width: Math.round(contentWidth * dpr),
      height: Math.round(contentHeight * dpr),
    };
  }

  return {
    width: contentWidth,
    height: contentHeight,
  };
}

/**
 * Tracks the width and height of a DOM element reactively using `ResizeObserver`.
 *
 * @category DOM
 * @param target - Target DOM element or React ref to measure
 * @param options - Box model option (`content-box`, `border-box`, `device-pixel-content-box`) and initial SSR dimensions
 * @returns Object containing `width` and `height`
 *
 * @example
 * ```tsx
 * const { width, height } = useElementSize(boxRef, { box: 'border-box' });
 * ```
 */
export function useElementSize<T extends Element = HTMLElement>(
  target: EventListenerTarget<T>,
  options: UseElementSizeOptions = {},
): ElementSize {
  const { initialWidth = 0, initialHeight = 0, box = "content-box", enabled = true } = options;

  const [size, setSize] = useState<ElementSize>({
    width: initialWidth,
    height: initialHeight,
  });

  useIsomorphicLayoutEffect(() => {
    if (!enabled) {
      return;
    }

    const element = resolveTargetElement(target);
    if (!element) {
      return;
    }

    const measured = measureElement(element, box);
    setSize((prev) => {
      if (prev.width === measured.width && prev.height === measured.height) {
        return prev;
      }
      return measured;
    });
  }, [target, box, enabled]);

  useResizeObserver(
    target,
    (entry) => {
      let nextWidth = entry.contentRect.width;
      let nextHeight = entry.contentRect.height;

      if (box === "border-box" && entry.borderBoxSize?.length > 0) {
        const boxSize = entry.borderBoxSize[0];
        if (boxSize) {
          nextWidth = boxSize.inlineSize;
          nextHeight = boxSize.blockSize;
        }
      } else if (
        box === "device-pixel-content-box" &&
        entry.devicePixelContentBoxSize?.length > 0
      ) {
        const boxSize = entry.devicePixelContentBoxSize[0];
        if (boxSize) {
          nextWidth = boxSize.inlineSize;
          nextHeight = boxSize.blockSize;
        }
      } else if (box === "content-box" && entry.contentBoxSize?.length > 0) {
        const boxSize = entry.contentBoxSize[0];
        if (boxSize) {
          nextWidth = boxSize.inlineSize;
          nextHeight = boxSize.blockSize;
        }
      }

      setSize((prev) => {
        if (prev.width === nextWidth && prev.height === nextHeight) {
          return prev;
        }
        return { width: nextWidth, height: nextHeight };
      });
    },
    { box, enabled },
  );

  return size;
}

export default useElementSize;
