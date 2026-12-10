import type { Dispatch, SetStateAction } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect";
import { useLatest } from "./useLatest";

export interface UseControllableStateOptions<T> {
  /** Controlled state value; when `undefined`, the hook manages state internally */
  value?: T;
  /** Initial state value (or lazy initializer) used in uncontrolled mode */
  defaultValue: T | (() => T);
  /** Callback fired whenever the state value changes */
  onChange?: (value: T) => void;
  /** Equality comparator to skip redundant updates (default: `Object.is`) */
  shouldUpdate?: (prev: T, next: T) => boolean;
}

/**
 * Manages state that can be either controlled externally or uncontrolled with an internal fallback.
 *
 * @category State
 * @param options - Controlled value, default uncontrolled value, and change handler
 * @returns Tuple of `[value, setValue, isControlled]`
 *
 * @example
 * ```tsx
 * const [open, setOpen, isControlled] = useControllableState({
 *   value: props.open,
 *   defaultValue: false,
 *   onChange: props.onOpenChange,
 * });
 * ```
 */
export function useControllableState<T>(
  options: UseControllableStateOptions<T>,
): [value: T, setValue: Dispatch<SetStateAction<T>>, isControlled: boolean] {
  const { value: controlledValue, defaultValue, onChange, shouldUpdate = Object.is } = options;

  const isControlled = controlledValue !== undefined;
  const wasControlledRef: { current: boolean } = useRef(isControlled);

  useEffect(() => {
    if (typeof process !== "undefined" && process.env?.NODE_ENV !== "production") {
      if (wasControlledRef.current !== isControlled) {
        // oxlint-disable-next-line no-console -- development-only warning about switching between controlled and uncontrolled
        console.warn(
          `Warning: useControllableState switched from ${
            wasControlledRef.current ? "controlled" : "uncontrolled"
          } to ${
            isControlled ? "controlled" : "uncontrolled"
          } mode. Components should not switch between controlled and uncontrolled during their lifetime.`,
        );
      }
    }
    wasControlledRef.current = isControlled;
  }, [isControlled]);

  const [uncontrolledValue, setUncontrolledValue] = useState<T>(defaultValue);
  const currentValue = isControlled ? (controlledValue as T) : uncontrolledValue;

  const valueRef: { current: T } = useRef(currentValue);
  useIsomorphicLayoutEffect(() => {
    valueRef.current = currentValue;
  });

  const isControlledRef = useLatest(isControlled);
  const onChangeRef = useLatest(onChange);
  const shouldUpdateRef = useLatest(shouldUpdate);

  const setValue: Dispatch<SetStateAction<T>> = useCallback(
    (nextAction: SetStateAction<T>) => {
      const prev = valueRef.current;
      const next =
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- typeof cannot exclude T from being a function, so the updater branch needs the assertion
        typeof nextAction === "function" ? (nextAction as (prevState: T) => T)(prev) : nextAction;

      if (shouldUpdateRef.current(prev, next)) {
        return;
      }

      if (!isControlledRef.current) {
        valueRef.current = next;
        setUncontrolledValue(next);
      }

      onChangeRef.current?.(next);
    },
    [isControlledRef, onChangeRef, shouldUpdateRef],
  );

  return [currentValue, setValue, isControlled];
}

export default useControllableState;
