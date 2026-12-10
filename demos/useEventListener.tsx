"use client";

import { useRef, useState } from "react";
import { KeyboardIcon, RotateCcwIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { useEventListener } from "@/hooks/useEventListener";
import { DemoSegmented, DemoStats, usePulse } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const MODE_OPTIONS: Array<DemoSegmentedOption<boolean>> = [
  { label: "continuous", value: false, id: "continuous" },
  { label: "once: true", value: true, id: "once" },
];

export default function UseEventListenerDemo() {
  const targetRef = useRef<HTMLButtonElement>(null);
  const [once, setOnce] = useState<boolean>(false);
  const [lastEvent, setLastEvent] = useState<{
    type: string;
    detail: string;
  } | null>(null);
  const [count, setCount] = useState<number>(0);

  usePulse(targetRef, count);

  useEventListener(
    "keydown",
    (event) => {
      const keyLabel = event.key === " " ? "Space" : event.key;
      setLastEvent({ type: "window:keydown", detail: keyLabel });
      setCount((c) => c + 1);
    },
    undefined,
    { once },
  );

  useEventListener(
    "pointerdown",
    (event) => {
      setLastEvent({
        type: "ref:pointerdown",
        detail: `${Math.round(event.offsetX)}, ${Math.round(event.offsetY)}`,
      });
      setCount((c) => c + 1);
    },
    targetRef,
    { once },
  );

  const dispatchSyntheticKey = () => {
    window.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
      }),
    );
  };

  const hasCaptured = count > 0;

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Event listener options"
          options={MODE_OPTIONS}
          value={once}
          onChange={setOnce}
        />
        <button
          ref={targetRef}
          type="button"
          className={cn(
            "flex flex-col items-center justify-center gap-1.5 border bg-subtle px-4 py-4 text-center outline-none select-none",
            "transition-colors motion-reduce:transition-none",
            "focus-visible:border-border-focus focus-visible:ring-2 focus-visible:ring-ring",
            "pointer-hover:hover:bg-accent",
            lastEvent ? "border-link" : "border-border",
          )}
        >
          <Badge variant="code" size="compact" className="font-mono">
            {lastEvent ? lastEvent.type : "tap pad or press any key"}
          </Badge>
          <span className="font-mono text-xl font-semibold tracking-tight text-foreground tabular-nums">
            {lastEvent ? lastEvent.detail : "idle"}
          </span>
        </button>
      </CardContent>
      <DemoStats
        items={[
          { label: "captured events", value: String(count) },
          { label: "listener mode", value: once ? "single-shot" : "persistent" },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={KeyboardIcon}
          onClick={dispatchSyntheticKey}
          className="flex-1"
        >
          Dispatch Enter
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={RotateCcwIcon}
          onClick={() => {
            setCount(0);
            setLastEvent(null);
          }}
          disabled={!hasCaptured}
        >
          Clear
        </Button>
      </CardFooter>
    </Card>
  );
}
