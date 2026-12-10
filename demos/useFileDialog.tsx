"use client";

import { useState } from "react";
import { FolderOpenIcon, RotateCcwIcon } from "lucide-react";
import { useFileDialog } from "@/hooks/useFileDialog";
import { DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

type PresetId = "any" | "image" | "single";

const PRESETS: Record<PresetId, { accept: string; multiple: boolean }> = {
  any: { accept: "*", multiple: true },
  image: { accept: "image/*", multiple: true },
  single: { accept: "*", multiple: false },
};

const PRESET_OPTIONS: Array<DemoSegmentedOption<PresetId>> = [
  { label: "* (multi)", value: "any" },
  { label: "image/*", value: "image" },
  { label: "single", value: "single" },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function UseFileDialogDemo() {
  const [presetId, setPresetId] = useState<PresetId>("any");
  const [lastEvent, setLastEvent] = useState<"idle" | "selected" | "canceled">("idle");

  const preset = PRESETS[presetId];

  const { files, open, reset } = useFileDialog({
    accept: preset.accept,
    multiple: preset.multiple,
    onChange: (list) => {
      setLastEvent(list && list.length > 0 ? "selected" : "idle");
    },
    onCancel: () => {
      setLastEvent("canceled");
    },
  });

  const fileArray = files ? Array.from(files) : [];
  const hasFiles = fileArray.length > 0;
  const totalBytes = fileArray.reduce((sum, f) => sum + f.size, 0);

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="File dialog preset options"
          options={PRESET_OPTIONS}
          value={presetId}
          onChange={setPresetId}
        />
        {hasFiles ? (
          <ul
            tabIndex={0}
            aria-label="Selected files"
            className="flex max-h-28 flex-col gap-1.5 overflow-y-auto border border-border bg-subtle p-2 outline-none focus-visible:border-border-focus focus-visible:ring-2 focus-visible:ring-ring"
          >
            {fileArray.map((file, idx) => (
              <li
                key={`${file.name}-${file.lastModified}-${idx}`}
                className="flex items-center justify-between gap-2 border border-border bg-card px-2.5 py-1.5 font-mono text-2xs tabular-nums"
              >
                <span className="truncate font-medium text-foreground">{file.name}</span>
                <Badge variant="code" size="compact" className="shrink-0">
                  {formatBytes(file.size)}
                </Badge>
              </li>
            ))}
          </ul>
        ) : (
          <button
            type="button"
            onClick={() => open()}
            className="flex min-h-24 flex-col items-center justify-center gap-1.5 border border-dashed border-border bg-subtle px-3.5 py-4 text-center outline-none focus-visible:border-border-focus focus-visible:ring-2 focus-visible:ring-ring pointer-hover:hover:bg-accent"
          >
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs font-semibold text-foreground">files: null</span>
              <Badge variant="code" size="compact">
                {preset.accept}
              </Badge>
            </div>
            <span className="font-mono text-2xs text-muted-foreground">
              Click to open the native file picker
            </span>
          </button>
        )}
      </CardContent>
      <DemoStats
        items={[
          { label: "selected files", value: String(fileArray.length) },
          { label: "total size", value: hasFiles ? formatBytes(totalBytes) : "0 B" },
          { label: "dialog", value: lastEvent },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={FolderOpenIcon}
          onClick={() => open()}
          className="flex-1 font-mono"
        >
          open()
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={RotateCcwIcon}
          onClick={() => {
            reset();
            setLastEvent("idle");
          }}
          disabled={!hasFiles && lastEvent === "idle"}
          className="font-mono"
        >
          reset()
        </Button>
      </CardFooter>
    </Card>
  );
}
