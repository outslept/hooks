"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import type { SortedResult } from "fumadocs-core/search";
import { useDocsSearch, useHighlightQuery } from "fumadocs-core/search/client";
import { fetchClient } from "fumadocs-core/search/client/fetch";
import { cn } from "@/lib/cn";
import type { HookGroup } from "@/lib/hook-index";

interface BrowseValue {
  items: Array<SortedResult>;
  groupByUrl: ReadonlyMap<string, string>;
}

const EMPTY_BROWSE: BrowseValue = { items: [], groupByUrl: new Map() };

// The dialog is mounted by Fumadocs' search provider with a fixed set of props, so the list of
// hooks it shows for an empty query travels through context instead.
const BrowseContext = React.createContext<BrowseValue>(EMPTY_BROWSE);

export function DocSearchProvider({
  groups,
  children,
}: {
  groups: Array<HookGroup>;
  children: React.ReactNode;
}) {
  const value = React.useMemo<BrowseValue>(() => {
    const items: Array<SortedResult> = [];
    const groupByUrl = new Map<string, string>();
    for (const group of groups) {
      for (const hook of group.hooks) {
        items.push({ id: `browse:${hook.url}`, url: hook.url, type: "page", content: hook.name });
        if (group.label) {
          groupByUrl.set(hook.url, group.label);
        }
      }
    }
    return { items, groupByUrl };
  }, [groups]);

  return <BrowseContext value={value}>{children}</BrowseContext>;
}

const mutedClass = "text-muted-foreground group-data-[active]:text-mark-foreground";

interface ResultRowProps {
  item: SortedResult;
  id: string;
  active: boolean;
  query: string;
  group?: string;
  onActivate: () => void;
  onSelect: () => void;
}

// A component rather than a render function: every row owns a highlight ref.
function ResultRow({ item, id, active, query, group, onActivate, onSelect }: ResultRowProps) {
  const highlight = useHighlightQuery(query);

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- keyboard input is handled by the combobox input via aria-activedescendant; options are never focused
    <div
      id={id}
      role="option"
      tabIndex={-1}
      aria-selected={active}
      data-active={active ? "" : undefined}
      // Focus stays in the input: pressing a row must not blur the combobox.
      onMouseDown={(event) => event.preventDefault()}
      // Scrolling the list under a still pointer fires synthetic moves; only real movement may
      // take the selection away from the keyboard.
      onPointerMove={(event) => {
        if (event.movementX !== 0 || event.movementY !== 0) {
          onActivate();
        }
      }}
      onClick={onSelect}
      className={cn(
        "group flex shrink-0 cursor-default flex-col px-3 py-2 text-ui select-none",
        "data-[active]:bg-mark data-[active]:font-semibold data-[active]:text-mark-foreground",
        item.type === "page" && "not-first:border-t not-first:border-border",
      )}
    >
      {item.type === "page" ? (
        <div className="flex items-baseline gap-3">
          <span ref={highlight} className="min-w-0 flex-1 truncate font-semibold">
            {item.content}
          </span>
          {group ? (
            <span className={cn("shrink-0 text-xs font-normal lowercase", mutedClass)}>
              {group}
            </span>
          ) : null}
        </div>
      ) : item.type === "heading" ? (
        <div className="flex min-w-0 gap-[1ch] pl-[2ch]">
          <span aria-hidden="true" className={cn("shrink-0", mutedClass)}>
            #
          </span>
          <span ref={highlight} className="min-w-0 truncate">
            {item.content}
          </span>
        </div>
      ) : (
        <p ref={highlight} className={cn("line-clamp-2 pl-[4ch] font-normal", mutedClass)}>
          {item.content}
        </p>
      )}
    </div>
  );
}

// Scrolls the list itself only; the dialog is fixed, but this keeps the rule used in the sidebar.
function revealOption(list: HTMLElement, option: HTMLElement) {
  const top = option.offsetTop;
  const bottom = top + option.offsetHeight;
  if (top < list.scrollTop) {
    list.scrollTop = top;
  } else if (bottom > list.scrollTop + list.clientHeight) {
    list.scrollTop = bottom - list.clientHeight;
  }
}

interface DocSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DocSearchDialog({ open, onOpenChange }: DocSearchDialogProps) {
  const router = useRouter();
  const { items: browse, groupByUrl } = React.useContext(BrowseContext);
  const client = React.useMemo(() => fetchClient(), []);
  const { search, setSearch, query } = useDocsSearch({ client });

  const listId = React.useId();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = React.useState(0);

  const trimmed = search.trim();
  const found = Array.isArray(query.data) ? query.data : null;
  const items = trimmed === "" ? browse : (found ?? []);
  // Results arrive asynchronously and the list can shrink under the stored index.
  const current = items.length === 0 ? -1 : Math.min(active, items.length - 1);
  const optionId = (index: number) => `${listId}-${index}`;

  let status: React.ReactNode;
  if (trimmed === "") {
    status = `${browse.length} hooks`;
  } else if (found === null && query.error) {
    status = "search failed";
  } else if (found === null && query.data !== "empty") {
    status = "searching…";
  } else if (items.length === 0) {
    status = (
      <>
        no results for <span className="normal-case">{trimmed}</span>
      </>
    );
  } else {
    status = `${items.length} ${items.length === 1 ? "result" : "results"}`;
  }

  const select = (item: SortedResult) => {
    router.push(item.url);
    onOpenChange(false);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) {
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (items.length === 0) {
        return;
      }
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next = (current + step + items.length) % items.length;
      setActive(next);
      const option = document.getElementById(optionId(next));
      if (listRef.current && option) {
        revealOption(listRef.current, option);
      }
    } else if (event.key === "Enter") {
      const item = items[current];
      if (!item) {
        return;
      }
      event.preventDefault();
      select(item);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-background/80 transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup
          initialFocus={inputRef}
          className="fixed top-4 left-1/2 z-50 flex w-[calc(100%-1rem)] max-w-(--doc-prose-measure) -translate-x-1/2 flex-col border border-border bg-popover text-popover-foreground outline-none transition-opacity duration-100 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none md:top-[12vh]"
        >
          <Dialog.Title className="sr-only">Search</Dialog.Title>

          <div className="flex h-10 shrink-0 items-stretch border-b border-border">
            <div className="flex min-w-0 flex-1 items-center gap-2 px-3 focus-within:ring-2 focus-within:ring-inset focus-within:ring-focus">
              <span aria-hidden="true" className="text-muted-foreground select-none">
                &gt;
              </span>
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-label="Search hooks"
                aria-autocomplete="list"
                aria-expanded={items.length > 0}
                aria-controls={items.length > 0 ? listId : undefined}
                aria-activedescendant={current >= 0 ? optionId(current) : undefined}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="go"
                placeholder="search hooks"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setActive(0);
                  if (listRef.current) {
                    listRef.current.scrollTop = 0;
                  }
                }}
                onKeyDown={onKeyDown}
                // 16px on touch: smaller text makes iOS zoom the page on focus.
                className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-ui"
              />
            </div>
            <Dialog.Close
              aria-label="Close search"
              className="border-l border-border px-3 text-xs text-muted-foreground lowercase outline-none select-none pointer-hover:hover:bg-accent pointer-hover:hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus"
            >
              esc
            </Dialog.Close>
          </div>

          <p
            role="status"
            className={cn(
              "flex h-8 shrink-0 items-center px-3 text-xs text-muted-foreground lowercase",
              items.length > 0 && "border-b border-border",
            )}
          >
            <span className="truncate">{status}</span>
          </p>

          {items.length > 0 ? (
            <div
              ref={listRef}
              id={listId}
              role="listbox"
              aria-label="Search results"
              data-slot="search-list"
              className="relative flex max-h-[min(28rem,calc(100dvh-10rem))] min-h-0 flex-col overflow-y-auto overscroll-contain"
            >
              {items.map((item, index) => (
                <ResultRow
                  key={item.id}
                  item={item}
                  id={optionId(index)}
                  active={index === current}
                  query={trimmed}
                  group={item.type === "page" ? groupByUrl.get(item.url) : undefined}
                  onActivate={() => setActive(index)}
                  onSelect={() => select(item)}
                />
              ))}
            </div>
          ) : null}

          <div
            aria-hidden="true"
            className="hidden h-8 shrink-0 items-center gap-4 border-t border-border px-3 text-xs text-muted-foreground lowercase select-none pointer-hover:flex"
          >
            <span>↑↓ navigate</span>
            <span>↵ open</span>
            <span>esc close</span>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
