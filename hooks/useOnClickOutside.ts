import { useEffect } from "react";
import type { EventListenerTarget } from "./useEventListener";
import { useLatest } from "./useLatest";
import { resolveTargetElement } from "@/lib/event-target";

export type ClickOutsideEvent = MouseEvent | TouchEvent | PointerEvent;

export interface UseOnClickOutsideOptions {
  /** Whether the outside click listener is active (default: `true`) */
  enabled?: boolean;
  /** DOM events to listen for on `document` (default: `['pointerdown']`) */
  events?: ReadonlyArray<
    "mousedown" | "mouseup" | "touchstart" | "touchend" | "pointerdown" | "click"
  >;
  /** Listen during the capture phase (default: `true`) */
  capture?: boolean;
}

const DEFAULT_EVENTS: ReadonlyArray<
  "mousedown" | "mouseup" | "touchstart" | "touchend" | "pointerdown" | "click"
> = ["pointerdown"];

/**
 * Invokes a handler when a pointer, mouse, or touch interaction occurs outside one or more target elements (with Shadow DOM `composedPath` support).
 *
 * @category DOM
 * @param target - Single target element/ref or array of elements/refs considered "inside"
 * @param handler - Callback invoked when an interaction occurs outside all target elements
 * @param options - Configuration for `enabled`, listened `events`, and `capture` phase
 *
 * @example
 * ```tsx
 * useOnClickOutside(dropdownRef, () => {
 *   setIsOpen(false);
 * });
 * ```
 */
export function useOnClickOutside<T extends HTMLElement = HTMLElement>(
  target: EventListenerTarget<T> | ReadonlyArray<EventListenerTarget<HTMLElement>>,
  handler: (event: ClickOutsideEvent) => void,
  options: UseOnClickOutsideOptions = {},
): void {
  const { enabled = true, events = DEFAULT_EVENTS, capture = true } = options;

  const handlerRef = useLatest(handler);
  const targetRef = useLatest(target);
  const eventsRef = useLatest(events);
  const eventsKey = events.join(",");

  useEffect(() => {
    if (!enabled || typeof document === "undefined") {
      return;
    }

    const currentEvents = eventsRef.current;

    const listener = (rawEvent: Event) => {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the listener is registered for the configured pointer and touch events
      const event = rawEvent as ClickOutsideEvent;
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- an event target inside the document is a Node
      const eventTarget = event.target as Node | null;
      if (!eventTarget || !eventTarget.isConnected) {
        return;
      }

      const rawTargets = targetRef.current;
      const targetsArray: ReadonlyArray<EventListenerTarget<HTMLElement>> = Array.isArray(
        rawTargets,
      )
        ? rawTargets
        : [rawTargets];

      const composedPath =
        typeof event.composedPath === "function" ? event.composedPath() : undefined;

      for (const item of targetsArray) {
        const element = resolveTargetElement(item);
        if (!element) {
          continue;
        }
        if (
          element === eventTarget ||
          element.contains(eventTarget) ||
          (composedPath && composedPath.includes(element))
        ) {
          return;
        }
      }

      handlerRef.current(event);
    };

    for (const eventName of currentEvents) {
      document.addEventListener(eventName, listener, { capture });
    }

    return () => {
      for (const eventName of currentEvents) {
        document.removeEventListener(eventName, listener, { capture });
      }
    };
  }, [enabled, eventsKey, eventsRef, capture, handlerRef, targetRef]);
}

export default useOnClickOutside;
