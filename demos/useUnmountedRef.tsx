"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  DemoMeter,
  DemoPanel,
  DemoReadout,
  DemoSegmented,
  DemoStats,
  useMeterAnimation,
  usePulse,
} from "@/components/demo-kit";
import { useUnmountedRef } from "@/hooks/useUnmountedRef";

type TaskPhase = "idle" | "pending" | "committed" | "guarded";

const TASK_MS = 1500;
const MOUNT_OPTIONS = [
  { label: "mounted", value: true },
  { label: "unmounted", value: false },
];

function WorkerProbe({
  runId,
  onPhaseChange,
}: {
  runId: number;
  onPhaseChange: (phase: TaskPhase, unmounted: boolean) => void;
}) {
  const isUnmountedRef = useUnmountedRef();
  const [, setSafeUpdates] = useState(0);

  useEffect(() => {
    const checkUnmounted = () => isUnmountedRef.current;
    onPhaseChange("idle", checkUnmounted());
    return () => {
      onPhaseChange("idle", checkUnmounted());
    };
  }, [isUnmountedRef, onPhaseChange]);

  useEffect(() => {
    if (runId === 0) {
      return;
    }
    onPhaseChange("pending", isUnmountedRef.current);
    // No cleanup on purpose: the timer has to outlive an unmount, otherwise there would be
    // nothing left for `isUnmountedRef` to guard against.
    window.setTimeout(() => {
      if (isUnmountedRef.current) {
        onPhaseChange("guarded", true);
        return;
      }
      setSafeUpdates((count) => count + 1);
      onPhaseChange("committed", false);
    }, TASK_MS);
  }, [runId, isUnmountedRef, onPhaseChange]);

  return null;
}

const PHASE_CAPTION: Record<TaskPhase, string> = {
  idle: "standby",
  pending: "1.5s task running: switch to unmounted now",
  committed: "resolved · setState executed safely",
  guarded: "resolved · setState skipped (guarded)",
};

export default function UseUnmountedRefDemo() {
  const [isMounted, setIsMounted] = useState(true);
  const [runId, setRunId] = useState(0);
  const [phase, setPhase] = useState<TaskPhase>("idle");
  const [refValue, setRefValue] = useState(false);
  const readoutRef = useRef<HTMLDivElement>(null);
  const { fillRef, play, cancel } = useMeterAnimation();

  const isPending = phase === "pending";

  usePulse(readoutRef, `${phase}-${refValue}`);

  useEffect(() => {
    // `hold` keeps the bar full until the timer settles the phase, so it cannot snap back first.
    if (phase === "pending") {
      play(0, 1, TASK_MS, { hold: true });
    } else {
      cancel();
    }
  }, [phase, runId, play, cancel]);

  const handlePhaseChange = useCallback((nextPhase: TaskPhase, unmounted: boolean) => {
    setRefValue(unmounted);
    setPhase((prev) => {
      if (prev === "pending" && nextPhase === "idle") {
        return "pending";
      }
      return nextPhase;
    });
  }, []);

  const handleRun = () => {
    if (!isMounted) {
      setIsMounted(true);
    }
    setRunId((id) => id + 1);
  };

  const handleReset = () => {
    setIsMounted(true);
    setRunId(0);
    setPhase("idle");
    setRefValue(false);
  };

  return (
    <Card className="w-full max-w-80">
      {isMounted && <WorkerProbe runId={runId} onPhaseChange={handlePhaseChange} />}
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="component"
          showLabel
          options={MOUNT_OPTIONS}
          value={isMounted}
          onChange={setIsMounted}
        />
        <DemoPanel className="flex flex-col gap-2">
          <DemoReadout ref={readoutRef} live value={phase} caption={PHASE_CAPTION[phase]} />
          <DemoMeter fillRef={fillRef} />
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          { label: "ref.current", value: String(refValue) },
          { label: "component", value: isMounted ? "mounted" : "unmounted" },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={Play}
          disabled={isPending}
          onClick={handleRun}
          className="flex-1"
        >
          Run 1.5s task
        </Button>
        <Button
          variant="secondary"
          size="icon-compact"
          // The in-flight timer cannot be cancelled by design, so a reset would be overruled by it.
          disabled={isPending || (phase === "idle" && isMounted)}
          onClick={handleReset}
          aria-label="Reset state"
        >
          <RotateCcw />
        </Button>
      </CardFooter>
    </Card>
  );
}
