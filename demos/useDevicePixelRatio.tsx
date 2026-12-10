"use client";
import { useState } from "react";
import { useDevicePixelRatio } from "@/hooks/useDevicePixelRatio";
import { DemoLabel, DemoPanel, DemoReadout, DemoSegmented } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Card, CardContent } from "@/components/ui/card";

const SIZE_OPTIONS: Array<DemoSegmentedOption<number>> = [
  { label: "64px", value: 64 },
  { label: "128px", value: 128 },
  { label: "256px", value: 256 },
];

export default function UseDevicePixelRatioDemo() {
  const dpr = useDevicePixelRatio({ defaultValue: 1 });
  const [cssSize, setCssSize] = useState<number>(128);

  const dpi = Math.round(dpr * 96);

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="CSS reference size"
          options={SIZE_OPTIONS}
          value={cssSize}
          onChange={setCssSize}
        />
        <DemoReadout live value={`${dpr.toFixed(2)}x`} caption={`${dpi} dpi`} />
        <DemoPanel>
          <div className="flex flex-col gap-2">
            <div className="h-2 max-w-full bg-mark" style={{ width: cssSize }} />
            <DemoLabel>{`${cssSize} css px = ${Math.round(cssSize * dpr)} device px`}</DemoLabel>
          </div>
        </DemoPanel>
        <p className="font-mono text-2xs text-muted-foreground">
          Zoom the browser or move the window across displays to see the ratio change.
        </p>
      </CardContent>
    </Card>
  );
}
