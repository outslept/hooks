"use client";

import { useRef, useState } from "react";
import { ArrowRight, RefreshCw, StepForward } from "lucide-react";
import { usePreviousDistinct } from "@/hooks/usePreviousDistinct";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoLabel, DemoPanel, DemoSegmented, DemoStats, usePulse } from "@/components/demo-kit";

type StatusItem = "idle" | "queue" | "run" | "done";

const STATUSES: Array<StatusItem> = ["idle", "queue", "run", "done"];
const STATUS_OPTIONS: Array<{ label: string; value: StatusItem }> = STATUSES.map((item) => ({
  label: item,
  value: item,
}));

export default function UsePreviousDistinctDemo() {
  const [status, setStatus] = useState<StatusItem>("idle");
  const [sameValueClicks, setSameValueClicks] = useState(0);
  const [renders, setRenders] = useState(1);
  const panelRef = useRef<HTMLDivElement>(null);
  const prevDistinctStatus = usePreviousDistinct(status);

  usePulse(panelRef, status);

  const handleSelect = (next: StatusItem) => {
    setRenders((r) => r + 1);
    if (next === status) {
      setSameValueClicks((c) => c + 1);
    } else {
      setSameValueClicks(0);
      setStatus(next);
    }
  };

  const handleCycleNext = () => {
    const currentIndex = STATUSES.indexOf(status);
    handleSelect(STATUSES[(currentIndex + 1) % STATUSES.length]);
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Select status"
          options={STATUS_OPTIONS}
          value={status}
          onChange={handleSelect}
        />
        <div ref={panelRef}>
          <DemoPanel>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
              <div className="flex flex-col gap-0.5">
                <DemoLabel>prev distinct</DemoLabel>
                <span className="font-mono text-lg font-bold text-muted-foreground">
                  {prevDistinctStatus ?? "undefined"}
                </span>
              </div>
              <ArrowRight aria-hidden className="size-3.5 text-muted-foreground" />
              <div className="flex flex-col items-end gap-0.5">
                <DemoLabel>current</DemoLabel>
                <span className="font-mono text-lg font-bold text-foreground">{status}</span>
              </div>
            </div>
          </DemoPanel>
        </div>
      </CardContent>
      <DemoStats
        items={[
          { label: "renders", value: String(renders) },
          { label: "same value", value: sameValueClicks > 0 ? `kept ×${sameValueClicks}` : "—" },
        ]}
      />
      <CardFooter className="gap-2 border-t">
        <Button
          variant="primary"
          size="compact"
          onClick={handleCycleNext}
          leadingIcon={StepForward}
          className="flex-1"
        >
          Next distinct
        </Button>
        <Button
          variant="secondary"
          size="compact"
          onClick={() => handleSelect(status)}
          leadingIcon={RefreshCw}
          className="flex-1"
        >
          Same value
        </Button>
      </CardFooter>
    </Card>
  );
}
