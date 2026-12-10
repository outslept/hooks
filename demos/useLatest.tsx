"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, Plus } from "lucide-react";
import {
  DemoMeter,
  DemoPanel,
  DemoSegmented,
  DemoStats,
  useMeterAnimation,
  usePulse,
} from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useLatest } from "@/hooks/useLatest";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

type DelayMs = 1000 | 2000 | 3000;

const DELAY_OPTIONS: Array<DemoSegmentedOption<DelayMs>> = [
  { id: "1000", label: "1s", value: 1000 },
  { id: "2000", label: "2s", value: 2000 },
  { id: "3000", label: "3s", value: 3000 },
];

export default function UseLatestDemo() {
  const [count, setCount] = useState(0);
  const [delayMs, setDelayMs] = useState<DelayMs>(2000);
  const [waiting, setWaiting] = useState(false);
  const [result, setResult] = useState<{
    stale: number;
    latest: number;
  } | null>(null);

  const latestCountRef = useLatest(count);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const { fillRef, play } = useMeterAnimation();

  usePulse(frameRef, result);

  const clearPendingTimer = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const scheduleDelayedRead = () => {
    clearPendingTimer();
    const closureSnapshot = count;
    setWaiting(true);
    play(0, 1, delayMs);

    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setResult({
        stale: closureSnapshot,
        latest: latestCountRef.current,
      });
      setWaiting(false);
    }, delayMs);
  };

  const hint = waiting
    ? `reading the count in ${delayMs / 1000}s, keep clicking`
    : result !== null
      ? "the closure kept the old value, the ref has the latest"
      : "add a few, schedule a read, then keep adding";

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Read delay"
          options={DELAY_OPTIONS}
          value={delayMs}
          onChange={setDelayMs}
          disabled={waiting}
        />

        <div ref={frameRef}>
          <DemoPanel>
            <div className="flex flex-col gap-2">
              <DemoMeter value={0} fillRef={fillRef} />
              <p className="font-mono text-2xs text-muted-foreground">{hint}</p>
            </div>
          </DemoPanel>
        </div>
      </CardContent>

      <DemoStats
        items={[
          { label: "live", value: String(count) },
          { label: "closure", value: result !== null ? String(result.stale) : "—" },
          { label: "latest ref", value: result !== null ? String(result.latest) : "—" },
        ]}
      />

      <CardFooter className="gap-2 border-t">
        <Button
          variant="primary"
          size="compact"
          onClick={() => setCount((c) => c + 1)}
          leadingIcon={Plus}
          className="flex-1 tabular-nums"
        >
          Add 1 ({count})
        </Button>
        <Button
          variant="secondary"
          size="compact"
          onClick={scheduleDelayedRead}
          disabled={waiting}
          leadingIcon={Clock}
          className="flex-1"
        >
          {waiting ? "Pending…" : "Schedule read"}
        </Button>
      </CardFooter>
    </Card>
  );
}
