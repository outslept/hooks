"use client";

import { useState } from "react";
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, Ban, Crosshair } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoLabel, DemoPanel, DemoSegmented, DemoStats } from "@/components/demo-kit";
import { useRovingTabIndex } from "@/hooks/useRovingTabIndex";

const TOOLS = [
  { id: "left", label: "Left", icon: AlignLeft },
  { id: "center", label: "Center", icon: AlignCenter },
  { id: "right", label: "Right", icon: AlignRight },
  { id: "justify", label: "Justify", icon: AlignJustify },
] as const;

type LoopMode = "loop" | "clamp";

const LOOP_MODES: Array<{ label: string; value: LoopMode }> = [
  { label: "loop", value: "loop" },
  { label: "clamp", value: "clamp" },
];

export default function UseRovingTabIndexDemo() {
  const [loopMode, setLoopMode] = useState<LoopMode>("loop");
  const [disableThird, setDisableThird] = useState(false);
  const [lastKey, setLastKey] = useState("none");

  const { activeIndex, focusItem, getItemProps } = useRovingTabIndex({
    orientation: "horizontal",
    loop: loopMode === "loop",
  });

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Roving boundary behavior"
          options={LOOP_MODES}
          value={loopMode}
          onChange={setLoopMode}
        />
        <DemoPanel>
          <div className="flex flex-col gap-2">
            <div role="toolbar" aria-label="Text alignment" className="grid grid-cols-4 gap-1.5">
              {TOOLS.map((tool, index) => {
                const Icon = tool.icon;
                const isItemDisabled = index === 2 && disableThird;
                const isActive = activeIndex === index && !isItemDisabled;
                const itemProps = getItemProps<HTMLButtonElement>(index, {
                  disabled: isItemDisabled,
                  onKeyDown: (e) => {
                    if (
                      e.key === "ArrowLeft" ||
                      e.key === "ArrowRight" ||
                      e.key === "Home" ||
                      e.key === "End"
                    ) {
                      setLastKey(e.key);
                    }
                  },
                });
                return (
                  <button
                    key={tool.id}
                    type="button"
                    {...itemProps}
                    disabled={isItemDisabled}
                    // The visible text also carries the tabindex debug line, so name the control explicitly.
                    aria-label={tool.label}
                    data-active={isActive ? "" : undefined}
                    className="flex flex-col items-center justify-center gap-1 border border-border bg-card py-2 font-mono text-muted-foreground focus-visible:border-border-focus focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40 data-[active]:border-mark data-[active]:bg-mark data-[active]:font-semibold data-[active]:text-mark-foreground pointer-hover:hover:not-data-[active]:bg-accent pointer-hover:hover:not-data-[active]:text-foreground"
                  >
                    <Icon aria-hidden className="size-3.5" />
                    <span className="text-2xs lowercase">{tool.label}</span>
                    <span className="text-3xs tabular-nums">tab={itemProps.tabIndex}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between">
              <DemoLabel>{disableThird ? "item #3 skipped" : "all 4 enabled"}</DemoLabel>
              <DemoLabel>single tab stop</DemoLabel>
            </div>
          </div>
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          { label: "active index", value: `#${activeIndex} (${TOOLS[activeIndex]?.label})` },
          { label: "last key", value: lastKey },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={Crosshair}
          onClick={() => focusItem(activeIndex)}
          className="flex-1"
        >
          Focus toolbar
        </Button>
        <Button
          variant="secondary"
          size="compact"
          active={disableThird}
          leadingIcon={Ban}
          onClick={() => setDisableThird((prev) => !prev)}
        >
          {disableThird ? "Enable #3" : "Disable #3"}
        </Button>
      </CardFooter>
    </Card>
  );
}
