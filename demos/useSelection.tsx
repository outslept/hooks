"use client";

import { useState } from "react";
import { CheckSquare, Minus, RotateCcw, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoChip, DemoPanel, DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useSelection } from "@/hooks/useSelection";

const FILES = ["useSelection.ts", "useBoolean.ts", "useStorage.ts", "useMedia.ts"] as const;
type FileItem = (typeof FILES)[number];

type SelectionMode = "multi" | "single";
const MODES: ReadonlyArray<DemoSegmentedOption<SelectionMode>> = [
  { label: "multi", value: "multi" },
  { label: "single", value: "single" },
];

export default function UseSelectionDemo() {
  const [mode, setMode] = useState<SelectionMode>("multi");
  const multiple = mode === "multi";

  const {
    selectedKeys,
    isSelected,
    isAllSelected,
    isPartiallySelected,
    isNoneSelected,
    toggle,
    toggleAll,
    selectRange,
    clear,
    setSelectedKeys,
  } = useSelection<FileItem>(FILES, {
    defaultValue: ["useSelection.ts"],
    multiple,
  });

  const handleModeChange = (next: SelectionMode) => {
    setMode(next);
    if (next === "single" && selectedKeys.length > 1) {
      setSelectedKeys([selectedKeys[0]]);
    }
  };

  const serialized =
    selectedKeys.length > 0 ? `[ ${selectedKeys.map((k) => `"${k}"`).join(", ")} ]` : "[]";
  const state = isAllSelected ? "all" : isNoneSelected ? "none" : "partial";

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Selection mode"
          options={MODES}
          value={mode}
          onChange={handleModeChange}
        />
        <DemoPanel className="flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-1.5">
            {FILES.map((file) => (
              <DemoChip key={file} pressed={isSelected(file)} onClick={() => toggle(file)}>
                <span className="truncate">{file}</span>
              </DemoChip>
            ))}
          </div>
          <p className="truncate border-t border-border pt-2.5 font-mono text-2xs text-muted-foreground">
            {serialized}
          </p>
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          { label: "selected", value: `${selectedKeys.length} / ${FILES.length}` },
          { label: "state", value: state },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={isAllSelected ? CheckSquare : isPartiallySelected ? Minus : Square}
          onClick={toggleAll}
          disabled={!multiple}
          className="flex-1"
        >
          Toggle all
        </Button>
        <Button
          variant="secondary"
          size="compact"
          onClick={() => selectRange(FILES[0], FILES[2])}
          disabled={!multiple}
        >
          Range 1–3
        </Button>
        <Button
          variant="tertiary"
          size="icon-compact"
          onClick={clear}
          disabled={isNoneSelected}
          aria-label="Clear selection"
        >
          <RotateCcw />
        </Button>
      </CardFooter>
    </Card>
  );
}
