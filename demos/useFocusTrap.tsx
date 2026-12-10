"use client";

import { useRef, useState } from "react";
import { LockIcon, UnlockIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { DemoLabel, DemoSegmented } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type InitialSlot = "1" | "2";

const INITIAL_OPTIONS: Array<DemoSegmentedOption<InitialSlot>> = [
  { label: "init #1", value: "1" },
  { label: "init #2", value: "2" },
];

export default function UseFocusTrapDemo() {
  const [trapped, setTrapped] = useState(false);
  const [initialSlot, setInitialSlot] = useState<InitialSlot>("1");
  const [focusedSlot, setFocusedSlot] = useState<string>("none");
  const trapRef = useRef<HTMLDivElement>(null);

  useFocusTrap(trapRef, {
    enabled: trapped,
    initialFocus: `[data-focus="${initialSlot}"]`,
    restoreFocus: true,
    onEscape: () => setTrapped(false),
  });

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Initial focus selector"
          options={INITIAL_OPTIONS}
          value={initialSlot}
          onChange={setInitialSlot}
        />
        <div
          ref={trapRef}
          onFocusCapture={(e) => {
            const slot = (e.target as HTMLElement).getAttribute("data-focus");
            if (slot) {
              setFocusedSlot(`#${slot}`);
            }
          }}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setFocusedSlot("none");
            }
          }}
          className={cn(
            "flex flex-col gap-2 border bg-subtle p-3 transition-colors motion-reduce:transition-none",
            trapped ? "border-link" : "border-border",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <DemoLabel>tab cycle scope</DemoLabel>
            <Badge
              variant={trapped ? "default" : "secondary"}
              size="compact"
              className="tabular-nums"
            >
              focus: {focusedSlot}
            </Badge>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input
              size="compact"
              type="text"
              data-focus="1"
              defaultValue="Field #1"
              aria-label="First trapped input"
              className="font-mono"
            />
            <Input
              size="compact"
              type="text"
              data-focus="2"
              defaultValue="Field #2"
              aria-label="Second trapped input"
              className="font-mono"
            />
          </div>
          <Button
            variant="secondary"
            size="compact"
            data-focus="3"
            onClick={() => setTrapped(false)}
            disabled={!trapped}
            className="w-full"
          >
            Exit trap (Esc)
          </Button>
        </div>
      </CardContent>
      <CardFooter className="border-t">
        <Button
          variant={trapped ? "secondary" : "primary"}
          size="compact"
          leadingIcon={trapped ? UnlockIcon : LockIcon}
          onClick={() => setTrapped((prev) => !prev)}
          className="w-full"
        >
          {trapped ? "Release trap" : "Trap focus"}
        </Button>
      </CardFooter>
    </Card>
  );
}
