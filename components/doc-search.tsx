"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useDocsSearch } from "fumadocs-core/search/client";
import { fetchClient } from "fumadocs-core/search/client/fetch";
import { SearchDialog, SearchDialogList, useSearch } from "fumadocs-ui/components/dialog/search";
import type { SharedProps } from "fumadocs-ui/components/dialog/search";
import { useCallback, useMemo, useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";

function EmptyState({ query }: { query: string }) {
  const trimmed = query.trim();

  return (
    <div role="status" className="px-3 py-10 text-center wrap-break-word text-muted-foreground">
      {trimmed ? `no results for "${trimmed}"` : "type to search hooks and docs"}
    </div>
  );
}

function SearchHeader() {
  const { search, onSearchChange, onOpenChange, isLoading, getActive, subscribeActive } =
    useSearch();
  const active = useSyncExternalStore(subscribeActive, getActive, getActive);

  return (
    <div className="flex h-11 items-stretch">
      <span
        aria-hidden="true"
        className={cn(
          "grid shrink-0 place-items-center pl-3 font-bold text-muted-foreground select-none",
          isLoading && "motion-safe:animate-pulse",
        )}
      >
        &gt;
      </span>
      {/* The list listens for the arrow keys and Enter on the popup; the input only has to expose the active option. */}
      {/* 16px on touch keeps iOS Safari from zooming the page when the field is focused. */}
      <input
        role="combobox"
        aria-expanded={active !== null}
        aria-activedescendant={active !== null ? `fd-search-option-${active}` : undefined}
        aria-label="search hooks"
        aria-autocomplete="list"
        aria-controls="fd-search-list"
        autoComplete="off"
        spellCheck={false}
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="search hooks and docs"
        className="h-full w-0 flex-1 bg-transparent px-2 text-base placeholder:text-muted-foreground focus-visible:outline-none pointer-hover:text-ui"
      />
      <button
        type="button"
        aria-label="close search"
        onClick={() => onOpenChange(false)}
        className="shrink-0 border-l border-border px-3 text-2xs lowercase text-muted-foreground outline-none pointer-hover:hover:bg-accent pointer-hover:hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        esc
      </button>
    </div>
  );
}

export function DocSearchDialog(props: SharedProps) {
  // One client for the lifetime of the dialog keeps its response cache between keystrokes.
  const client = useMemo(() => fetchClient(), []);
  const search = useDocsSearch({ client });
  const query = search.search;

  // The query reaches the empty state through a closure: the list decides how it calls `Empty`,
  // so the component itself must not depend on hooks.
  const Empty = useCallback(() => <EmptyState query={query} />, [query]);

  return (
    <SearchDialog {...search} {...props}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-background/80 transition-opacity duration-150 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 motion-reduce:transition-none" />
        {/* The id is how the list finds the element to attach its keyboard handler to. */}
        <Dialog.Popup
          id="fd-search-dialog-content"
          aria-describedby={undefined}
          className="fixed top-4 left-1/2 z-50 w-[calc(100%-1rem)] max-w-(--doc-prose-measure) -translate-x-1/2 overflow-hidden rounded-squircle border border-border bg-background outline-none transition-opacity duration-150 has-[input:focus-visible]:border-border-focus data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 motion-reduce:transition-none md:top-[15vh]"
        >
          <Dialog.Title className="sr-only">search</Dialog.Title>
          <SearchHeader />
          <SearchDialogList
            Empty={Empty}
            className="border-t border-border empty:border-t-0 motion-reduce:transition-none"
          />
          {/* Keyboard hints mean nothing on touch screens, where the esc button is enough. */}
          <div className="hidden items-center gap-4 border-t border-border bg-muted px-3 py-2 text-2xs text-muted-foreground pointer-hover:flex">
            <span>
              <kbd className="font-bold text-foreground">↑↓</kbd> navigate
            </span>
            <span>
              <kbd className="font-bold text-foreground">↵</kbd> open
            </span>
            <span>
              <kbd className="font-bold text-foreground">esc</kbd> close
            </span>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </SearchDialog>
  );
}
