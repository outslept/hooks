"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Square } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  DemoMeter,
  DemoPanel,
  DemoReadout,
  DemoSegmented,
  useMeterAnimation,
  usePulse,
} from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useTimeout } from "@/hooks/useTimeout";

const DELAY_OPTIONS: ReadonlyArray<DemoSegmentedOption<number | null>> = [
  { label: "1000ms", value: 1000 },
  { label: "2000ms", value: 2000 },
  { label: "null", value: null },
];

function TimeoutProbe({ delay, onFire }: { delay: number | null; onFire: () => void }) {
  useTimeout(onFire, delay);
  return null;
}

export default function UseTimeoutDemo() {
  const [delay, setDelay] = useState<number | null>(2000);
  const [lastTimedDelay, setLastTimedDelay] = useState(2000);
  const [runId, setRunId] = useState(0);
  const [firedCount, setFiredCount] = useState(0);
  const [isFired, setIsFired] = useState(false);
  const readoutRef = useRef<HTMLDivElement>(null);
  const { fillRef, play, cancel } = useMeterAnimation();

  const isPending = delay !== null && !isFired;
  const statusKey = delay === null ? "cancelled" : isFired ? "fired" : "pending";

  useEffect(() => {
    if (!isPending || delay === null) {
      return;
    }
    play(0, 1, delay, { hold: true });
    return cancel;
  }, [isPending, delay, runId, play, cancel]);

  usePulse(readoutRef, `${statusKey}-${runId}`);

  const handleSelectDelay = (next: number | null) => {
    setDelay(next);
    if (next !== null) {
      setLastTimedDelay(next);
      setIsFired(false);
      setRunId((id) => id + 1);
    }
  };

  const handleRestart = () => {
    if (delay === null) {
      setDelay(lastTimedDelay);
    }
    setIsFired(false);
    setRunId((id) => id + 1);
  };

  const handleCancel = () => {
    setDelay(null);
    setIsFired(false);
  };

  const handleFire = () => {
    setIsFired(true);
    setFiredCount((c) => c + 1);
  };

  const caption =
    statusKey === "pending"
      ? `running · ${delay}ms`
      : statusKey === "fired"
        ? `callback executed after ${delay}ms`
        : "delay: null (timer cleared)";

  return (
    <Card className="w-full max-w-80">
      <TimeoutProbe key={runId} delay={isPending ? delay : null} onFire={handleFire} />
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Timeout delay"
          options={DELAY_OPTIONS}
          value={delay}
          onChange={handleSelectDelay}
        />
        <DemoPanel className="flex flex-col gap-3">
          <DemoReadout
            ref={readoutRef}
            live
            value={statusKey === "cancelled" ? "paused" : statusKey}
            badge={
              statusKey === "fired" ? (
                <Badge variant="code" size="compact">
                  #{firedCount}
                </Badge>
              ) : undefined
            }
            caption={caption}
          />
          <DemoMeter fillRef={fillRef} value={statusKey === "fired" ? 1 : 0} />
        </DemoPanel>
      </CardContent>
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={RotateCcw}
          onClick={handleRestart}
          className="flex-1"
        >
          Restart
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={Square}
          onClick={handleCancel}
          disabled={!isPending}
        >
          Cancel
        </Button>
      </CardFooter>
    </Card>
  );
}
