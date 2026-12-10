"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useDocsSearch } from "fumadocs-core/search/client";
import { fetchClient } from "fumadocs-core/search/client/fetch";
import { SearchDialog, SearchDialogList, useSearch } from "fumadocs-ui/components/dialog/search";
import type { SharedProps } from "fumadocs-ui/components/dialog/search";
import { SearchIcon } from "lucide-react";
import { useMemo, useSyncExternalStore } from "react";

function Empty() {
  return (
    <div role="status" className="px-3 py-12 text-center text-muted-foreground">
      no results
    </div>
  );
}

function SearchHeader() {
  const { search, onSearchChange, onOpenChange, isLoading, getActive, subscribeActive } =
    useSearch();
  const active = useSyncExternalStore(subscribeActive, getActive, getActive);

  return (
    <div className="flex h-11 items-center gap-3 border-b border-border px-3">
      <SearchIcon
        aria-hidden
        className={
          isLoading
            ? "size-4 shrink-0 text-muted-foreground motion-safe:animate-pulse"
            : "size-4 shrink-0 text-muted-foreground"
        }
      />
      {/* The list listens for the arrow keys and Enter on the popup; the input only has to expose the active option. */}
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
        className="h-full w-0 flex-1 bg-transparent text-ui placeholder:text-muted-foreground focus-visible:outline-none"
      />
      <button
        type="button"
        aria-label="close search"
        onClick={() => onOpenChange(false)}
        className="h-7 shrink-0 border border-border px-2 text-2xs lowercase text-muted-foreground hover:bg-accent focus-visible:border-border-focus focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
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

  return (
    <SearchDialog {...search} {...props}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-background/80 transition-opacity duration-150 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 motion-reduce:transition-none" />
        {/* The id is how the list finds the element to attach its keyboard handler to. */}
        <Dialog.Popup
          id="fd-search-dialog-content"
          aria-describedby={undefined}
          className="fixed top-4 left-1/2 z-50 w-[calc(100%-1rem)] max-w-[72ch] -translate-x-1/2 overflow-hidden rounded-squircle border border-border bg-background outline-none transition-opacity duration-150 has-[input:focus-visible]:border-border-focus data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 motion-reduce:transition-none md:top-[15vh]"
        >
          <Dialog.Title className="sr-only">search</Dialog.Title>
          <SearchHeader />
          <SearchDialogList Empty={Empty} className="motion-reduce:transition-none" />
          <div className="flex items-center gap-4 bg-muted px-3 py-2 text-2xs text-muted-foreground">
            <span>↑↓ select</span>
            <span>enter open</span>
            <span>esc close</span>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </SearchDialog>
  );
}
