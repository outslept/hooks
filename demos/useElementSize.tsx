"use client";

import { useRef, useState } from "react";
import { Maximize2Icon } from "lucide-react";
import { useElementSize } from "@/hooks/useElementSize";
import { DemoSegmented } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

type BoxMode = "border-box" | "content-box";

const BOX_MODES: Array<DemoSegmentedOption<BoxMode>> = [
  { label: "border-box", value: "border-box" },
  { label: "content-box", value: "content-box" },
];

const PRESETS = [
  { width: 200, height: 84, label: "200×84" },
  { width: 248, height: 104, label: "248×104" },
  { width: 156, height: 68, label: "156×68" },
] as const;

export default function UseElementSizeDemo() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [boxMode, setBoxMode] = useState<BoxMode>("border-box");
  const [presetIdx, setPresetIdx] = useState(0);

  const { width, height } = useElementSize(boxRef, {
    box: boxMode,
    initialWidth: PRESETS[0].width,
    initialHeight: PRESETS[0].height,
  });

  // The size is written straight to the element: the user can also drag the resize handle,
  // so React state would drift from the real box.
  const cyclePreset = () => {
    const nextIdx = (presetIdx + 1) % PRESETS.length;
    setPresetIdx(nextIdx);
    const el = boxRef.current;
    if (el) {
      el.style.width = `${PRESETS[nextIdx].width}px`;
      el.style.height = `${PRESETS[nextIdx].height}px`;
    }
  };

  const nextPresetLabel = PRESETS[(presetIdx + 1) % PRESETS.length].label;

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Box model"
          options={BOX_MODES}
          value={boxMode}
          onChange={setBoxMode}
        />
        <div className="flex min-h-32 w-full items-center justify-center overflow-hidden border border-border bg-subtle p-2">
          <div
            ref={boxRef}
            style={{
              width: `${PRESETS[0].width}px`,
              height: `${PRESETS[0].height}px`,
            }}
            className="relative flex max-h-28 min-h-16 max-w-full min-w-32 resize flex-col items-center justify-center gap-1 overflow-hidden border border-border bg-card p-3"
          >
            <div className="pointer-events-none flex items-baseline gap-1 font-mono text-sm font-semibold tracking-tight text-foreground tabular-nums">
              <span>{Math.round(width)}</span>
              <span className="text-xs font-normal text-muted-foreground">×</span>
              <span>{Math.round(height)}</span>
              <span className="ml-0.5 text-2xs font-normal text-muted-foreground">px</span>
            </div>
            <Badge variant="code" size="compact" className="pointer-events-none">
              {boxMode === "content-box" ? "content only" : "padding + border"}
            </Badge>
          </div>
        </div>
      </CardContent>
      <CardFooter className="border-t">
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={Maximize2Icon}
          onClick={cyclePreset}
          className="w-full font-mono tabular-nums"
        >
          Apply preset ({nextPresetLabel}px)
        </Button>
      </CardFooter>
    </Card>
  );
}
