"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { useTheme } from "fumadocs-ui/provider/base";

const THEMES = ["light", "dark", "system"] as const;

const subscribe = () => () => {};

// The theme is unknown on the server, so the pressed state is rendered only after hydration
// to avoid a mismatch.
function useMounted() {
  return React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

// The shortcut depends on the platform, which the server cannot know: the empty server snapshot
// renders no hint at all, and the real one appears after hydration.
function getShortcutHint() {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = nav.userAgentData?.platform ?? navigator.platform;
  return /mac|iphone|ipad/i.test(platform) ? "⌘ k" : "ctrl k";
}

function useShortcutHint() {
  return React.useSyncExternalStore(subscribe, getShortcutHint, () => "");
}

export interface DocSidebarToolsProps {
  onAction?: () => void;
}

export function DocSidebarTools({ onAction }: DocSidebarToolsProps) {
  const { enabled, setOpenSearch } = useSearchContext();
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const hint = useShortcutHint();

  return (
    <div data-slot="doc-sidebar-tools" className="shrink-0 border-t border-border">
      {enabled && (
        <button
          type="button"
          onClick={() => {
            // Close the drawer first so two modal layers never stack.
            onAction?.();
            setOpenSearch(true);
          }}
          className="flex h-9 w-full items-center gap-2 border-b border-border px-4 text-left text-ui text-muted-foreground lowercase outline-none select-none pointer-hover:hover:bg-accent pointer-hover:hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          <Search aria-hidden="true" className="size-4 shrink-0" />
          <span className="flex-1">search</span>
          {hint && (
            <kbd className="hidden text-xs font-normal text-muted-foreground pointer-hover:inline">
              {hint}
            </kbd>
          )}
        </button>
      )}
      <div className="flex h-9 items-stretch">
        <span className="flex items-center pr-2 pl-4 text-ui text-muted-foreground lowercase select-none">
          theme
        </span>
        <div
          role="group"
          aria-label="theme"
          className="grid flex-1 grid-cols-3 divide-x divide-border border-l border-border"
        >
          {THEMES.map((value) => {
            const pressed = mounted && theme === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={pressed}
                data-active={pressed ? "" : undefined}
                onClick={() => setTheme(value)}
                className="text-ui text-muted-foreground lowercase outline-none select-none not-data-[active]:pointer-hover:hover:bg-accent not-data-[active]:pointer-hover:hover:text-foreground data-[active]:bg-mark data-[active]:font-semibold data-[active]:text-mark-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                {value}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
