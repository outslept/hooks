"use client";

import { useState } from "react";
import { RotateCcw, Zap } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoLabel, DemoSegmented, DemoStats, prefersReducedMotion } from "@/components/demo-kit";
import { useRafCallback } from "@/hooks/useRafCallback";

type ExecMode = "raf" | "flush" | "cancel";

const MODES: Array<{ label: string; value: ExecMode }> = [
  { label: "raf", value: "raf" },
  { label: "flush", value: "flush" },
  { label: "cancel", value: "cancel" },
];

export default function UseRafCallbackDemo() {
  const [mode, setMode] = useState<ExecMode>("raf");
  const [rawEvents, setRawEvents] = useState(0);
  const [rafEvents, setRafEvents] = useState(0);
  const [coords, setCoords] = useState({ x: 50, y: 50 });
  const [isTracking, setIsTracking] = useState(false);

  const updateOnFrame = useRafCallback((x: number, y: number) => {
    setRafEvents((c) => c + 1);
    setCoords({ x, y });
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nativeEvent = e.nativeEvent as PointerEvent & {
      getCoalescedEvents?: () => Array<PointerEvent>;
    };
    const samples =
      typeof nativeEvent.getCoalescedEvents === "function"
        ? nativeEvent.getCoalescedEvents()
        : [nativeEvent];
    const events = samples.length > 0 ? samples : [nativeEvent];
    setRawEvents((c) => c + events.length);
    for (const sample of events) {
      const x = Math.round(((sample.clientX - rect.left) / rect.width) * 100);
      const y = Math.round(((sample.clientY - rect.top) / rect.height) * 100);
      updateOnFrame(Math.max(0, Math.min(100, x)), Math.max(0, Math.min(100, y)));
    }
    if (mode === "flush") {
      updateOnFrame.flush();
    } else if (mode === "cancel") {
      updateOnFrame.cancel();
    }
  };

  const handleBurst = () => {
    const burstSize = 20;
    setRawEvents((c) => c + burstSize);
    for (let i = 1; i <= burstSize; i += 1) {
      const nextX = Math.round(15 + ((coords.x + i * 17) % 70));
      const nextY = Math.round(15 + ((coords.y + i * 13) % 70));
      updateOnFrame(nextX, nextY);
    }
    if (mode === "flush") {
      updateOnFrame.flush();
    } else if (mode === "cancel") {
      updateOnFrame.cancel();
    }
  };

  const handleReset = () => {
    updateOnFrame.cancel();
    setRawEvents(0);
    setRafEvents(0);
    setCoords({ x: 50, y: 50 });
  };

  const reduceMotion = prefersReducedMotion();
  const offsetX = reduceMotion ? 0 : Math.round((coords.x - 50) * 0.4);
  const offsetY = reduceMotion ? 0 : Math.round((coords.y - 50) * 0.24);
  const savedCount = Math.max(0, rawEvents - rafEvents);

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented label="rAF control mode" options={MODES} value={mode} onChange={setMode} />
        <div
          onPointerEnter={() => setIsTracking(true)}
          onPointerLeave={() => setIsTracking(false)}
          onPointerMove={handlePointerMove}
          className={cn(
            "relative flex h-28 cursor-crosshair touch-none flex-col justify-between overflow-hidden border bg-subtle p-3 select-none",
            isTracking ? "border-link" : "border-border",
          )}
        >
          <div className="flex items-center justify-between">
            <DemoLabel>move pointer or burst</DemoLabel>
            <span className="font-mono text-2xs text-muted-foreground tabular-nums">
              {coords.x}%, {coords.y}%
            </span>
          </div>
          <div className="flex items-center justify-center">
            <div
              className={cn(
                "inline-flex items-center gap-1.5 border border-border bg-card px-2.5 py-1 font-mono text-2xs text-foreground",
                isTracking
                  ? "transition-none"
                  : "transition-transform duration-200 ease-out motion-reduce:transition-none",
              )}
              style={{
                transform: `translate3d(${offsetX}px, ${offsetY}px, 0)`,
              }}
            >
              <span aria-hidden className="size-1.5 rounded-full bg-mark" />
              <span className="tabular-nums">
                coalesced: <strong>{savedCount}</strong>
              </span>
            </div>
          </div>
        </div>
      </CardContent>
      <DemoStats
        items={[
          { label: "raw calls", value: String(rawEvents) },
          { label: "raf runs", value: String(rafEvents) },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={Zap}
          onClick={handleBurst}
          className="flex-1"
        >
          Burst ×20
        </Button>
        <Button
          variant="secondary"
          size="icon-compact"
          onClick={handleReset}
          disabled={rawEvents === 0}
          aria-label="Reset counters"
        >
          <RotateCcw />
        </Button>
      </CardFooter>
    </Card>
  );
}
