"use client";
import { useState, useSyncExternalStore } from "react";
import { MinusIcon, PlusIcon, RotateCcwIcon } from "lucide-react";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { DemoLabel, DemoPanel, DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

function TitleUpdater({ title }: { title: string }) {
  useDocumentTitle(title, { restoreOnUnmount: true });
  return null;
}

const MOUNT_MODES: Array<DemoSegmentedOption<boolean>> = [
  { id: "mounted", label: "mounted", value: true },
  { id: "unmounted", label: "unmounted", value: false },
];

function subscribeToDocumentTitle(callback: () => void) {
  if (typeof document === "undefined") {
    return () => {};
  }
  const target = document.querySelector("title") ?? document.head;
  if (!target) {
    return () => {};
  }
  const observer = new MutationObserver(callback);
  observer.observe(target, {
    subtree: true,
    childList: true,
    characterData: true,
  });
  return () => observer.disconnect();
}

function getDocumentTitleSnapshot(): string {
  return typeof document !== "undefined" ? document.title : "";
}

function getServerDocumentTitleSnapshot(): string {
  return "";
}

export default function UseDocumentTitleDemo() {
  const [unread, setUnread] = useState(3);
  const [isMounted, setIsMounted] = useState(true);

  const targetTitle = unread > 0 ? `(${unread}) Inbox — Hooks` : "Inbox — Hooks";
  const docTitle = useSyncExternalStore(
    subscribeToDocumentTitle,
    getDocumentTitleSnapshot,
    getServerDocumentTitleSnapshot,
  );

  return (
    <Card className="w-full max-w-80">
      {isMounted && <TitleUpdater title={targetTitle} />}
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Hook mount state"
          options={MOUNT_MODES}
          value={isMounted}
          onChange={setIsMounted}
        />
        <DemoPanel>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <DemoLabel>active tab title</DemoLabel>
              <Badge
                size="compact"
                variant={isMounted ? "code" : "secondary"}
                className="tabular-nums"
              >
                {isMounted ? `unread: ${unread}` : "restored"}
              </Badge>
            </div>
            <p className="truncate font-mono text-xs font-semibold text-foreground tabular-nums">
              {docTitle || targetTitle}
            </p>
          </div>
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          { label: "restore on unmount", value: "true" },
          { label: "hook", value: isMounted ? "syncing" : "detached" },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={MinusIcon}
          onClick={() => setUnread((n) => Math.max(0, n - 1))}
          disabled={!isMounted || unread === 0}
          className="flex-1 tabular-nums"
        >
          Read 1
        </Button>
        <Button
          variant="primary"
          size="compact"
          leadingIcon={PlusIcon}
          onClick={() => setUnread((n) => n + 1)}
          disabled={!isMounted}
          className="flex-1 tabular-nums"
        >
          Add 1
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={RotateCcwIcon}
          onClick={() => setUnread(0)}
          disabled={!isMounted || unread === 0}
        >
          Clear
        </Button>
      </CardFooter>
    </Card>
  );
}
