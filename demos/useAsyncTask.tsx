"use client";
import * as React from "react";
import { Loader2, Play, RotateCcw, Square } from "lucide-react";
import { useAsyncTask } from "@/hooks/useAsyncTask";
import {
  DemoMeter,
  DemoScreen,
  DemoSegmented,
  DemoStats,
  useMeterAnimation,
  usePulse,
} from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

interface TaskPayload {
  id: number;
  timestamp: string;
}

const TASK_MS = 1500;

const OUTCOMES: Array<DemoSegmentedOption<boolean>> = [
  { id: "resolve", label: "resolve", value: false },
  { id: "reject", label: "reject", value: true },
];

export function UseAsyncTaskDemo() {
  const [shouldFail, setShouldFail] = React.useState(false);
  const [runId, setRunId] = React.useState(0);
  const stateRef = React.useRef<HTMLDivElement>(null);
  const { fillRef, play, cancel } = useMeterAnimation();

  const { run, abort, reset, status, data, error, isIdle, isPending } = useAsyncTask(
    async ({ signal }, fail: boolean): Promise<TaskPayload> => {
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(resolve, TASK_MS);
        signal.addEventListener(
          "abort",
          () => {
            clearTimeout(timer);
            reject(new DOMException("Aborted", "AbortError"));
          },
          { once: true },
        );
      });
      if (fail) {
        throw new Error("503 Service Unavailable");
      }
      return {
        id: Math.floor(Math.random() * 900 + 100),
        timestamp: new Date().toLocaleTimeString([], {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      };
    },
  );

  usePulse(stateRef, `${status}-${runId}`);

  // runId is a dependency so that a second run while pending restarts the bar.
  React.useEffect(() => {
    if (isPending) {
      play(0, 1, TASK_MS);
    } else {
      cancel();
    }
  }, [isPending, runId, play, cancel]);

  const handleRun = () => {
    setRunId((prev) => prev + 1);
    void run(shouldFail);
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Task outcome"
          options={OUTCOMES}
          value={shouldFail}
          onChange={setShouldFail}
        />
        <DemoScreen active={isPending} corners>
          <div
            ref={stateRef}
            className="flex h-28 w-full flex-col items-center justify-center gap-1.5 px-4 text-center font-mono tabular-nums"
          >
            {status === "idle" && (
              <>
                <Badge size="compact" variant="secondary">
                  standby
                </Badge>
                <span className="text-2xs text-muted-foreground">Ready to dispatch</span>
              </>
            )}
            {status === "pending" && (
              <>
                <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <Loader2 className="size-3.5 animate-spinner motion-reduce:animate-none" />
                  <span>Running…</span>
                </div>
                <span className="text-2xs text-muted-foreground">
                  {TASK_MS}ms · AbortController
                </span>
              </>
            )}
            {status === "success" && data && (
              <>
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-semibold text-foreground">#{data.id}</span>
                  <Badge size="compact" variant="code">
                    200 ok
                  </Badge>
                </div>
                <span className="text-2xs text-muted-foreground">Resolved at {data.timestamp}</span>
              </>
            )}
            {status === "error" && error && (
              <>
                <Badge size="compact" variant="destructive">
                  503 error
                </Badge>
                <span className="text-2xs text-muted-foreground">{error.message}</span>
              </>
            )}
            {status === "aborted" && (
              <>
                <Badge size="compact" variant="warning">
                  aborted
                </Badge>
                <span className="text-2xs text-muted-foreground">AbortSignal triggered</span>
              </>
            )}
          </div>
        </DemoScreen>
        <DemoMeter value={0} fillRef={fillRef} />
      </CardContent>
      <DemoStats
        items={[
          { label: "status", value: status },
          {
            label: "signal",
            value: status === "aborted" ? "aborted" : isPending ? "active" : "idle",
          },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          size="compact"
          variant="secondary"
          leadingIcon={Play}
          onClick={handleRun}
          className="flex-1"
        >
          Run
        </Button>
        <Button
          size="compact"
          variant={isPending ? "destructive" : "secondary"}
          leadingIcon={Square}
          disabled={!isPending}
          onClick={() => abort()}
        >
          Abort
        </Button>
        <Button
          size="compact"
          variant="secondary"
          leadingIcon={RotateCcw}
          disabled={isIdle}
          onClick={reset}
        >
          Reset
        </Button>
      </CardFooter>
    </Card>
  );
}

export default UseAsyncTaskDemo;
