"use client";

import { useRef, useState } from "react";
import { CrosshairIcon, EyeOffIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { useFocus } from "@/hooks/useFocus";
import { DemoLabel, DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const FOCUS_OPTIONS: Array<DemoSegmentedOption<boolean>> = [
  { label: "all focus", value: false, id: "all" },
  { label: ":focus-visible", value: true, id: "visible" },
];

export default function UseFocusDemo() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [focusVisible, setFocusVisible] = useState<boolean>(false);
  const [focusCount, setFocusCount] = useState<number>(0);

  const { isFocused, focus, blur } = useFocus(inputRef, {
    focusVisible,
    onFocus: () => setFocusCount((c) => c + 1),
  });

  // mousedown (not pointerdown) is what moves focus, so that is the event to cancel:
  // the buttons must not steal focus from the input they control.
  const keepFocus = (e: React.MouseEvent) => e.preventDefault();

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Focus visible option"
          options={FOCUS_OPTIONS}
          value={focusVisible}
          onChange={setFocusVisible}
          keepFocus
        />
        <div
          className={cn(
            "flex flex-col gap-2 border bg-subtle p-3 transition-colors motion-reduce:transition-none",
            isFocused ? "border-link" : "border-border",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <DemoLabel>target input</DemoLabel>
            <Badge variant={isFocused ? "default" : "secondary"} size="compact">
              isFocused: {String(isFocused)}
            </Badge>
          </div>
          <Input
            ref={inputRef}
            size="compact"
            type="text"
            defaultValue="Focusable input target"
            aria-label="Focus target input"
            className="font-mono"
          />
        </div>
      </CardContent>
      <DemoStats
        items={[
          { label: "focus events", value: String(focusCount) },
          { label: "match mode", value: focusVisible ? "focus-visible" : "standard" },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={CrosshairIcon}
          onMouseDown={keepFocus}
          onClick={() => focus()}
          disabled={isFocused}
          className="flex-1 font-mono"
        >
          focus()
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={EyeOffIcon}
          onMouseDown={keepFocus}
          onClick={() => blur()}
          disabled={!isFocused}
          className="flex-1 font-mono"
        >
          blur()
        </Button>
      </CardFooter>
    </Card>
  );
}
