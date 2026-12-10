"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import { ArrowUpRight, ChevronRight, Menu, X } from "lucide-react";
import { DocSidebarTools } from "@/components/doc-sidebar-tools";
import { Logo } from "@/components/logo";
import type { HookGroup } from "@/lib/hook-index";

export interface GuideLink {
  label: string;
  href: string;
  external?: boolean;
}

// Hook rows and guide rows share one indent so names line up under the group label,
// right after the two-digit number and its gap.
const rowClass = [
  "flex h-8 items-center gap-2 pr-4 pl-[calc(1rem+3ch)] text-ui outline-none select-none",
  "not-data-[active]:pointer-hover:hover:bg-accent",
  "data-[active]:bg-mark data-[active]:font-semibold data-[active]:text-mark-foreground",
  "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
].join(" ");

const headerClass = "flex h-9 w-full items-center px-4 text-left font-bold lowercase select-none";

const iconButtonClass = [
  "grid size-9 place-items-center text-muted-foreground outline-none select-none",
  "pointer-hover:hover:bg-accent pointer-hover:hover:text-foreground",
  "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
].join(" ");

// Scrolls only the list itself: scrollIntoView would also move the page.
function centerInList(node: HTMLElement | null) {
  const list = node?.closest<HTMLElement>("[data-nav-scroll]");
  if (!node || !list) {
    return;
  }
  list.scrollTop = node.offsetTop - (list.clientHeight - node.offsetHeight) / 2;
}

const subscribeNothing = () => () => {};

// False during server render and hydration, true on every client render after that. A layout
// effect keyed on it therefore runs only once the stored sidebar state has been applied.
function useHydrated() {
  return React.useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
}

const COLLAPSED_KEY = "ohooks:nav-collapsed";
// The storage event does not fire in the document that wrote the value, so the desktop sidebar
// and the drawer are kept in sync through an event of our own.
const COLLAPSED_EVENT = "ohooks:nav-collapsed";

function readCollapsedRaw() {
  try {
    return localStorage.getItem(COLLAPSED_KEY) ?? "";
  } catch {
    return "";
  }
}

function parseCollapsed(raw: string): Set<string> {
  try {
    const value: unknown = JSON.parse(raw || "[]");
    return new Set(
      Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [],
    );
  } catch {
    return new Set();
  }
}

function subscribeCollapsed(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(COLLAPSED_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(COLLAPSED_EVENT, onChange);
  };
}

// The server snapshot is empty, so every group renders expanded until hydration has read the
// stored state; that keeps the markup identical on both sides.
function useCollapsedGroups() {
  const raw = React.useSyncExternalStore(subscribeCollapsed, readCollapsedRaw, () => "");
  const collapsed = React.useMemo(() => parseCollapsed(raw), [raw]);

  const toggle = React.useCallback((label: string) => {
    const next = parseCollapsed(readCollapsedRaw());
    if (next.has(label)) {
      next.delete(label);
    } else {
      next.add(label);
    }
    try {
      localStorage.setItem(COLLAPSED_KEY, JSON.stringify([...next]));
    } catch {
      // Storage can be blocked (private mode, policy); the group then simply does not toggle.
    }
    window.dispatchEvent(new Event(COLLAPSED_EVENT));
  }, []);

  return { collapsed, toggle };
}

interface GroupSectionProps {
  group: HookGroup;
  number: string;
  pathname: string;
  open: boolean;
  // The group holding the current page stays open, otherwise the page would vanish from view.
  locked: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
}

function GroupSection({
  group,
  number,
  pathname,
  open,
  locked,
  onToggle,
  onNavigate,
}: GroupSectionProps) {
  const listId = React.useId();

  const list = (
    <ul id={listId} hidden={!open}>
      {group.hooks.map((hook) => {
        const active = hook.url === pathname;
        return (
          <li key={hook.url}>
            <Link
              href={hook.url}
              aria-current={active ? "page" : undefined}
              data-active={active ? "" : undefined}
              onClick={onNavigate}
              className={rowClass}
            >
              <span className="truncate">{hook.name}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );

  if (!group.label) {
    return <div className="border-b border-border last:border-b-0">{list}</div>;
  }

  const content = (
    <>
      <span className="w-[3ch] shrink-0 font-normal text-muted-foreground tabular-nums">
        {number}
      </span>
      <span className="min-w-0 flex-1 truncate">{group.label}</span>
      <span className="ml-2 text-xs font-normal text-muted-foreground tabular-nums">
        {group.hooks.length}
      </span>
      <ChevronRight
        aria-hidden="true"
        className={`ml-2 size-3.5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none ${open ? "rotate-90" : ""} ${locked ? "invisible" : ""}`}
      />
    </>
  );

  return (
    <div className="border-b border-border last:border-b-0">
      <h3>
        {locked ? (
          <div className={headerClass}>{content}</div>
        ) : (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={onToggle}
            className={`${headerClass} outline-none pointer-hover:hover:bg-accent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring`}
          >
            {content}
          </button>
        )}
      </h3>
      {list}
    </div>
  );
}

interface SidebarPanelProps {
  groups: Array<HookGroup>;
  guide: Array<GuideLink>;
  onNavigate?: () => void;
}

function SidebarPanel({ groups, guide, onNavigate }: SidebarPanelProps) {
  const pathname = usePathname();
  const { collapsed, toggle } = useCollapsedGroups();
  const hydrated = useHydrated();
  const navRef = React.useRef<HTMLElement>(null);

  // The first render shows every group expanded, so the active row's offset is final only after
  // the stored collapsed state is applied. Keyed on navigation, not on toggles: collapsing a
  // group must not move the list under the pointer.
  React.useLayoutEffect(() => {
    if (!hydrated) {
      return;
    }
    centerInList(navRef.current?.querySelector<HTMLElement>('[aria-current="page"]') ?? null);
  }, [hydrated, pathname]);
  const total = React.useMemo(
    () => groups.reduce((sum, group) => sum + group.hooks.length, 0),
    [groups],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="inline-flex items-center gap-2 font-bold lowercase outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Logo className="size-4 shrink-0" />
          ohooks
        </Link>
        <span className="text-xs text-muted-foreground">{total}</span>
      </div>

      <nav
        aria-label="documentation"
        ref={navRef}
        data-nav-scroll=""
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <div className="border-b border-border">
          <h3 className={headerClass}>
            <span className="w-[3ch] shrink-0 font-normal text-muted-foreground tabular-nums">
              00
            </span>
            <span className="min-w-0 flex-1 truncate">guide</span>
          </h3>
          <ul>
            {guide.map((link) => {
              const active = !link.external && link.href === pathname;
              const label = <span className="truncate">{link.label}</span>;

              return (
                <li key={link.href}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className={`${rowClass} justify-between`}
                    >
                      {label}
                      <ArrowUpRight
                        aria-hidden="true"
                        className="size-3.5 shrink-0 text-muted-foreground"
                      />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ) : link.href.endsWith(".txt") ? (
                    // A route handler, not a page: a plain anchor avoids prefetching it as one.
                    <a href={link.href} className={rowClass}>
                      {label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      data-active={active ? "" : undefined}
                      onClick={onNavigate}
                      className={rowClass}
                    >
                      {label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {groups.map((group, index) => {
          const locked = group.hooks.some((hook) => hook.url === pathname);
          return (
            <GroupSection
              key={`${group.label}-${index}`}
              group={group}
              number={String(index + 1).padStart(2, "0")}
              pathname={pathname}
              open={locked || !collapsed.has(group.label)}
              locked={locked}
              onToggle={() => toggle(group.label)}
              onNavigate={onNavigate}
            />
          );
        })}
      </nav>

      <DocSidebarTools onAction={onNavigate} />
    </div>
  );
}

export interface DocSidebarProps {
  groups: Array<HookGroup>;
  guide: Array<GuideLink>;
}

export function DocSidebar({ groups, guide }: DocSidebarProps) {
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
          className="inline-flex items-center gap-2 font-bold lowercase outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Logo className="size-4 shrink-0" />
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
              <SidebarPanel groups={groups} guide={guide} onNavigate={close} />
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      </header>

      <aside
        data-slot="doc-sidebar"
        className="sticky top-0 hidden h-dvh w-[30ch] shrink-0 flex-col self-start border-r border-border lg:flex"
      >
        <SidebarPanel groups={groups} guide={guide} />
      </aside>
    </>
  );
}
