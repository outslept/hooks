"use client";

import { useRef, useState } from "react";
import { MousePointerIcon } from "lucide-react";
import { useHover } from "@/hooks/useHover";
import { DemoLabel, DemoScreen, DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const DELAY_OPTIONS: Array<DemoSegmentedOption<number>> = [
  { label: "0ms", value: 0, id: "0" },
  { label: "150ms", value: 150, id: "150" },
  { label: "400ms", value: 400, id: "400" },
];

export default function UseHoverDemo() {
  const targetRef = useRef<HTMLDivElement>(null);
  const [delayMs, setDelayMs] = useState<number>(150);
  const [enterCount, setEnterCount] = useState<number>(0);

  const isHovered = useHover(targetRef, {
    enterDelay: delayMs,
    leaveDelay: delayMs,
    onEnter: () => setEnterCount((c) => c + 1),
  });

  const toggleSimulatedHover = () => {
    const el = targetRef.current;
    if (!el) {
      return;
    }
    el.dispatchEvent(
      new MouseEvent(isHovered ? "mouseleave" : "mouseenter", {
        bubbles: false,
        cancelable: true,
      }),
    );
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Hover enter and leave delay"
          options={DELAY_OPTIONS}
          value={delayMs}
          onChange={setDelayMs}
        />
        <div ref={targetRef}>
          <DemoScreen active={isHovered}>
            <div className="flex flex-col items-center gap-1.5 text-center select-none">
              <DemoLabel>{isHovered ? "pointer inside" : "hover sensor pad"}</DemoLabel>
              <span className="font-mono text-2xs text-muted-foreground tabular-nums">
                enter: {delayMs}ms · leave: {delayMs}ms
              </span>
            </div>
          </DemoScreen>
        </div>
      </CardContent>
      <DemoStats
        items={[
          { label: "hovered", value: String(isHovered) },
          { label: "enter count", value: String(enterCount) },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant={isHovered ? "secondary" : "primary"}
          size="compact"
          leadingIcon={MousePointerIcon}
          onClick={toggleSimulatedHover}
          className="w-full"
        >
          {isHovered ? "Simulate mouseleave" : "Simulate mouseenter"}
        </Button>
      </CardFooter>
    </Card>
  );
}
