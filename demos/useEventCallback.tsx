"use client";

import { memo, useEffect, useRef, useState } from "react";
import { PlayIcon, RefreshCwIcon } from "lucide-react";
import { useEventCallback } from "@/hooks/useEventCallback";
import { DemoLabel, DemoPanel, DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const MODE_OPTIONS: Array<DemoSegmentedOption<boolean>> = [
  { label: "stable", value: true, id: "stable" },
  { label: "inline", value: false, id: "inline" },
];

// The counter is written to the DOM instead of state: a state update would re-render the
// child itself and the demo would count its own bookkeeping.
const MemoizedChild = memo(function MemoizedChild({ onAction }: { onAction: () => void }) {
  const rendersRef = useRef(1);
  const lastActionRef = useRef(onAction);
  const countNodeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (lastActionRef.current !== onAction) {
      lastActionRef.current = onAction;
      rendersRef.current += 1;
      if (countNodeRef.current) {
        countNodeRef.current.textContent = String(rendersRef.current);
      }
    }
  }, [onAction]);

  return (
    <DemoPanel>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <DemoLabel>memo child renders</DemoLabel>
          <Badge variant="code" size="compact" className="tabular-nums">
            <span ref={countNodeRef}>1</span>
          </Badge>
        </div>
        <Button variant="secondary" size="compact" onClick={onAction} className="font-mono">
          fn()
        </Button>
      </div>
    </DemoPanel>
  );
});

export default function UseEventCallbackDemo() {
  const [text, setText] = useState("Payload v1");
  const [parentEdits, setParentEdits] = useState(1);
  const [useStable, setUseStable] = useState(true);
  const [lastLogged, setLastLogged] = useState<string>("Payload v1");
  const [invocations, setInvocations] = useState(0);

  const stableAction = useEventCallback(() => {
    setLastLogged(text);
    setInvocations((c) => c + 1);
  });

  const inlineAction = () => {
    setLastLogged(text);
    setInvocations((c) => c + 1);
  };

  const activeCallback = useStable ? stableAction : inlineAction;

  const updateText = (next: string) => {
    setText(next);
    setParentEdits((c) => c + 1);
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Callback reference stability mode"
          options={MODE_OPTIONS}
          value={useStable}
          onChange={setUseStable}
        />
        <Input
          size="compact"
          type="text"
          value={text}
          onChange={(e) => updateText(e.target.value)}
          placeholder="Type to update parent state..."
          aria-label="Parent state text"
          className="font-mono"
        />
        <MemoizedChild onAction={activeCallback} />
      </CardContent>
      <DemoStats
        items={[
          { label: "parent edits", value: String(parentEdits) },
          { label: `read #${invocations}`, value: `"${lastLogged}"` },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={RefreshCwIcon}
          onClick={() => updateText(`Payload v${parentEdits + 1}`)}
          className="flex-1"
        >
          Mutate parent
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={PlayIcon}
          onClick={activeCallback}
          className="flex-1"
        >
          Read latest
        </Button>
      </CardFooter>
    </Card>
  );
}
