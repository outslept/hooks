"use client";

import { useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoLabel, DemoSegmented, DemoStats } from "@/components/demo-kit";
import { useResizeObserver } from "@/hooks/useResizeObserver";

const PRESETS = [
  { key: "sm", width: 184, height: 76 },
  { key: "md", width: 228, height: 92 },
  { key: "lg", width: 272, height: 108 },
] as const;

type PresetKey = (typeof PRESETS)[number]["key"];

const PRESET_OPTIONS: Array<{ label: string; value: PresetKey }> = PRESETS.map((preset) => ({
  label: preset.key,
  value: preset.key,
}));

export default function UseResizeObserverDemo() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [presetKey, setPresetKey] = useState<PresetKey>("md");
  const [enabled, setEnabled] = useState(true);
  const [dimensions, setDimensions] = useState({ width: 228, height: 92 });
  const [eventCount, setEventCount] = useState(0);

  useResizeObserver(
    boxRef,
    (entry) => {
      const nextWidth = Math.round(entry.contentRect.width);
      const nextHeight = Math.round(entry.contentRect.height);
      setDimensions((prev) =>
        prev.width === nextWidth && prev.height === nextHeight
          ? prev
          : { width: nextWidth, height: nextHeight },
      );
      setEventCount((c) => c + 1);
    },
    { enabled },
  );

  const applyPreset = (key: PresetKey) => {
    setPresetKey(key);
    const preset = PRESETS.find((p) => p.key === key);
    const el = boxRef.current;
    if (preset && el) {
      el.style.width = `${preset.width}px`;
      el.style.height = `${preset.height}px`;
    }
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Box size presets"
          options={PRESET_OPTIONS}
          value={presetKey}
          onChange={applyPreset}
        />
        <div className="flex min-h-32 items-center justify-center border border-border bg-subtle p-2">
          <div
            ref={boxRef}
            style={{ width: "228px", height: "92px" }}
            className={cn(
              "relative flex max-h-28 min-h-18 max-w-full min-w-40 resize flex-col justify-between overflow-hidden border bg-card p-2.5",
              enabled ? "border-link" : "border-border opacity-75",
            )}
          >
            <div className="flex items-center justify-between">
              <DemoLabel>content box</DemoLabel>
              <span className="font-mono text-2xs text-muted-foreground tabular-nums">
                #{eventCount}
              </span>
            </div>
            <div className="flex items-baseline justify-center gap-1 font-mono tabular-nums">
              <span className="text-sm font-bold text-foreground">{dimensions.width}</span>
              <span className="text-2xs text-muted-foreground">×</span>
              <span className="text-sm font-bold text-foreground">{dimensions.height}</span>
              <span className="text-2xs text-muted-foreground">px</span>
            </div>
            <div className="flex items-center justify-end">
              <DemoLabel>drag corner ↘</DemoLabel>
            </div>
          </div>
        </div>
      </CardContent>
      <DemoStats
        items={[
          { label: "dimensions", value: `${dimensions.width} × ${dimensions.height} px` },
          { label: "events fired", value: String(eventCount) },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant={enabled ? "secondary" : "primary"}
          size="compact"
          leadingIcon={enabled ? Pause : Play}
          onClick={() => setEnabled((prev) => !prev)}
          className="flex-1"
        >
          {enabled ? "Pause" : "Observe"}
        </Button>
        <Button
          variant="secondary"
          size="icon-compact"
          onClick={() => applyPreset(presetKey)}
          aria-label="Reset box dimensions to preset"
        >
          <RotateCcw />
        </Button>
      </CardFooter>
    </Card>
  );
}
