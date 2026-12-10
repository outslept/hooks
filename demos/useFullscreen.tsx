"use client";

import { useRef, useState } from "react";
import { MaximizeIcon, MinimizeIcon } from "lucide-react";
import { useFullscreen } from "@/hooks/useFullscreen";
import { DemoReadout, DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

type TargetMode = "element" | "document";

const TARGET_OPTIONS: Array<DemoSegmentedOption<TargetMode>> = [
  { label: "element", value: "element" },
  { label: "document", value: "document" },
];

export default function UseFullscreenDemo() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [targetMode, setTargetMode] = useState<TargetMode>("element");
  const [enterCount, setEnterCount] = useState<number>(0);

  const { isFullscreen, isSupported, enter, exit, toggle } = useFullscreen(
    targetMode === "element" ? cardRef : undefined,
    {
      onEnter: () => setEnterCount((c) => c + 1),
    },
  );

  return (
    <Card
      ref={cardRef}
      className="w-full max-w-80 fullscreen:m-auto fullscreen:max-w-md fullscreen:justify-center"
    >
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Fullscreen target"
          options={TARGET_OPTIONS}
          value={targetMode}
          onChange={(mode) => {
            if (isFullscreen) {
              void exit();
            }
            setTargetMode(mode);
          }}
        />
        <DemoReadout
          live
          value={isFullscreen ? "fullscreen" : "windowed"}
          caption="viewport state"
        />
      </CardContent>
      <DemoStats
        items={[
          { label: "api supported", value: String(isSupported) },
          { label: "enter count", value: String(enterCount) },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={isFullscreen ? MinimizeIcon : MaximizeIcon}
          onClick={() => void toggle()}
          disabled={!isSupported}
          className="flex-1 font-mono"
        >
          toggle()
        </Button>
        <Button
          variant="secondary"
          size="compact"
          onClick={() => void enter()}
          disabled={!isSupported || isFullscreen}
          className="font-mono"
        >
          enter()
        </Button>
        <Button
          variant="secondary"
          size="compact"
          onClick={() => void exit()}
          disabled={!isSupported || !isFullscreen}
          className="font-mono"
        >
          exit()
        </Button>
      </CardFooter>
    </Card>
  );
}
