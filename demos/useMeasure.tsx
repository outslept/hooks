"use client";

import { useCallback, useRef, useState } from "react";
import { Maximize2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { DemoPanel, DemoSegmented, usePulse } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useMeasure } from "@/hooks/useMeasure";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const PRESETS = [
  { w: 196, h: 80 },
  { w: 232, h: 96 },
  { w: 268, h: 112 },
] as const;

type ModeId = "content-box" | "border-box" | "off";

const MODE_OPTIONS: Array<DemoSegmentedOption<ModeId>> = [
  { label: "content", value: "content-box" },
  { label: "border", value: "border-box" },
  { label: "off", value: "off" },
];

export default function UseMeasureDemo() {
  const [mode, setMode] = useState<ModeId>("content-box");
  const [presetIndex, setPresetIndex] = useState(1);
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const readoutRef = useRef<HTMLDivElement>(null);

  const isEnabled = mode !== "off";
  const boxOption: ResizeObserverBoxOptions = mode === "border-box" ? "border-box" : "content-box";

  const [measureRef, rect] = useMeasure<HTMLDivElement>({
    box: boxOption,
    enabled: isEnabled,
  });

  const attachRef = useCallback(
    (node: HTMLDivElement | null) => {
      nodeRef.current = node;
      measureRef(node);
    },
    [measureRef],
  );

  // Dragging the resize handle changes the rect on every frame, so only
  // explicit actions (mode, preset) flash the readout.
  usePulse(readoutRef, `${mode}|${presetIndex}`);

  const cyclePreset = () => {
    const nextIndex = (presetIndex + 1) % PRESETS.length;
    const nextPreset = PRESETS[nextIndex];
    setPresetIndex(nextIndex);

    if (nodeRef.current) {
      nodeRef.current.style.width = `${nextPreset.w}px`;
      nodeRef.current.style.height = `${nextPreset.h}px`;
    }
  };

  const currentPreset = PRESETS[presetIndex];

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Measurement box model"
          options={MODE_OPTIONS}
          value={mode}
          onChange={setMode}
        />

        <DemoPanel>
          <div className="flex min-h-32 w-full items-center justify-center overflow-hidden">
            <div
              ref={attachRef}
              style={{
                width: `${currentPreset.w}px`,
                height: `${currentPreset.h}px`,
                minWidth: "160px",
                minHeight: "72px",
                maxWidth: "100%",
                maxHeight: "128px",
              }}
              className="flex resize items-center justify-center overflow-hidden border border-dashed border-link bg-card px-3 py-2"
            >
              <div
                ref={readoutRef}
                className="pointer-events-none flex flex-col items-center justify-center gap-1 select-none"
              >
                <span
                  className={cn(
                    "font-mono text-xs font-bold tabular-nums",
                    isEnabled ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {Math.round(rect.width)} × {Math.round(rect.height)} px
                </span>
                <span className="font-mono text-2xs text-muted-foreground tabular-nums">
                  ({Math.round(rect.left)}, {Math.round(rect.top)}) → ({Math.round(rect.right)},{" "}
                  {Math.round(rect.bottom)})
                </span>
                {isEnabled ? null : (
                  <span className="font-mono text-2xs text-muted-foreground">observer off</span>
                )}
              </div>
            </div>
          </div>
        </DemoPanel>
      </CardContent>

      <CardFooter className="border-t">
        <Button
          variant="secondary"
          size="compact"
          onClick={cyclePreset}
          leadingIcon={Maximize2}
          className="w-full"
        >
          Cycle size preset
        </Button>
      </CardFooter>
    </Card>
  );
}
