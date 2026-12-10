"use client";

import { Dialog } from "@base-ui/react/dialog";
import type { SortedResult } from "fumadocs-core/search";
import { useDocsSearch, useHighlightQuery } from "fumadocs-core/search/client";
import { fetchClient } from "fumadocs-core/search/client/fetch";
import {
  SearchDialog,
  SearchDialogContent,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogListItem,
  SearchDialogOverlay,
  useSearch,
  type SharedProps,
} from "fumadocs-ui/components/dialog/search";
import {
  createContext,
  use,
  useCallback,
  useMemo,
  type ComponentProps,
  type ReactNode,
} from "react";

import { cn } from "@/lib/cn";
import type { HookGroup } from "@/lib/hook-index";

type BrowseContextValue = {
  items: SortedResult[];
  labels: Record<string, string>;
};

const BrowseContext = createContext<BrowseContextValue>({ items: [], labels: {} });

// The dialog is a client component, but `lib/hook-index` pulls in the
// server-only content source, so the groups are passed down as plain data.
export function DocSearchProvider({
  groups,
  children,
}: {
  groups: HookGroup[];
  children: ReactNode;
}) {
  const value = useMemo<BrowseContextValue>(() => {
    const items: SortedResult[] = [];
    const labels: Record<string, string> = {};
    for (const group of groups) {
      for (const hook of group.hooks) {
        items.push({
          id: `browse:${hook.url}`,
          url: hook.url,
          type: "page",
          content: hook.name,
        });
        labels[hook.url] = group.label;
      }
    }
    return { items, labels };
  }, [groups]);

  return <BrowseContext value={value}>{children}</BrowseContext>;
}

function ResultRow({ item }: { item: SortedResult }) {
  const { query } = useSearch();
  const highlight = useHighlightQuery(query);
  const { labels } = use(BrowseContext);

  if (item.type === "page") {
    const label = labels[item.url];
    return (
      <div ref={highlight} className="flex items-baseline justify-between gap-4">
        <span className="min-w-0 truncate font-bold">{item.content}</span>
        {label ? (
          <span className="shrink-0 text-compact text-muted-foreground lowercase">{label}</span>
        ) : null}
      </div>
    );
  }

  if (item.type === "heading") {
    return (
      <div ref={highlight} className="relative pl-[3ch]">
        <span aria-hidden className="absolute left-0 text-muted-foreground">
          #
        </span>
        {item.content}
      </div>
    );
  }

  return (
    <p ref={highlight} className="line-clamp-2 pl-[3ch] text-muted-foreground">
      {item.content}
    </p>
  );
}

type ItemRendererProps = Parameters<
  NonNullable<ComponentProps<typeof SearchDialogList>["Item"]>
>[0];

// The list invokes this as a plain function, so no hooks here: anything
// stateful lives in `ResultRow`, which is rendered as a real component.
function renderItem(props: ItemRendererProps) {
  const kind: string = props.item.type;
  if (kind === "action" || kind === "table") {
    return <SearchDialogListItem {...props} />;
  }

  const item = props.item as SortedResult;
  return (
    <SearchDialogListItem
      {...props}
      className={cn(
        "rounded-none px-3 py-2",
        item.type === "page" && "not-first:border-t not-first:border-border",
      )}
    >
      <ResultRow item={item} />
    </SearchDialogListItem>
  );
}

function EmptyState({ query }: { query: string }) {
  const trimmed = query.trim();
  return (
    <div className="px-3 py-6 text-center text-compact text-muted-foreground">
      {trimmed ? `no results for "${trimmed}"` : "type to search hooks and docs"}
    </div>
  );
}

function SearchHeader({ isLoading }: { isLoading: boolean }) {
  return (
    <div className="flex h-10 items-stretch">
      <div className="flex min-w-0 flex-1 items-center ring-inset focus-within:ring-2 focus-within:ring-focus">
        <span
          aria-hidden
          className={cn(
            "pr-[1ch] pl-3 font-bold text-muted-foreground",
            isLoading && "motion-safe:animate-pulse",
          )}
        >
          {">"}
        </span>
        <SearchDialogInput
          placeholder="search hooks and docs"
          className="h-full min-w-0 flex-1 bg-transparent p-0 text-base outline-none placeholder:text-muted-foreground pointer-hover:text-ui"
        />
      </div>
      <Dialog.Close className="border-l border-border px-3 text-compact text-muted-foreground lowercase outline-none ring-inset focus-visible:ring-2 focus-visible:ring-focus pointer-hover:hover:bg-accent">
        esc
      </Dialog.Close>
    </div>
  );
}
function Hint({ keys, label }: { keys: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <kbd className="font-bold text-foreground">{keys}</kbd>
      {label}
    </span>
  );
}

export function DocSearchDialog(props: SharedProps) {
  const { search, setSearch, query } = useDocsSearch({ client: fetchClient() });
  const { items: browseItems } = use(BrowseContext);

  // `undefined` (not `null`) lets the list fall back to `defaultItems`, which
  // is what shows the hook browse list while the query is empty.
  const listItems = search.trim() === "" ? undefined : query.data === "empty" ? null : query.data;

  const Empty = useCallback(() => <EmptyState query={search} />, [search]);

  return (
    <SearchDialog search={search} onSearchChange={setSearch} isLoading={query.isLoading} {...props}>
      <SearchDialogOverlay className="bg-background/80 backdrop-blur-none" />
      <SearchDialogContent className="max-w-(--doc-prose-measure) rounded-none border border-border bg-popover text-popover-foreground shadow-none [&_#fd-search-list]:p-0">
        <SearchHeader isLoading={query.isLoading} />
        <SearchDialogList
          items={listItems}
          defaultItems={browseItems.length > 0 ? browseItems : null}
          Empty={Empty}
          Item={renderItem}
          className="border-t border-border data-[empty=true]:border-t-0"
        />
        <div className="hidden h-8 items-center gap-4 border-t border-border px-3 text-compact text-muted-foreground pointer-hover:flex">
          <Hint keys="↑↓" label="navigate" />
          <Hint keys="↵" label="open" />
          <Hint keys="esc" label="close" />
        </div>
      </SearchDialogContent>
    </SearchDialog>
  );
}
