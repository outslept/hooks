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

export interface DocSidebarToolsProps {
  onAction?: () => void;
}

export function DocSidebarTools({ onAction }: DocSidebarToolsProps) {
  const { enabled, setOpenSearch } = useSearchContext();
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();

  return (
    <div
      data-slot="doc-sidebar-tools"
      className="flex shrink-0 flex-col gap-2 border-t border-border p-2"
    >
      {enabled && (
        <button
          type="button"
          onClick={() => {
            // Close the drawer first so two modal layers never stack.
            onAction?.();
            setOpenSearch(true);
          }}
          className="flex h-9 w-full items-center gap-2 border border-border px-3 text-ui text-muted-foreground lowercase outline-none select-none pointer-hover:hover:bg-accent pointer-hover:hover:text-foreground focus-visible:border-border-focus focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Search aria-hidden="true" className="size-4" />
          search
        </button>
      )}

      <div
        role="group"
        aria-label="theme"
        className="grid grid-cols-3 divide-x divide-border border border-border"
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
              className="h-8 text-ui text-muted-foreground lowercase outline-none select-none not-data-[active]:pointer-hover:hover:bg-accent not-data-[active]:pointer-hover:hover:text-foreground data-[active]:bg-mark data-[active]:font-semibold data-[active]:text-mark-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              {value}
            </button>
          );
        })}
      </div>
    </div>
  );
}
