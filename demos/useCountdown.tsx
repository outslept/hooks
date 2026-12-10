"use client";
import { useState } from "react";
import { PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import { useCountdown } from "@/hooks/useCountdown";
import { DemoMeter, DemoReadout, DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const COUNT_START = 15;

const INTERVAL_OPTIONS: Array<DemoSegmentedOption<number>> = [
  { label: "1000ms", value: 1000 },
  { label: "200ms", value: 200 },
];

export default function UseCountdownDemo() {
  const [intervalMs, setIntervalMs] = useState<number>(1000);
  const { count, isRunning, start, pause, reset } = useCountdown({
    countStart: COUNT_START,
    countStop: 0,
    intervalMs,
  });

  const progress = count / COUNT_START;
  const isComplete = count === 0;

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Tick interval"
          options={INTERVAL_OPTIONS}
          value={intervalMs}
          onChange={setIntervalMs}
        />
        <DemoReadout
          value={`00:${String(count).padStart(2, "0")}`}
          caption={`from ${COUNT_START} to 0`}
          badge={
            <Badge
              size="compact"
              variant={isRunning ? "default" : isComplete ? "code" : "secondary"}
            >
              {isRunning ? "running" : isComplete ? "done" : "paused"}
            </Badge>
          }
        />
        <DemoMeter value={progress} />
      </CardContent>
      <DemoStats
        items={[
          { label: "remaining", value: `${count}s / ${COUNT_START}s` },
          { label: "step interval", value: `${intervalMs}ms` },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant={isRunning ? "secondary" : "primary"}
          size="compact"
          leadingIcon={isRunning ? PauseIcon : PlayIcon}
          onClick={isRunning ? pause : start}
          disabled={isComplete}
          className="flex-1"
        >
          {isRunning ? "Pause" : "Start"}
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={RotateCcwIcon}
          onClick={reset}
          disabled={!isRunning && count === COUNT_START}
        >
          Reset
        </Button>
      </CardFooter>
    </Card>
  );
}
