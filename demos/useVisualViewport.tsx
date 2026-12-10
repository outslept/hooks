"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DemoReadout, DemoScreen, DemoStats, useRecentChange } from "@/components/demo-kit";
import { useVisualViewport } from "@/hooks/useVisualViewport";

export default function UseVisualViewportDemo() {
  const { width, height, scale, offsetLeft, offsetTop, pageTop } = useVisualViewport();

  // The viewport fires events in bursts (pinch, keyboard), so the screen stays "active" for as
  // long as they keep coming instead of restarting a flash on each one.
  const isActive = useRecentChange(
    `${width}|${height}|${scale}|${offsetLeft}|${offsetTop}|${pageTop}`,
  );

  const scaleX = width > 0 ? Math.min(1, Math.max(0.35, width / 1920)) : 0.75;
  const scaleY = height > 0 ? Math.min(1, Math.max(0.4, height / 1080)) : 0.75;
  const shiftX = Math.max(-16, Math.min(16, offsetLeft * 0.08));
  const shiftY = Math.max(-12, Math.min(12, offsetTop * 0.08));

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoScreen
          active={isActive}
          corners
          className="flex h-28 w-full items-center justify-center overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-20 w-48 border border-border-hover bg-background will-change-transform"
            style={{
              transform: `translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px, 0) scale3d(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)}, 1)`,
            }}
          />
          <DemoReadout
            live
            className="relative z-10"
            value={`${Math.round(width)} × ${Math.round(height)}`}
            caption="visual viewport, px"
            badge={
              <Badge variant="code" size="compact" className="tabular-nums">
                {scale.toFixed(2)}x
              </Badge>
            }
          />
        </DemoScreen>
        <Input
          type="text"
          size="compact"
          aria-label="Test virtual keyboard resize"
          placeholder="Focus to test virtual keyboard…"
          className="font-mono"
        />
      </CardContent>
      <DemoStats
        items={[
          {
            label: "offset (x, y)",
            value: `${Math.round(offsetLeft)}, ${Math.round(offsetTop)}px`,
          },
          { label: "page top", value: `${Math.round(pageTop)}px` },
        ]}
      />
    </Card>
  );
}
