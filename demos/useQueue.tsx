"use client";

import { useRef, useState } from "react";
import { ArrowRight, Play, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoLabel, DemoPanel, DemoSegmented, DemoStats } from "@/components/demo-kit";
import { useQueue } from "@/hooks/useQueue";

const INITIAL_JOBS = ["#101", "#102", "#103"] as const;

type BatchSize = 1 | 2;

const BATCHES: Array<{ label: string; value: BatchSize; id: string }> = [
  { label: "+1", value: 1, id: "1" },
  { label: "+2", value: 2, id: "2" },
];

export default function UseQueueDemo() {
  const { queue, size, first, last, isEmpty, enqueue, dequeue, clear, reset } =
    useQueue<string>(INITIAL_JOBS);
  const [batchSize, setBatchSize] = useState<BatchSize>(1);
  const [lastDequeued, setLastDequeued] = useState<string | null>(null);
  const nextIdRef = useRef(104);

  const handleEnqueue = () => {
    const items: Array<string> = [];
    for (let i = 0; i < batchSize; i += 1) {
      items.push(`#${nextIdRef.current++}`);
    }
    enqueue(...items);
  };

  const handleDequeue = () => {
    const removed = dequeue();
    if (removed !== undefined) {
      setLastDequeued(removed);
    }
  };

  const handleReset = () => {
    nextIdRef.current = 104;
    setLastDequeued(null);
    reset();
  };

  const handleClear = () => {
    setLastDequeued(null);
    clear();
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Enqueue batch count"
          options={BATCHES}
          value={batchSize}
          onChange={setBatchSize}
        />
        <DemoPanel>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <DemoLabel>queue</DemoLabel>
              <DemoLabel>{`size ${size}`}</DemoLabel>
            </div>
            <div
              role="region"
              tabIndex={0}
              aria-label="Queue contents"
              className="flex min-h-7 items-center gap-1.5 overflow-x-auto py-1 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              {isEmpty ? (
                <span className="w-full text-center font-mono text-xs text-muted-foreground">
                  []
                </span>
              ) : (
                queue.map((job, index) => (
                  <div
                    key={job}
                    className="flex shrink-0 animate-in items-center gap-1.5 duration-150 fade-in motion-reduce:animate-none"
                  >
                    <Badge variant={index === 0 ? "default" : "code"} className="tabular-nums">
                      {job}
                    </Badge>
                    {index < queue.length - 1 && (
                      <ArrowRight aria-hidden className="size-3 text-muted-foreground" />
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          { label: "head", value: first ?? "undefined" },
          { label: "tail", value: last ?? "undefined" },
          { label: "last out", value: lastDequeued ?? "—" },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={Plus}
          onClick={handleEnqueue}
          className="flex-1 font-mono tabular-nums"
        >
          Enqueue +{batchSize}
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={Play}
          onClick={handleDequeue}
          disabled={isEmpty}
        >
          Dequeue
        </Button>
        <Button
          variant="secondary"
          size="icon-compact"
          onClick={handleReset}
          aria-label="Reset queue to initial jobs"
        >
          <RotateCcw />
        </Button>
        <Button
          variant="ghost"
          size="icon-compact"
          onClick={handleClear}
          disabled={isEmpty}
          aria-label="Clear queue"
        >
          <Trash2 />
        </Button>
      </CardFooter>
    </Card>
  );
}
