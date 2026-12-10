"use client";

import { useRef, useState } from "react";
import { Code2, Plus } from "lucide-react";
import { DemoSegmented, usePulse } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useMutationObserver } from "@/hooks/useMutationObserver";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const VARIANTS = ["ocean", "amber", "violet"] as const;

type Variant = (typeof VARIANTS)[number];
type ModeId = "all" | "attr" | "off";

const MODE_OPTIONS: Array<DemoSegmentedOption<ModeId>> = [
  { label: "all", value: "all" },
  { label: "attr", value: "attr" },
  { label: "off", value: "off" },
];

export default function UseMutationObserverDemo() {
  const targetRef = useRef<HTMLDivElement>(null);
  const [variant, setVariant] = useState<Variant>("ocean");
  const [childCount, setChildCount] = useState(2);
  const [mode, setMode] = useState<ModeId>("all");
  const [mutationCount, setMutationCount] = useState(0);
  const [lastRecord, setLastRecord] = useState("no mutations yet");

  useMutationObserver(
    targetRef,
    (mutations) => {
      const latest = mutations[mutations.length - 1];
      if (!latest) {
        return;
      }

      setMutationCount((count) => count + mutations.length);

      if (latest.type === "attributes" && latest.attributeName) {
        const nextVal = targetRef.current?.getAttribute(latest.attributeName);
        const prevVal = latest.oldValue ?? "null";
        setLastRecord(`attr: "${prevVal}" → "${nextVal}"`);
      } else if (latest.type === "childList") {
        const added = latest.addedNodes.length;
        const removed = latest.removedNodes.length;
        setLastRecord(
          added > 0
            ? `childList: +${added} node (total ${targetRef.current?.querySelectorAll("[data-child]").length ?? 0})`
            : `childList: -${removed} nodes`,
        );
      }
    },
    {
      enabled: mode !== "off",
      attributes: true,
      attributeOldValue: true,
      attributeFilter: ["data-variant"],
      childList: mode === "all",
      subtree: mode === "all",
    },
  );

  usePulse(targetRef, mutationCount);

  const cycleVariant = () => {
    setVariant((prev) => {
      const idx = VARIANTS.indexOf(prev);
      return VARIANTS[(idx + 1) % VARIANTS.length];
    });
  };

  const cycleChildren = () => {
    setChildCount((count) => (count >= 5 ? 1 : count + 1));
  };

  const isObserving = mode !== "off";

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="MutationObserver filter mode"
          options={MODE_OPTIONS}
          value={mode}
          onChange={setMode}
        />

        <div
          ref={targetRef}
          data-variant={variant}
          className="flex flex-col items-center justify-center gap-2.5 border border-border bg-subtle p-3"
        >
          <div className="flex w-full items-center justify-between gap-2">
            <Badge variant="code" size="compact">
              data-variant=&quot;{variant}&quot;
            </Badge>
            <Badge
              variant={isObserving ? "default" : "secondary"}
              size="compact"
              className="font-mono tabular-nums"
            >
              records: {mutationCount}
            </Badge>
          </div>

          <div className="flex items-center gap-1.5 py-1">
            {Array.from({ length: childCount }, (_, idx) => (
              <span key={idx} data-child={idx} className="size-2.5 bg-mark" />
            ))}
          </div>

          <div className="w-full truncate border-t border-border pt-2 text-center font-mono text-2xs text-muted-foreground tabular-nums">
            {lastRecord}
          </div>
        </div>
      </CardContent>

      <CardFooter className="gap-2 border-t">
        <Button
          variant="primary"
          size="compact"
          onClick={cycleVariant}
          leadingIcon={Code2}
          className="flex-1"
        >
          Mutate attribute
        </Button>
        <Button
          variant="secondary"
          size="compact"
          onClick={cycleChildren}
          leadingIcon={Plus}
          className="flex-1"
        >
          Child node
        </Button>
      </CardFooter>
    </Card>
  );
}
