import { useCallback, useMemo, useRef } from "react";
import { useControllableState } from "./useControllableState";
import { useEventCallback } from "./useEventCallback";
import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect";

/** Configuration options for `useSelection`. */
export interface UseSelectionOptions<T, TKey = T> {
  /** Extracts a unique key for each item (defaults to identity). */
  getKey?: ((item: T) => TKey) | undefined;
  /** Allow selecting multiple items simultaneously (default: `true`). */
  multiple?: boolean | undefined;
  /** Controlled array of selected keys. */
  value?: ReadonlyArray<TKey> | undefined;
  /** Initial selected keys in uncontrolled mode (default: `[]`). */
  defaultValue?: ReadonlyArray<TKey> | undefined;
  /** Callback fired whenever the selected keys change. */
  onChange?: ((selectedKeys: Array<TKey>) => void) | undefined;
}

/** Selection state and actions returned by `useSelection`. */
export interface UseSelectionReturn<T, TKey = T> {
  /** Array of currently selected item keys. */
  selectedKeys: ReadonlyArray<TKey>;
  /** `Set` of currently selected item keys for O(1) lookups. */
  selectedSet: ReadonlySet<TKey>;
  /** Array of items from `items` whose keys are currently selected. */
  selectedItems: Array<T>;
  /** Returns `true` if `key` is currently selected. */
  isSelected: (key: TKey) => boolean;
  /** Whether every item in `items` is selected. */
  isAllSelected: boolean;
  /** Whether some, but not all, items in `items` are selected. */
  isPartiallySelected: boolean;
  /** Whether zero items in `items` are selected. */
  isNoneSelected: boolean;
  /** Selects the item with the given `key`. */
  select: (key: TKey) => void;
  /** Deselects the item with the given `key`. */
  deselect: (key: TKey) => void;
  /** Toggles selection for the given `key`. */
  toggle: (key: TKey) => void;
  /** Selects all items between `fromKey` and `toKey` inclusive. */
  selectRange: (fromKey: TKey, toKey: TKey) => void;
  /** Selects all items in `items` (when `multiple` is `true`). */
  selectAll: () => void;
  /** Clears all selected keys. */
  clear: () => void;
  /** Selects all items if not all are selected, otherwise clears the selection. */
  toggleAll: () => void;
  /** Replaces the entire selection with `keys`. */
  setSelectedKeys: (keys: Array<TKey>) => void;
}

/**
 * Manages single or multi-item selection state with range selection and bulk toggle helpers.
 *
 * @category State
 * @param items - Collection of selectable items
 * @param options - Key extractor, selection mode, and controlled/uncontrolled options
 * @returns Selected keys/items, status flags, and selection actions
 *
 * @example
 * ```tsx
 * const { isSelected, toggle, toggleAll, isAllSelected } = useSelection(users, {
 *   getKey: (u) => u.id,
 * });
 * ```
 */
export function useSelection<T, TKey = T>(
  items: ReadonlyArray<T>,
  options: UseSelectionOptions<T, TKey> = {},
): UseSelectionReturn<T, TKey> {
  const {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion, quality/no-chained-type-assertions -- the default key is the item itself, which is valid when TKey defaults to T
    getKey = (item: T) => item as unknown as TKey,
    multiple = true,
    value,
    defaultValue = [],
    onChange,
  } = options;

  const controlledKeys = useMemo(() => (value ? [...value] : undefined), [value]);
  const [selectedKeys = [], setControlledKeys] = useControllableState<Array<TKey>>({
    value: controlledKeys,
    defaultValue: () => [...defaultValue],
    onChange,
  });
  // Mirrors the latest keys so several actions in one handler accumulate instead of each
  // one starting from the keys of the last render.
  const latestKeysRef = useRef<Array<TKey>>(selectedKeys);
  useIsomorphicLayoutEffect(() => {
    latestKeysRef.current = selectedKeys;
  });
  const setSelectedKeysState = useEventCallback((next: Array<TKey>) => {
    latestKeysRef.current = next;
    setControlledKeys(next);
  });

  const itemKeys = useMemo(() => items.map((item) => getKey(item)), [items, getKey]);

  const selectedSet = useMemo(() => new Set<TKey>(selectedKeys), [selectedKeys]);

  const selectedItems = useMemo(
    () => items.filter((item) => selectedSet.has(getKey(item))),
    [items, selectedSet, getKey],
  );

  const selectedItemCount = useMemo(
    () => itemKeys.filter((k) => selectedSet.has(k)).length,
    [itemKeys, selectedSet],
  );

  const isAllSelected = itemKeys.length > 0 && selectedItemCount === itemKeys.length;
  const isNoneSelected = selectedItemCount === 0;
  const isPartiallySelected = !isNoneSelected && !isAllSelected;

  const isSelected = useCallback(
    (key: TKey): boolean => {
      return selectedSet.has(key);
    },
    [selectedSet],
  );

  const select = useEventCallback((key: TKey) => {
    const current = latestKeysRef.current;
    if (current.some((k) => Object.is(k, key))) {
      return;
    }
    setSelectedKeysState(multiple ? [...current, key] : [key]);
  });
  const deselect = useEventCallback((key: TKey) => {
    const current = latestKeysRef.current;
    if (!current.some((k) => Object.is(k, key))) {
      return;
    }
    setSelectedKeysState(current.filter((k) => !Object.is(k, key)));
  });
  const toggle = useEventCallback((key: TKey) => {
    if (latestKeysRef.current.some((k) => Object.is(k, key))) {
      deselect(key);
    } else {
      select(key);
    }
  });
  const selectRange = useEventCallback((fromKey: TKey, toKey: TKey) => {
    if (!multiple) {
      select(toKey);
      return;
    }
    const startIndex = itemKeys.findIndex((k) => Object.is(k, fromKey));
    const endIndex = itemKeys.findIndex((k) => Object.is(k, toKey));
    if (startIndex === -1 || endIndex === -1) {
      return;
    }
    const low = Math.min(startIndex, endIndex);
    const high = Math.max(startIndex, endIndex);
    const nextSet = new Set<TKey>(latestKeysRef.current);
    for (const k of itemKeys.slice(low, high + 1)) {
      nextSet.add(k);
    }
    setSelectedKeysState(Array.from(nextSet));
  });
  const selectAll = useEventCallback(() => {
    if (!multiple) {
      return;
    }
    setSelectedKeysState([...itemKeys]);
  });
  const clear = useEventCallback(() => {
    if (latestKeysRef.current.length === 0) {
      return;
    }
    setSelectedKeysState([]);
  });
  const toggleAll = useEventCallback(() => {
    const current = new Set<TKey>(latestKeysRef.current);
    const allSelected = itemKeys.length > 0 && itemKeys.every((k) => current.has(k));
    if (allSelected) {
      clear();
    } else {
      selectAll();
    }
  });
  const setSelectedKeys = useEventCallback((keys: Array<TKey>) => {
    setSelectedKeysState(multiple ? keys : keys.slice(0, 1));
  });

  return {
    selectedKeys,
    selectedSet,
    selectedItems,
    isSelected,
    isAllSelected,
    isPartiallySelected,
    isNoneSelected,
    select,
    deselect,
    toggle,
    selectRange,
    selectAll,
    clear,
    toggleAll,
    setSelectedKeys,
  };
}
