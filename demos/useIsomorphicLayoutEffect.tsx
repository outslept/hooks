"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { DemoPanel, DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const PRESETS = [
  "Measured synchronously before paint",
  "Zero layout flicker",
  "SSR-safe useLayoutEffect",
] as const;

type SizeId = "12" | "14" | "16";

const SIZE_OPTIONS: Array<DemoSegmentedOption<SizeId>> = [
  { label: "12px", value: "12" },
  { label: "14px", value: "14" },
  { label: "16px", value: "16" },
];

const SIZE_CLASS: Record<SizeId, string> = {
  "12": "text-xs",
  "14": "text-sm",
  "16": "text-base",
};

export default function UseIsomorphicLayoutEffectDemo() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [text, setText] = useState<string>(PRESETS[0]);
  const [size, setSize] = useState<SizeId>("12");
  const [rect, setRect] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  useIsomorphicLayoutEffect(() => {
    const node = boxRef.current;
    if (!node) {
      return;
    }

    const bounds = node.getBoundingClientRect();
    const width = Math.round(bounds.width);
    const height = Math.round(bounds.height);
    setRect((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
  }, [text, size]);

  const cyclePreset = () => {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- indexOf on a literal tuple only accepts its element type
    const currentIdx = PRESETS.indexOf(text as (typeof PRESETS)[number]);
    const nextIdx = (currentIdx + 1) % PRESETS.length;
    setText(PRESETS[nextIdx]);
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented label="Text size" options={SIZE_OPTIONS} value={size} onChange={setSize} />

        <DemoPanel>
          <div className="flex min-h-20 items-center justify-center">
            <div
              ref={boxRef}
              className="inline-flex max-w-full border border-dashed border-link bg-card px-3 py-2"
            >
              <span className={cn("text-center font-medium text-foreground", SIZE_CLASS[size])}>
                {text}
              </span>
            </div>
          </div>
        </DemoPanel>
      </CardContent>

      <DemoStats
        items={[
          { label: "width", value: `${rect.width}px` },
          { label: "height", value: `${rect.height}px` },
        ]}
      />

      <CardFooter className="border-t">
        <Button variant="secondary" size="compact" onClick={cyclePreset} className="w-full">
          Cycle preset
        </Button>
      </CardFooter>
    </Card>
  );
}
