import { useRef } from "react";
import { useBoolean } from "./useBoolean";
import { useEventListener } from "./useEventListener";
import type { EventListenerTarget } from "./useEventListener";
import { matchesHotkey } from "./useHotkeys";

export type KeyPressFilter = string | ReadonlyArray<string> | ((event: KeyboardEvent) => boolean);

export interface UseKeyPressOptions {
  /** Target element, document, or window to listen on (default: `window`) */
  target?: EventListenerTarget<EventTarget>;
  /** Call `event.preventDefault()` when a matching key is pressed (default: `false`) */
  preventDefault?: boolean;
}

interface PressedKey {
  key: string;
  code: string;
}

const MODIFIER_KEYS = new Set(["Meta", "Control", "Alt", "Shift"]);

function matchesKeyFilter(filter: KeyPressFilter, event: KeyboardEvent): boolean {
  if (typeof filter === "function") {
    return filter(event);
  }
  const list = Array.isArray(filter) ? filter : [filter];
  // oxlint-disable-next-line typescript/no-unsafe-argument -- Array.isArray narrows the readonly array union to any[]
  return list.some((hotkey) => matchesHotkey(hotkey, event));
}

/**
 * Tracks whether a specific key, hotkey combination, or custom key predicate is currently held down.
 *
 * @category Sensors
 * @param keyFilter - Key name, hotkey combo, array of keys, or predicate function
 * @param options - Target element and `preventDefault` configuration
 * @returns `true` while the matching key is held down, `false` otherwise
 *
 * @example
 * ```tsx
 * const isShiftPressed = useKeyPress('shift');
 * ```
 */
export function useKeyPress(keyFilter: KeyPressFilter, options: UseKeyPressOptions = {}): boolean {
  const { target, preventDefault = false } = options;
  const { value: isPressed, setTrue, setFalse } = useBoolean(false);
  const pressedKeyRef: { current: PressedKey | null } = useRef(null);

  useEventListener(
    "keydown",
    (event: Event) => {
      if (!(event instanceof KeyboardEvent)) {
        return;
      }
      if (matchesKeyFilter(keyFilter, event)) {
        if (preventDefault) {
          event.preventDefault();
        }
        pressedKeyRef.current = { key: event.key.toLowerCase(), code: event.code };
        setTrue();
      }
    },
    target,
  );

  useEventListener(
    "keyup",
    (event: Event) => {
      if (!(event instanceof KeyboardEvent)) {
        return;
      }
      // The released key is compared on its own: modifiers may have changed while it was held,
      // which would make the original combo stop matching and leave the state stuck.
      const pressed = pressedKeyRef.current;
      const isReleasedKey =
        pressed !== null &&
        (event.key.toLowerCase() === pressed.key ||
          (event.code !== "" && event.code === pressed.code));
      if (isReleasedKey || MODIFIER_KEYS.has(event.key)) {
        pressedKeyRef.current = null;
        setFalse();
      }
    },
    target,
  );

  useEventListener("blur", () => {
    pressedKeyRef.current = null;
    setFalse();
  });

  return isPressed;
}

export default useKeyPress;
