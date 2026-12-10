"use client";
import { useEffect, useState } from "react";
import { CheckCheckIcon, XIcon } from "lucide-react";
import { useDebounceValue } from "@/hooks/useDebounceValue";
import {
  DemoLabel,
  DemoMeter,
  DemoPanel,
  DemoSegmented,
  useMeterAnimation,
} from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const DELAY_OPTIONS: Array<DemoSegmentedOption<number>> = [
  { label: "500ms", value: 500 },
  { label: "1200ms", value: 1200 },
];

export default function UseDebounceValueDemo() {
  const [query, setQuery] = useState("react hooks");
  const [delay, setDelay] = useState<number>(500);
  const [isCancelled, setIsCancelled] = useState(false);

  const [debouncedQuery, controls] = useDebounceValue(query, delay);
  const { fillRef, play, cancel } = useMeterAnimation();

  const isPending = !isCancelled && query !== debouncedQuery;
  const showCancelled = isCancelled && query !== debouncedQuery;

  // query is a dependency so every keystroke restarts the bar.
  useEffect(() => {
    if (isPending) {
      play(0, 1, delay);
    } else {
      cancel();
    }
  }, [query, delay, isPending, play, cancel]);

  const handleFlush = () => {
    controls.flush();
    setIsCancelled(false);
  };

  const handleCancel = () => {
    controls.cancel();
    setIsCancelled(true);
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Debounce delay"
          options={DELAY_OPTIONS}
          value={delay}
          onChange={(next) => {
            setIsCancelled(false);
            setDelay(next);
          }}
        />
        <Input
          size="compact"
          type="text"
          value={query}
          onChange={(e) => {
            setIsCancelled(false);
            setQuery(e.target.value);
          }}
          placeholder="Type to debounce…"
          aria-label="Debounced input"
          className="font-mono"
        />
        <DemoPanel>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <DemoLabel>debounced output</DemoLabel>
              <Badge
                size="compact"
                variant={isPending ? "warning" : showCancelled ? "destructive" : "secondary"}
              >
                {isPending ? "pending" : showCancelled ? "cancelled" : "synced"}
              </Badge>
            </div>
            <p className="truncate font-mono text-xs font-semibold text-foreground">
              {debouncedQuery || "—"}
            </p>
            <DemoMeter value={isPending ? 1 : 0} fillRef={fillRef} />
          </div>
        </DemoPanel>
      </CardContent>
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={CheckCheckIcon}
          onClick={handleFlush}
          disabled={!isPending}
          className="flex-1"
        >
          Flush
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={XIcon}
          onClick={handleCancel}
          disabled={!isPending}
          className="flex-1"
        >
          Cancel
        </Button>
      </CardFooter>
    </Card>
  );
}
