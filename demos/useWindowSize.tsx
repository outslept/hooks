"use client";

import { useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { DemoScreen, DemoSegmented, DemoStats, usePulse } from "@/components/demo-kit";
import { useWindowSize } from "@/hooks/useWindowSize";

const THROTTLE_OPTIONS = [0, 100, 300].map((ms) => ({ label: `${ms}ms`, value: ms }));

function getBreakpoint(width: number): string {
  if (width >= 1536) {
    return "2xl";
  }
  if (width >= 1280) {
    return "xl";
  }
  if (width >= 1024) {
    return "lg";
  }
  if (width >= 768) {
    return "md";
  }
  if (width >= 640) {
    return "sm";
  }
  return "xs";
}

export default function UseWindowSizeDemo() {
  const [throttleMs, setThrottleMs] = useState(0);
  const { width, height } = useWindowSize({ throttleMs });
  const readoutRef = useRef<HTMLDivElement>(null);

  usePulse(readoutRef, `${width}x${height}`);

  const ratio = height > 0 ? (width / height).toFixed(2) : "—";
  const scaleX = width > 0 ? Math.min(1, Math.max(0.35, width / 1920)) : 0.75;
  const scaleY = height > 0 ? Math.min(1, Math.max(0.4, height / 1080)) : 0.75;

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Throttle interval"
          options={THROTTLE_OPTIONS}
          value={throttleMs}
          onChange={setThrottleMs}
        />
        <DemoScreen corners className="flex h-28 items-center justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-20 w-48 border border-border-hover bg-card will-change-transform"
            style={{ transform: `scale3d(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)}, 1)` }}
          />
          <div
            ref={readoutRef}
            className="relative flex items-baseline gap-1.5 font-mono tabular-nums"
          >
            <span className="text-xl font-semibold tracking-tight text-foreground">{width}</span>
            <span className="text-xs text-muted-foreground">×</span>
            <span className="text-xl font-semibold tracking-tight text-foreground">{height}</span>
            <span className="ml-0.5 text-2xs text-muted-foreground">px</span>
          </div>
        </DemoScreen>
      </CardContent>
      <DemoStats
        items={[
          { label: "breakpoint", value: getBreakpoint(width) },
          { label: "aspect ratio", value: `${ratio}:1` },
        ]}
      />
    </Card>
  );
}
