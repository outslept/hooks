"use client";
import { useEffect, useRef, useState } from "react";
import { CheckCheckIcon, XIcon, ZapIcon } from "lucide-react";
import { useDebounceCallback } from "@/hooks/useDebounceCallback";
import {
  DemoMeter,
  DemoPanel,
  DemoSegmented,
  DemoStats,
  useMeterAnimation,
} from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

type EdgeMode = "trailing" | "leading";

const EDGE_MODES: Array<DemoSegmentedOption<EdgeMode>> = [
  { label: "trailing", value: "trailing" },
  { label: "leading", value: "leading" },
];

const DELAY_MS = 700;

export default function UseDebounceCallbackDemo() {
  const [edgeMode, setEdgeMode] = useState<EdgeMode>("trailing");
  const [rawCount, setRawCount] = useState(0);
  const [invokedCount, setInvokedCount] = useState(0);
  const [lastArg, setLastArg] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { fillRef, play, cancel } = useMeterAnimation();

  const clearSyncTimer = () => {
    if (syncTimerRef.current !== null) {
      clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
  };

  const debouncedTrigger = useDebounceCallback(
    (callNumber: number) => {
      setInvokedCount((c) => c + 1);
      setLastArg(callNumber);
      setPending(false);
      clearSyncTimer();
    },
    DELAY_MS,
    {
      leading: edgeMode === "leading",
      trailing: edgeMode === "trailing",
    },
  );

  // pulseKey restarts the bar on every call, because pending stays true while calls keep coming in.
  useEffect(() => {
    if (pending) {
      play(0, 1, DELAY_MS);
    } else {
      cancel();
    }
  }, [pending, pulseKey, play, cancel]);

  useEffect(() => {
    return () => clearSyncTimer();
  }, []);

  const handleTrigger = () => {
    const next = rawCount + 1;
    setRawCount(next);
    debouncedTrigger(next);
    setPending(debouncedTrigger.isPending());
    setPulseKey((k) => k + 1);
    clearSyncTimer();
    syncTimerRef.current = setTimeout(() => {
      setPending(debouncedTrigger.isPending());
    }, DELAY_MS + 16);
  };

  const handleFlush = () => {
    debouncedTrigger.flush();
    setPending(debouncedTrigger.isPending());
    clearSyncTimer();
  };

  const handleCancel = () => {
    debouncedTrigger.cancel();
    setPending(false);
    clearSyncTimer();
  };

  const handleEdgeChange = (mode: EdgeMode) => {
    debouncedTrigger.cancel();
    setPending(false);
    clearSyncTimer();
    setEdgeMode(mode);
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Debounce edge mode"
          options={EDGE_MODES}
          value={edgeMode}
          onChange={handleEdgeChange}
        />
        <DemoPanel>
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs tabular-nums">
                <span className="text-muted-foreground">last arg </span>
                <span className="font-semibold text-foreground">
                  {lastArg !== null ? `#${lastArg}` : "—"}
                </span>
              </span>
              <Badge size="compact" variant={pending ? "warning" : "secondary"}>
                {pending ? "pending" : "idle"}
              </Badge>
            </div>
            <DemoMeter value={pending ? 1 : 0} fillRef={fillRef} />
          </div>
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          { label: "raw calls", value: String(rawCount) },
          { label: "invoked", value: String(invokedCount) },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={ZapIcon}
          onClick={handleTrigger}
          className="flex-1 font-mono"
        >
          Trigger (+1)
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={CheckCheckIcon}
          onClick={handleFlush}
          disabled={!pending || edgeMode === "leading"}
        >
          Flush
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={XIcon}
          onClick={handleCancel}
          disabled={!pending}
        >
          Cancel
        </Button>
      </CardFooter>
    </Card>
  );
}
