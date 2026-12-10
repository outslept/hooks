"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Move, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoLabel, DemoScreen, DemoSegmented, DemoStats } from "@/components/demo-kit";
import { useSwipe } from "@/hooks/useSwipe";
import type { SwipeDirection } from "@/hooks/useSwipe";

const THRESHOLD_OPTIONS = [25, 50, 80].map((px) => ({ label: `${px}px`, value: px }));

export default function UseSwipeDemo() {
  const padRef = useRef<HTMLDivElement>(null);
  const [threshold, setThreshold] = useState(50);
  const [lastSwipe, setLastSwipe] = useState<SwipeDirection>("none");
  const [swipeCount, setSwipeCount] = useState(0);

  const { isSwiping, direction, lengthX, lengthY } = useSwipe(padRef, {
    threshold,
    preventDefault: true,
    onSwipeEnd: (state) => {
      if (state.direction !== "none") {
        setLastSwipe(state.direction);
        setSwipeCount((count) => count + 1);
      }
    },
  });

  const activeDir = isSwiping ? direction : lastSwipe;
  const offsetX = isSwiping ? Math.max(-36, Math.min(36, Math.round(-lengthX * 0.4))) : 0;
  const offsetY = isSwiping ? Math.max(-18, Math.min(18, Math.round(-lengthY * 0.4))) : 0;

  const handleReset = () => {
    setLastSwipe("none");
    setSwipeCount(0);
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Swipe distance threshold"
          options={THRESHOLD_OPTIONS}
          value={threshold}
          onChange={setThreshold}
        />
        <DemoScreen
          ref={padRef}
          active={isSwiping}
          className="flex h-28 cursor-grab touch-none select-none flex-col justify-between overflow-hidden p-3 active:cursor-grabbing"
        >
          <div className="flex items-center justify-between">
            <DemoLabel>touch / pointer surface</DemoLabel>
            <Badge variant="code" size="compact" className="tabular-nums">
              #{swipeCount}
            </Badge>
          </div>
          <div className="flex items-center justify-center">
            <div
              className={cn(
                "inline-flex items-center gap-1.5 border bg-background px-3 py-1 font-mono text-xs font-semibold",
                activeDir !== "none"
                  ? "border-link text-link"
                  : "border-border text-muted-foreground",
                isSwiping
                  ? "transition-none"
                  : "transition-transform duration-200 ease-out motion-reduce:transition-none",
              )}
              style={{ transform: `translate3d(${offsetX}px, ${offsetY}px, 0)` }}
            >
              {activeDir === "up" && <ArrowUp className="size-3.5" />}
              {activeDir === "down" && <ArrowDown className="size-3.5" />}
              {activeDir === "left" && <ArrowLeft className="size-3.5" />}
              {activeDir === "right" && <ArrowRight className="size-3.5" />}
              {activeDir === "none" && <Move className="size-3.5" />}
              <span>{activeDir}</span>
            </div>
          </div>
          <div className="flex items-center justify-between font-mono text-2xs text-muted-foreground">
            <span>threshold: {threshold}px</span>
            <span>swipe in any direction</span>
          </div>
        </DemoScreen>
      </CardContent>
      <DemoStats
        items={[
          { label: "delta x", value: `${Math.round(lengthX)}px` },
          { label: "delta y", value: `${Math.round(lengthY)}px` },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={RotateCcw}
          onClick={handleReset}
          disabled={swipeCount === 0 && lastSwipe === "none"}
          className="w-full"
        >
          Reset telemetry
        </Button>
      </CardFooter>
    </Card>
  );
}
