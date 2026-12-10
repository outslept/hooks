"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import { Menu, X } from "lucide-react";
import { DocSidebarTools } from "@/components/doc-sidebar-tools";
import type { HookGroup } from "@/lib/hook-index";

const rowClass = [
  "flex h-8 items-center truncate px-2 text-ui outline-none select-none",
  "not-data-[active]:pointer-hover:hover:bg-accent",
  "data-[active]:bg-mark data-[active]:font-semibold data-[active]:text-mark-foreground",
  "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
].join(" ");

const iconButtonClass = [
  "grid size-9 place-items-center text-muted-foreground outline-none select-none",
  "pointer-hover:hover:bg-accent pointer-hover:hover:text-foreground",
  "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
].join(" ");

// Scrolls only the list itself: scrollIntoView would also move the page.
function centerInList(node: HTMLElement | null) {
  const list = node?.closest<HTMLElement>("[data-nav-scroll]");
  if (!node || !list) return;
  list.scrollTop = node.offsetTop - (list.clientHeight - node.offsetHeight) / 2;
}

interface SidebarPanelProps {
  groups: HookGroup[];
  onNavigate?: () => void;
}

function SidebarPanel({ groups, onNavigate }: SidebarPanelProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = React.useState("");

  const total = React.useMemo(
    () => groups.reduce((sum, group) => sum + group.hooks.length, 0),
    [groups],
  );

  const needle = query.trim().toLowerCase();
  const visible = React.useMemo(() => {
    if (!needle) return groups;
    return groups
      .map((group) => ({
        ...group,
        hooks: group.hooks.filter((hook) => hook.name.toLowerCase().includes(needle)),
      }))
      .filter((group) => group.hooks.length > 0);
  }, [groups, needle]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-12 shrink-0 items-baseline gap-2 px-4 pt-3.5">
        <Link
          href="/"
          onClick={onNavigate}
          className="font-bold lowercase outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          ohooks
        </Link>
        <span className="text-xs text-muted-foreground">{total}</span>
      </div>

      <div className="shrink-0 border-b border-border px-2 pb-2">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
            const first = visible[0]?.hooks[0];
            if (!first) return;
            router.push(first.url);
            onNavigate?.();
          }}
          placeholder="filter hooks"
          aria-label="Filter hooks"
          autoComplete="off"
          spellCheck={false}
          className="h-9 w-full border border-border bg-background px-3 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-border-focus focus-visible:ring-2 focus-visible:ring-ring pointer-hover:text-ui"
        />
      </div>

      <nav
        aria-label="hooks"
        data-nav-scroll=""
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-2"
      >
        {visible.length === 0 ? (
          <p className="px-2 py-3 text-muted-foreground">{`no hooks match "${query}"`}</p>
        ) : (
          visible.map((group, index) => (
            <div key={`${group.label}-${index}`} className="pb-3 last:pb-0">
              {group.label && (
                <h3 className="px-2 py-1.5 text-2xs font-bold text-muted-foreground lowercase">
                  {group.label}
                </h3>
              )}
              <ul>
                {group.hooks.map((hook) => {
                  const active = hook.url === pathname;
                  return (
                    <li key={hook.url}>
                      <Link
                        href={hook.url}
                        ref={active ? centerInList : undefined}
                        aria-current={active ? "page" : undefined}
                        data-active={active ? "" : undefined}
                        onClick={onNavigate}
                        className={rowClass}
                      >
                        {hook.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </nav>
      <DocSidebarTools onAction={onNavigate} />
    </div>
  );
}

export interface DocSidebarProps {
  groups: HookGroup[];
}

export function DocSidebar({ groups }: DocSidebarProps) {
  const [open, setOpen] = React.useState(false);
  const close = React.useCallback(() => setOpen(false), []);

  return (
    <>
      <header
        data-slot="doc-topbar"
        className="sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between border-b border-border bg-background px-4 lg:hidden"
      >
        <Link
          href="/"
          className="font-bold lowercase outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          ohooks
        </Link>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger className="inline-flex h-8 items-center gap-2 border border-border px-2.5 text-ui text-muted-foreground lowercase outline-none select-none pointer-hover:hover:bg-accent pointer-hover:hover:text-foreground data-[popup-open]:bg-accent data-[popup-open]:text-foreground focus-visible:border-border-focus focus-visible:ring-2 focus-visible:ring-ring">
            <Menu aria-hidden="true" className="size-4" />
            hooks
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Backdrop className="fixed inset-0 z-40 bg-background/80 transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none" />
            <Dialog.Popup className="fixed inset-y-0 left-0 z-50 flex w-[min(85vw,34ch)] flex-col border-r border-border bg-popover text-popover-foreground outline-none transition-transform duration-200 data-[ending-style]:-translate-x-full data-[starting-style]:-translate-x-full motion-reduce:transition-none">
              <Dialog.Title className="sr-only">hooks</Dialog.Title>
              <Dialog.Close
                aria-label="Close hooks"
                className={`${iconButtonClass} absolute top-1.5 right-2 z-10`}
              >
                <X aria-hidden="true" className="size-4" />
              </Dialog.Close>
              <SidebarPanel groups={groups} onNavigate={close} />
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      </header>

      <aside
        data-slot="doc-sidebar"
        className="sticky top-0 hidden h-dvh w-[30ch] shrink-0 flex-col self-start border-r border-border lg:flex"
      >
        <SidebarPanel groups={groups} />
      </aside>
    </>
  );
}
