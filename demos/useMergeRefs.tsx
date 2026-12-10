"use client";

import { useCallback, useRef, useState } from "react";
import { Crosshair } from "lucide-react";
import { DemoPanel, DemoSegmented, DemoStats, usePulse } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useMergeRefs } from "@/hooks/useMergeRefs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type CallbackMode = "attached" | "detached";

const MODE_OPTIONS: Array<DemoSegmentedOption<CallbackMode>> = [
  { label: "3rd: on", value: "attached" },
  { label: "3rd: off", value: "detached" },
];

export default function UseMergeRefsDemo() {
  const focusRef = useRef<HTMLInputElement>(null);
  const pulseRef = useRef<HTMLInputElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<CallbackMode>("attached");
  const [pulseTick, setPulseTick] = useState(0);
  const [dimensions, setDimensions] = useState<{ w: number; h: number } | null>(null);
  const [cleanupRuns, setCleanupRuns] = useState(0);
  const [value, setValue] = useState("merged-node-01");

  const measureCallbackRef = useCallback((node: HTMLInputElement | null) => {
    if (!node) {
      return;
    }

    const rect = node.getBoundingClientRect();
    setDimensions({
      w: Math.round(rect.width),
      h: Math.round(rect.height),
    });

    return () => {
      setDimensions(null);
      setCleanupRuns((count) => count + 1);
    };
  }, []);

  const mergedRef = useMergeRefs<HTMLInputElement>(
    focusRef,
    pulseRef,
    mode === "attached" ? measureCallbackRef : null,
  );

  // The second ref is the one being flashed, so the flash proves it was attached.
  usePulse(pulseRef, pulseTick);
  usePulse(frameRef, mode);

  const triggerFocusAndPulse = () => {
    focusRef.current?.focus();
    focusRef.current?.select();
    setPulseTick((tick) => tick + 1);
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Callback ref attachment"
          options={MODE_OPTIONS}
          value={mode}
          onChange={setMode}
        />

        <div ref={frameRef}>
          <DemoPanel>
            <div className="flex flex-col gap-2.5">
              <Input
                ref={mergedRef}
                type="text"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                aria-label="Merged ref target input"
                className="h-7 text-center font-mono text-xs"
              />

              <div className="flex items-center justify-between gap-1.5">
                <Badge variant="code" size="compact">
                  ref[0]: focus
                </Badge>
                <Badge variant="code" size="compact">
                  ref[1]: pulse
                </Badge>
                <Badge variant={mode === "attached" ? "default" : "secondary"} size="compact">
                  ref[2]: {mode === "attached" ? "cb" : "null"}
                </Badge>
              </div>
            </div>
          </DemoPanel>
        </div>
      </CardContent>

      <DemoStats
        items={[
          {
            label: "callback ref",
            value: dimensions ? `${dimensions.w}×${dimensions.h}px` : "cleaned up",
          },
          { label: "cleanups", value: String(cleanupRuns) },
        ]}
      />

      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          onClick={triggerFocusAndPulse}
          leadingIcon={Crosshair}
          className="w-full"
        >
          Focus via RefObject
        </Button>
      </CardFooter>
    </Card>
  );
}
