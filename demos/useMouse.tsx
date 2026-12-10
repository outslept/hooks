"use client";

import { useEffect, useRef, useState } from "react";
import { Crosshair } from "lucide-react";
import { cn } from "@/lib/cn";
import { DemoSegmented, DemoStats, prefersReducedMotion } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useMouse } from "@/hooks/useMouse";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

type SpaceId = "element" | "client" | "page" | "screen";

const SPACE_OPTIONS: Array<DemoSegmentedOption<SpaceId>> = [
  { label: "element", value: "element" },
  { label: "client", value: "client" },
  { label: "page", value: "page" },
  { label: "screen", value: "screen" },
];

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export default function UseMouseDemo() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [space, setSpace] = useState<SpaceId>("element");
  const [isInside, setIsInside] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });

  const {
    x,
    y,
    clientX,
    clientY,
    screenX,
    screenY,
    elementX,
    elementY,
    elementPositionX,
    elementPositionY,
  } = useMouse(stageRef);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) {
      return;
    }

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setStageSize({ width: rect.width, height: rect.height });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  const hasMoved = clientX !== 0 || clientY !== 0 || x !== 0 || y !== 0;
  // The label follows the pointer with an offset, which is movement, so it is dropped under reduced motion.
  const parallax =
    hasMoved && stageSize.width > 0 && stageSize.height > 0 && !prefersReducedMotion();

  let offsetX = 0;
  let offsetY = 0;

  if (parallax) {
    offsetX = clamp((elementX - stageSize.width / 2) * 0.18, -28, 28);
    offsetY = clamp((elementY - stageSize.height / 2) * 0.18, -14, 14);
  }

  const coords =
    space === "element"
      ? { x: Math.round(elementX), y: Math.round(elementY), prefix: "el" }
      : space === "client"
        ? { x: Math.round(clientX), y: Math.round(clientY), prefix: "vp" }
        : space === "page"
          ? { x: Math.round(x), y: Math.round(y), prefix: "doc" }
          : { x: Math.round(screenX), y: Math.round(screenY), prefix: "scr" };

  const triggerSamplePoint = () => {
    if (typeof window === "undefined" || !stageRef.current) {
      return;
    }

    const rect = stageRef.current.getBoundingClientRect();
    const randX = Math.round(rect.left + rect.width * (0.2 + Math.random() * 0.6));
    const randY = Math.round(rect.top + rect.height * (0.2 + Math.random() * 0.6));

    window.dispatchEvent(
      new MouseEvent("mousemove", {
        bubbles: true,
        clientX: randX,
        clientY: randY,
        screenX: randX,
        screenY: randY,
      }),
    );
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Coordinate space"
          options={SPACE_OPTIONS}
          value={space}
          onChange={setSpace}
        />

        <div
          ref={stageRef}
          onPointerEnter={() => setIsInside(true)}
          onPointerLeave={() => setIsInside(false)}
          className={cn(
            "relative flex h-28 w-full cursor-crosshair items-center justify-center overflow-hidden border bg-subtle transition-colors select-none motion-reduce:transition-none",
            isInside ? "border-link" : "border-border",
          )}
        >
          <div
            style={{ transform: `translate3d(${offsetX}px, ${offsetY}px, 0)` }}
            className="flex flex-col items-center justify-center gap-1.5 border border-border bg-card px-4 py-2"
          >
            <div className="flex items-baseline gap-2.5 font-mono text-base font-bold tracking-tight text-foreground tabular-nums">
              <span>
                <span className="mr-1 text-2xs font-normal text-muted-foreground">
                  {coords.prefix}X
                </span>
                {coords.x}
              </span>
              <span className="text-border">/</span>
              <span>
                <span className="mr-1 text-2xs font-normal text-muted-foreground">
                  {coords.prefix}Y
                </span>
                {coords.y}
              </span>
            </div>
            <Badge variant={isInside ? "default" : "secondary"} size="compact">
              {isInside ? "tracking" : "hover the stage"}
            </Badge>
          </div>
        </div>
      </CardContent>

      <DemoStats
        items={[
          { label: "element xy", value: `${Math.round(elementX)}, ${Math.round(elementY)}` },
          {
            label: "origin",
            value: `${Math.round(elementPositionX)}, ${Math.round(elementPositionY)}`,
          },
        ]}
      />

      <CardFooter className="border-t">
        <Button
          variant="secondary"
          size="compact"
          onClick={triggerSamplePoint}
          leadingIcon={Crosshair}
          className="w-full"
        >
          Sample point
        </Button>
      </CardFooter>
    </Card>
  );
}
