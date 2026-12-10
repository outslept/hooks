import { useEffect } from "react";
import { useLatest } from "./useLatest";
import { resolveTargetElement } from "@/lib/event-target";
import type { EventListenerTarget } from "@/lib/event-target";

export type { EventListenerTarget };

export function useEventListener<K extends keyof WindowEventMap>(
  eventName: K,
  handler: (event: WindowEventMap[K]) => void,
  element?: EventListenerTarget<Window>,
  options?: boolean | AddEventListenerOptions,
): void;

export function useEventListener<K extends keyof DocumentEventMap>(
  eventName: K,
  handler: (event: DocumentEventMap[K]) => void,
  element: EventListenerTarget<Document>,
  options?: boolean | AddEventListenerOptions,
): void;

export function useEventListener<
  K extends keyof HTMLElementEventMap,
  T extends HTMLElement = HTMLElement,
>(
  eventName: K,
  handler: (event: HTMLElementEventMap[K]) => void,
  element: EventListenerTarget<T>,
  options?: boolean | AddEventListenerOptions,
): void;

export function useEventListener<
  K extends keyof SVGElementEventMap,
  T extends SVGElement = SVGElement,
>(
  eventName: K,
  handler: (event: SVGElementEventMap[K]) => void,
  element: EventListenerTarget<T>,
  options?: boolean | AddEventListenerOptions,
): void;

export function useEventListener<K extends keyof MediaQueryListEventMap>(
  eventName: K,
  handler: (event: MediaQueryListEventMap[K]) => void,
  element: EventListenerTarget<MediaQueryList>,
  options?: boolean | AddEventListenerOptions,
): void;

export function useEventListener<
  K extends string,
  T extends EventTarget = EventTarget,
  E extends Event = Event,
>(
  eventName: K,
  handler: (event: E) => void,
  element?: EventListenerTarget<
    T extends HTMLElement | SVGElement | Window | Document | MediaQueryList ? never : T
  >,
  options?: boolean | AddEventListenerOptions,
): void;

/**
 * Attaches a type-safe event listener to `Window`, `Document`, `HTMLElement`, `SVGElement`, `MediaQueryList`, or custom `EventTarget` with automatic cleanup.
 *
 * @category DOM
 * @param eventName - Name of the event to listen for
 * @param handler - Callback function invoked when the event fires
 * @param element - Target element or ref (defaults to `window`)
 * @param options - Standard `addEventListener` options or `capture` boolean
 *
 * @example
 * ```tsx
 * useEventListener('keydown', (event) => {
 *   if (event.key === 'Escape') close();
 * });
 * ```
 */
export function useEventListener(
  eventName: string,
  handler: (event: Event) => void,
  element?: EventListenerTarget<EventTarget>,
  options?: boolean | AddEventListenerOptions,
): void {
  const savedHandler = useLatest(handler);

  const isBooleanOptions = typeof options === "boolean";
  const capture = isBooleanOptions ? options : options?.capture;
  const once = isBooleanOptions ? undefined : options?.once;
  const passive = isBooleanOptions ? undefined : options?.passive;
  const signal = isBooleanOptions ? undefined : options?.signal;

  useEffect(() => {
    const targetElement = resolveTargetElement<EventTarget>(element, window);

    if (!targetElement || typeof targetElement.addEventListener !== "function") {
      return;
    }

    const listener: EventListener = (event: Event) => {
      savedHandler.current(event);
    };

    // Rebuilt from primitives so an inline options object does not resubscribe on every render.
    let listenerOptions: boolean | AddEventListenerOptions | undefined;
    if (isBooleanOptions) {
      listenerOptions = capture;
    } else if (
      capture !== undefined ||
      once !== undefined ||
      passive !== undefined ||
      signal !== undefined
    ) {
      listenerOptions = {};
      if (capture !== undefined) {
        listenerOptions.capture = capture;
      }
      if (once !== undefined) {
        listenerOptions.once = once;
      }
      if (passive !== undefined) {
        listenerOptions.passive = passive;
      }
      if (signal !== undefined) {
        listenerOptions.signal = signal;
      }
    }

    targetElement.addEventListener(eventName, listener, listenerOptions);

    return () => {
      targetElement.removeEventListener(eventName, listener, listenerOptions);
    };
  }, [eventName, element, isBooleanOptions, capture, once, passive, signal, savedHandler]);
}

export default useEventListener;
