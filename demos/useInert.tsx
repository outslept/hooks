"use client";

import { useRef, useState } from "react";
import { LockIcon, PlusIcon, UnlockIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { useInert } from "@/hooks/useInert";
import { DemoLabel, DemoPanel, DemoSegmented } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const STATE_OPTIONS: Array<DemoSegmentedOption<boolean>> = [
  { label: "interactive", value: false, id: "interactive" },
  { label: "inert", value: true, id: "inert" },
];

export default function UseInertDemo() {
  const [isInert, setIsInert] = useState(false);
  const [text, setText] = useState("Focusable input");
  const [clicks, setClicks] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);

  useInert(panelRef, isInert);

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Inert state"
          options={STATE_OPTIONS}
          value={isInert}
          onChange={setIsInert}
        />
        <div
          ref={panelRef}
          className={cn(
            "transition-opacity motion-reduce:transition-none",
            isInert && "opacity-50",
          )}
        >
          <DemoPanel>
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <DemoLabel>target subtree</DemoLabel>
                <Badge variant={isInert ? "warning" : "secondary"} size="compact">
                  {isInert ? 'inert · aria-hidden="true"' : "active"}
                </Badge>
              </div>
              <div className="flex items-center gap-1.5">
                <Input
                  size="compact"
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  aria-label="Subtree input"
                  className="min-w-0 flex-1 font-mono"
                />
                <Button
                  variant="secondary"
                  size="compact"
                  leadingIcon={PlusIcon}
                  onClick={() => setClicks((c) => c + 1)}
                  className="shrink-0 font-mono tabular-nums"
                >
                  Add 1 ({clicks})
                </Button>
              </div>
            </div>
          </DemoPanel>
        </div>
      </CardContent>
      <CardFooter className="justify-between border-t">
        <span className="font-mono text-2xs text-muted-foreground tabular-nums">
          clicks: <strong className="text-foreground">{clicks}</strong>
        </span>
        <Button
          variant={isInert ? "primary" : "secondary"}
          size="compact"
          leadingIcon={isInert ? UnlockIcon : LockIcon}
          onClick={() => setIsInert((prev) => !prev)}
        >
          {isInert ? "Unlock subtree" : "Lock subtree"}
        </Button>
      </CardFooter>
    </Card>
  );
}
