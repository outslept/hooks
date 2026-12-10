"use client";
import * as React from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useAnimationFrame } from "@/hooks/useAnimationFrame";
import { DemoLabel, DemoPanel, DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { cn } from "@/lib/cn";

const TICKS = Array.from({ length: 60 }, (_, i) => i);

const FPS_OPTIONS: Array<DemoSegmentedOption<number | undefined>> = [
  { id: "max", label: "max", value: undefined },
  { label: "60", value: 60 },
  { label: "30", value: 30 },
  { label: "15", value: 15 },
];

export function UseAnimationFrameDemo() {
  const [fpsLimit, setFpsLimit] = React.useState<number | undefined>(undefined);
  const [time, setTime] = React.useState(0);
  const [deltaTime, setDeltaTime] = React.useState(0);
  const [frames, setFrames] = React.useState(0);

  const { isActive, toggle, stop } = useAnimationFrame(
    ({ deltaTime: dt }) => {
      setTime((prev) => prev + dt);
      setDeltaTime(dt);
      setFrames((prev) => prev + 1);
    },
    { immediate: true, fpsLimit },
  );

  const handleReset = () => {
    stop();
    setTime(0);
    setDeltaTime(0);
    setFrames(0);
  };

  const totalSeconds = time / 1000;
  const wholeSeconds = Math.floor(totalSeconds).toString().padStart(2, "0");
  const centiseconds = Math.floor((time % 1000) / 10)
    .toString()
    .padStart(2, "0");
  const progressAngle = ((time % 6000) / 6000) * 360;
  const activeTickIndex = Math.floor(((time % 6000) / 6000) * 60);
  const fps = deltaTime > 0 ? Math.min(240, Math.round(1000 / deltaTime)) : 0;

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="FPS limit"
          options={FPS_OPTIONS}
          value={fpsLimit}
          onChange={setFpsLimit}
        />
        <DemoPanel>
          <div className="relative mx-auto flex size-36 items-center justify-center">
            <svg viewBox="0 0 144 144" className="size-full overflow-visible" aria-hidden="true">
              {TICKS.map((tick) => {
                const isMajor = tick % 5 === 0;
                const isPassed = tick <= activeTickIndex && time > 0;
                return (
                  <line
                    key={tick}
                    x1="72"
                    y1={isMajor ? "6" : "8"}
                    x2="72"
                    y2={isMajor ? "13" : "12"}
                    transform={`rotate(${tick * 6} 72 72)`}
                    strokeWidth={isMajor ? "1.25" : "1"}
                    strokeLinecap="round"
                    className={cn(
                      "transition-colors duration-75",
                      isPassed
                        ? "stroke-foreground"
                        : isMajor
                          ? "stroke-border-hover"
                          : "stroke-border",
                    )}
                  />
                );
              })}
              <circle
                cx="72"
                cy="72"
                r="52"
                fill="none"
                strokeWidth="1"
                className="stroke-border-subtle"
              />
              <g transform={`rotate(${progressAngle} 72 72)`}>
                <circle
                  cx="72"
                  cy="20"
                  r="2.5"
                  className={isActive ? "fill-foreground" : "fill-muted-foreground"}
                />
              </g>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 select-none">
              <div className="flex items-baseline font-mono tracking-tight tabular-nums">
                <span className="text-2xl font-semibold text-foreground">{wholeSeconds}</span>
                <span className="text-sm font-medium text-muted-foreground">.{centiseconds}s</span>
              </div>
              <DemoLabel>{isActive && fps > 0 ? `${fps} fps` : "paused"}</DemoLabel>
            </div>
          </div>
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          { label: "delta time", value: `${deltaTime.toFixed(1)} ms` },
          { label: "frames", value: frames.toLocaleString() },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          size="compact"
          variant={isActive ? "secondary" : "primary"}
          leadingIcon={isActive ? Pause : Play}
          onClick={toggle}
          className="flex-1"
        >
          {isActive ? "Pause" : "Start"}
        </Button>
        <Button size="compact" variant="secondary" leadingIcon={RotateCcw} onClick={handleReset}>
          Reset
        </Button>
      </CardFooter>
    </Card>
  );
}

export default UseAnimationFrameDemo;
