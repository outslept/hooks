import { useEffect } from "react";
import type { EventListenerTarget } from "./useEventListener";
import { useLatest } from "./useLatest";
import { resolveTargetElement } from "@/lib/event-target";

export interface UseMutationObserverOptions extends MutationObserverInit {
  /** Whether the mutation observer is active (default: `true`) */
  enabled?: boolean;
}

const DEFAULT_OPTIONS: MutationObserverInit = {
  attributes: true,
  childList: true,
  subtree: false,
};

/**
 * Observes DOM tree, attribute, or character data mutations on a target node using `MutationObserver`.
 *
 * @category DOM
 * @param target - Target DOM node or React ref to observe
 * @param callback - `MutationCallback` invoked when observed mutations occur
 * @param options - Standard `MutationObserverInit` options and `enabled` flag
 *
 * @example
 * ```tsx
 * useMutationObserver(containerRef, (mutations) => {
 *   console.log('DOM mutated:', mutations);
 * }, { childList: true, subtree: true });
 * ```
 */
export function useMutationObserver(
  target: EventListenerTarget<Node>,
  callback: MutationCallback,
  options: UseMutationObserverOptions = DEFAULT_OPTIONS,
): void {
  const {
    enabled = true,
    attributes,
    attributeFilter,
    attributeOldValue,
    characterData,
    characterDataOldValue,
    childList,
    subtree,
  } = options;

  const callbackRef = useLatest(callback);
  const attributeFilterRef = useLatest(attributeFilter);
  const attributeFilterKey = attributeFilter ? attributeFilter.join(",") : "";

  useEffect(() => {
    if (!enabled || typeof MutationObserver === "undefined") {
      return;
    }

    const targetNode = resolveTargetElement(target);
    if (!targetNode) {
      return;
    }

    const currentAttributeFilter = attributeFilterRef.current;

    const hasImplicitAttributes =
      currentAttributeFilter !== undefined || attributeOldValue === true;
    const hasImplicitCharacterData = characterDataOldValue === true;

    const resolvedAttributes = attributes ?? (hasImplicitAttributes ? true : undefined);
    const resolvedCharacterData = characterData ?? (hasImplicitCharacterData ? true : undefined);

    // observe() throws when no mutation type is selected, so fall back to attributes and child nodes.
    const isUnconfigured =
      resolvedAttributes === undefined &&
      childList === undefined &&
      resolvedCharacterData === undefined;
    const observeAttributes = isUnconfigured ? true : resolvedAttributes;
    const observeChildList = isUnconfigured ? true : childList;
    if (!observeAttributes && !observeChildList && !resolvedCharacterData) {
      return;
    }

    const observer = new MutationObserver((mutations, obs) => {
      callbackRef.current(mutations, obs);
    });

    const init: MutationObserverInit = {};
    if (observeAttributes !== undefined) {
      init.attributes = observeAttributes;
    }
    if (currentAttributeFilter !== undefined) {
      init.attributeFilter = currentAttributeFilter;
    }
    if (attributeOldValue !== undefined) {
      init.attributeOldValue = attributeOldValue;
    }
    if (resolvedCharacterData !== undefined) {
      init.characterData = resolvedCharacterData;
    }
    if (characterDataOldValue !== undefined) {
      init.characterDataOldValue = characterDataOldValue;
    }
    if (observeChildList !== undefined) {
      init.childList = observeChildList;
    }
    if (subtree !== undefined) {
      init.subtree = subtree;
    }

    observer.observe(targetNode, init);

    return () => {
      observer.disconnect();
    };
  }, [
    target,
    enabled,
    attributes,
    attributeFilterKey,
    attributeFilterRef,
    attributeOldValue,
    characterData,
    characterDataOldValue,
    childList,
    subtree,
    callbackRef,
  ]);
}

export default useMutationObserver;
