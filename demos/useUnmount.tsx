"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoPanel, DemoReadout, DemoSegmented, DemoStats, usePulse } from "@/components/demo-kit";
import { useUnmount } from "@/hooks/useUnmount";

interface UnmountSnapshot {
  step: number;
  runs: number;
  time: string;
}

const MOUNT_OPTIONS = [
  { label: "mounted", value: true },
  { label: "unmounted", value: false },
];

function UnmountProbe({
  step,
  onFlushed,
}: {
  step: number;
  onFlushed: (capturedStep: number, time: string) => void;
}) {
  const activeRef = useRef(false);

  useEffect(() => {
    activeRef.current = true;
  }, []);

  useUnmount(() => {
    activeRef.current = false;
    const capturedStep = step;
    const time = new Date().toLocaleTimeString([], {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    // StrictMode runs this cleanup during its simulated unmount and then re-runs the effect
    // above. Deferring one microtask lets that re-run flip `activeRef` back, so only a real
    // unmount reports.
    queueMicrotask(() => {
      if (!activeRef.current) {
        onFlushed(capturedStep, time);
      }
    });
  });

  return null;
}

export default function UseUnmountDemo() {
  const [isMounted, setIsMounted] = useState(true);
  const [step, setStep] = useState(0);
  const [snapshot, setSnapshot] = useState<UnmountSnapshot | null>(null);
  const readoutRef = useRef<HTMLDivElement>(null);

  usePulse(readoutRef, `${isMounted}-${snapshot?.runs ?? 0}`);

  const handleFlushed = (capturedStep: number, time: string) => {
    setSnapshot((prev) => ({
      step: capturedStep,
      runs: (prev?.runs ?? 0) + 1,
      time,
    }));
  };

  const handleReset = () => {
    setIsMounted(true);
    setStep(0);
    setSnapshot(null);
  };

  const canReset = !isMounted || step > 0 || snapshot !== null;

  return (
    <Card className="w-full max-w-80">
      {isMounted && <UnmountProbe step={step} onFlushed={handleFlushed} />}
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="component"
          showLabel
          options={MOUNT_OPTIONS}
          value={isMounted}
          onChange={setIsMounted}
        />
        <DemoPanel>
          <DemoReadout
            ref={readoutRef}
            live
            value={isMounted ? "mounted" : "unmounted"}
            badge={
              isMounted ? undefined : (
                <Badge variant="default" size="compact">
                  flushed #{snapshot?.runs ?? 1}
                </Badge>
              )
            }
            caption={
              snapshot
                ? `captured state ${snapshot.step} at ${snapshot.time}`
                : "awaiting first unmount cleanup"
            }
          />
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          { label: "state", value: step },
          { label: "flushes", value: snapshot?.runs ?? 0 },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={Plus}
          disabled={!isMounted}
          onClick={() => setStep((current) => current + 1)}
          className="flex-1"
        >
          Bump state
        </Button>
        <Button
          variant="secondary"
          size="icon-compact"
          disabled={!canReset}
          onClick={handleReset}
          aria-label="Reset state"
        >
          <RotateCcw />
        </Button>
      </CardFooter>
    </Card>
  );
}
