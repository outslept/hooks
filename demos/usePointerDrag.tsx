"use client";

import { useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { usePointerDrag } from "@/hooks/usePointerDrag";
import type { PointerDragAxis } from "@/hooks/usePointerDrag";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoLabel, DemoSegmented, DemoStats } from "@/components/demo-kit";

const AXES: Array<{ label: string; value: PointerDragAxis }> = [
  { label: "both", value: "both" },
  { label: "x", value: "x" },
  { label: "y", value: "y" },
];

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export default function UsePointerDragDemo() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [axis, setAxis] = useState<PointerDragAxis>("both");
  const [isCleared, setIsCleared] = useState(false);

  const { isDragging, deltaX, deltaY, movementX, movementY } = usePointerDrag(boxRef, {
    axis,
    preventDefault: true,
    onDragStart: () => {
      setIsCleared(false);
    },
  });

  const displayDeltaX = isCleared && !isDragging ? 0 : Math.round(deltaX);
  const displayDeltaY = isCleared && !isDragging ? 0 : Math.round(deltaY);
  const displayMoveX = isDragging ? Math.round(movementX) : 0;
  const displayMoveY = isDragging ? Math.round(movementY) : 0;
  const visualX = isDragging ? clamp(deltaX, -48, 48) : 0;
  const visualY = isDragging ? clamp(deltaY, -20, 20) : 0;

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Drag axis"
          options={AXES}
          value={axis}
          onChange={(next) => {
            setAxis(next);
            setIsCleared(true);
          }}
        />
        <div className="relative flex h-28 w-full items-center justify-center overflow-hidden border border-border bg-subtle">
          <div
            ref={boxRef}
            style={{
              transform: `translate3d(${visualX}px, ${visualY}px, 0)`,
              touchAction: "none",
            }}
            className={cn(
              "flex w-48 flex-col items-center justify-center gap-1 border bg-card px-3 py-2.5 select-none",
              isDragging
                ? "cursor-grabbing border-link transition-none"
                : "cursor-grab border-border transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
            )}
          >
            <div className="flex items-baseline gap-2.5 font-mono text-sm font-bold tracking-tight text-foreground tabular-nums">
              <span>
                <span className="mr-1 text-2xs font-normal text-muted-foreground">Δx</span>
                {displayDeltaX}px
              </span>
              <span className="text-border">/</span>
              <span>
                <span className="mr-1 text-2xs font-normal text-muted-foreground">Δy</span>
                {displayDeltaY}px
              </span>
            </div>
            <DemoLabel>{isDragging ? "dragging" : "grab and drag"}</DemoLabel>
          </div>
        </div>
      </CardContent>
      <DemoStats
        items={[
          { label: "delta", value: `${displayDeltaX}, ${displayDeltaY} px` },
          { label: "velocity", value: `${displayMoveX}, ${displayMoveY} px/frame` },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="secondary"
          size="compact"
          onClick={() => setIsCleared(true)}
          disabled={displayDeltaX === 0 && displayDeltaY === 0}
          leadingIcon={RotateCcw}
          className="w-full"
        >
          Reset delta
        </Button>
      </CardFooter>
    </Card>
  );
}
