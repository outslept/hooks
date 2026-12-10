"use client";
import * as React from "react";
import { Check, Copy, RotateCcw } from "lucide-react";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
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

const RESET_OPTIONS: Array<DemoSegmentedOption<number>> = [
  { label: "1500ms", value: 1500 },
  { label: "3000ms", value: 3000 },
];

export function UseCopyToClipboardDemo() {
  const [text, setText] = React.useState("npx shadcn@latest add useCopyToClipboard");
  const [resetInterval, setResetInterval] = React.useState<number>(1500);
  const [copyPulse, setCopyPulse] = React.useState(0);

  const { isCopied, copiedText, copy, reset } = useCopyToClipboard({ resetInterval });
  const { fillRef, play, cancel } = useMeterAnimation();

  // copyPulse restarts the countdown when the text is copied again while still flagged as copied.
  React.useEffect(() => {
    if (isCopied) {
      play(1, 0, resetInterval);
    } else {
      cancel();
    }
  }, [isCopied, resetInterval, copyPulse, play, cancel]);

  const handleCopy = async () => {
    await copy(text);
    setCopyPulse((p) => p + 1);
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Reset interval"
          options={RESET_OPTIONS}
          value={resetInterval}
          onChange={setResetInterval}
        />
        <Input
          size="compact"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Text to copy"
          className="font-mono text-xs"
        />
        <DemoPanel>
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2 font-mono text-xs">
              <div className="flex min-w-0 items-center gap-1.5">
                <DemoLabel>buffer</DemoLabel>
                <span className="truncate font-medium text-foreground">{copiedText ?? "null"}</span>
              </div>
              <Badge size="compact" variant={isCopied ? "code" : "secondary"} className="shrink-0">
                {isCopied ? "copied" : "idle"}
              </Badge>
            </div>
            <DemoMeter value={isCopied ? 1 : 0} fillRef={fillRef} />
          </div>
        </DemoPanel>
      </CardContent>
      <CardFooter className="border-t">
        <Button
          size="compact"
          variant={isCopied ? "primary" : "secondary"}
          leadingIcon={isCopied ? Check : Copy}
          onClick={handleCopy}
          className="flex-1"
        >
          {isCopied ? "Copied!" : "Copy text"}
        </Button>
        <Button
          size="compact"
          variant="secondary"
          leadingIcon={RotateCcw}
          disabled={!isCopied && copiedText === null}
          onClick={reset}
        >
          Reset
        </Button>
      </CardFooter>
    </Card>
  );
}

export default UseCopyToClipboardDemo;
