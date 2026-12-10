"use client";

import * as React from "react";
import { CopyButton } from "@/components/ui/copy-button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface PackageManagerCommand {
  id: string;
  label: string;
  group: "standard" | "modern";
  command: string;
  prefix?: string;
  target?: string;
}

export type PackageManagerItem = PackageManagerCommand;

const STORAGE_KEY = "preferred-package-manager";

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getStorageSnapshot(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerSnapshot(): string | null {
  return null;
}

export function HookInstallationCli({
  commands,
  items,
  defaultManager = "pnpm",
}: {
  commands?: PackageManagerCommand[];
  items?: PackageManagerCommand[];
  defaultManager?: string;
}) {
  const list = React.useMemo(() => items ?? commands ?? [], [items, commands]);
  const savedManager = React.useSyncExternalStore(
    subscribeToStorage,
    getStorageSnapshot,
    getServerSnapshot,
  );
  const [fallbackSelected, setFallbackSelected] = React.useState<string | null>(null);

  const selected = React.useMemo(() => {
    if (savedManager && list.some((item) => item.id === savedManager)) {
      return savedManager;
    }
    if (fallbackSelected && list.some((item) => item.id === fallbackSelected)) {
      return fallbackSelected;
    }
    return defaultManager;
  }, [savedManager, fallbackSelected, list, defaultManager]);

  const handleSelect = React.useCallback((value: unknown) => {
    if (typeof value === "string") {
      try {
        window.localStorage.setItem(STORAGE_KEY, value);
        window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY, newValue: value }));
      } catch {
        setFallbackSelected(value);
      }
    }
  }, []);

  const activeItem = list.find((item) => item.id === selected) ?? list[0];
  const activeCommand = activeItem?.command ?? "";
  const lastSpaceIdx = activeCommand.lastIndexOf(" ");
  const prefix =
    activeItem?.prefix ??
    (lastSpaceIdx !== -1 ? activeCommand.slice(0, lastSpaceIdx) : activeCommand);
  const target =
    activeItem?.target ?? (lastSpaceIdx !== -1 ? activeCommand.slice(lastSpaceIdx + 1) : "");

  const getCommand = React.useCallback(() => activeCommand, [activeCommand]);

  const standardItems = React.useMemo(
    () => list.filter((item) => item.group === "standard"),
    [list],
  );
  const modernItems = React.useMemo(() => list.filter((item) => item.group === "modern"), [list]);

  return (
    <div
      data-slot="hook-installation-cli"
      className="not-prose flex h-9 w-full items-stretch overflow-clip rounded-squircle border border-border bg-code text-foreground"
    >
      <span
        aria-hidden="true"
        className="grid shrink-0 place-items-center pl-3 font-mono text-xs text-muted-foreground select-none"
      >
        $
      </span>
      <div
        tabIndex={0}
        role="group"
        aria-label="Install command"
        className="scroll-fade-x scrollbar-none flex min-w-0 flex-1 items-center overflow-x-auto px-2 font-mono text-xs whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <span className="text-muted-foreground select-all">
          {prefix}
          {target ? (
            <>
              {" "}
              <span className="text-foreground">{target}</span>
            </>
          ) : null}
        </span>
      </div>
      <div className="flex shrink-0 items-center border-l border-border bg-code-header px-2">
        <Select value={selected} onValueChange={handleSelect}>
          <SelectTrigger
            size="compact"
            variant="bordered"
            aria-label="Select package manager"
            className="h-6 w-auto min-w-18 gap-1.5 px-2.5 font-mono text-xs"
          >
            <SelectValue>{activeItem?.label ?? selected}</SelectValue>
          </SelectTrigger>
          <SelectContent align="end" sideOffset={6} className="min-w-35">
            {standardItems.length > 0 && (
              <SelectGroup>
                <SelectGroupLabel>package managers</SelectGroupLabel>
                {standardItems.map((item) => (
                  <SelectItem key={item.id} value={item.id} className="font-mono text-xs">
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            )}
            {standardItems.length > 0 && modernItems.length > 0 && <SelectSeparator />}
            {modernItems.length > 0 && (
              <SelectGroup>
                <SelectGroupLabel>runtimes &amp; universal</SelectGroupLabel>
                {modernItems.map((item) => (
                  <SelectItem key={item.id} value={item.id} className="font-mono text-xs">
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            )}
          </SelectContent>
        </Select>
      </div>
      <CopyButton label="command" getText={getCommand} className="border-l border-border" />
    </div>
  );
}
