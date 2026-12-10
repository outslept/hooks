"use client";

import { useRef, useState } from "react";
import { Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoSegmented, DemoStats, DemoTextarea } from "@/components/demo-kit";
import { useTextareaAutosize } from "@/hooks/useTextareaAutosize";

const MAX_HEIGHT_OPTIONS = [72, 96, 120].map((px) => ({ label: `${px}px`, value: px }));
const MIN_HEIGHT = 38;
const EXTRA_LINES = [
  "Measures scrollHeight in layout effect",
  "Clamps smoothly at maxHeight bound",
  "Enables overflow-y scroll when full",
  "Recalculates on window resize events",
];

export default function UseTextareaAutosizeDemo() {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState("Auto-growing textarea primitive");
  const [maxHeight, setMaxHeight] = useState(96);
  const [currentHeight, setCurrentHeight] = useState(MIN_HEIGHT);

  const { resize } = useTextareaAutosize(textareaRef, value, {
    minHeight: MIN_HEIGHT,
    maxHeight,
    onResize: (height) => setCurrentHeight(Math.round(height)),
  });

  const lineCount = value ? value.split("\n").length : 1;

  const handleAppendLine = () => {
    const nextLine = EXTRA_LINES[(lineCount - 1) % EXTRA_LINES.length];
    setValue((prev) =>
      prev.length > 0 ? `${prev}\nLine ${lineCount + 1}: ${nextLine}` : `Line 1: ${nextLine}`,
    );
  };

  const handleReset = () => {
    setValue("");
    resize();
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="max height"
          showLabel
          options={MAX_HEIGHT_OPTIONS}
          value={maxHeight}
          onChange={setMaxHeight}
        />
        <DemoTextarea
          ref={textareaRef}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-label="Auto-growing textarea"
          placeholder="Type or add lines..."
          rows={1}
        />
      </CardContent>
      <DemoStats
        items={[
          { label: "lines", value: lineCount },
          { label: "height / max", value: `${currentHeight}px / ${maxHeight}px` },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={Plus}
          onClick={handleAppendLine}
          className="flex-1"
        >
          Add line
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={RotateCcw}
          onClick={handleReset}
          disabled={value.length === 0}
        >
          Clear
        </Button>
      </CardFooter>
    </Card>
  );
}
