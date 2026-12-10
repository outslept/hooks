"use client";
import { useState } from "react";
import type { DragEvent as ReactDragEvent } from "react";
import { FileCodeIcon, ImageIcon, RotateCcwIcon, UploadIcon } from "lucide-react";
import { useDropZone } from "@/hooks/useDropZone";
import { DemoSegmented } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { cn } from "@/lib/cn";

type AcceptFilter = "*/*" | "image/*";

const ACCEPT_OPTIONS: Array<DemoSegmentedOption<AcceptFilter>> = [
  { label: "*/*", value: "*/*" },
  { label: "image/*", value: "image/*" },
];

export default function UseDropZoneDemo() {
  const [accept, setAccept] = useState<AcceptFilter>("image/*");
  const [rejectedName, setRejectedName] = useState<string | null>(null);

  const { isOver, isInvalid, files, clearFiles, getRootProps } = useDropZone({
    accept,
    multiple: true,
    onDrop: () => {
      setRejectedName(null);
    },
    onDropRejected: (rejected) => {
      setRejectedName(rejected[0]?.name ?? "file");
    },
  });

  const rootProps = getRootProps();

  // Synthetic drop: real file drags cannot be scripted, so feed the handler a fake event.
  const simulateDrop = (name: string, type: string, sizeBytes: number) => {
    if (typeof DataTransfer === "undefined") {
      return;
    }
    const dt = new DataTransfer();
    const content = new Uint8Array(sizeBytes);
    dt.items.add(new File([content], name, { type }));
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion, quality/no-chained-type-assertions -- minimal DragEvent double: the demo only needs preventDefault, stopPropagation and dataTransfer
    rootProps.onDrop({
      preventDefault() {},
      stopPropagation() {},
      dataTransfer: dt,
    } as unknown as ReactDragEvent<HTMLElement>);
  };

  const handleClear = () => {
    clearFiles();
    setRejectedName(null);
  };

  const latestFile = files.at(-1);
  const hasDanger = isInvalid || rejectedName !== null;

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Accepted MIME filter"
          options={ACCEPT_OPTIONS}
          value={accept}
          onChange={(next) => {
            setAccept(next);
            setRejectedName(null);
          }}
        />
        <div
          {...rootProps}
          className={cn(
            "flex min-h-24 flex-col items-center justify-center gap-1.5 border border-dashed bg-subtle px-3.5 py-4 text-center select-none",
            hasDanger ? "border-destructive" : isOver ? "border-link" : "border-border-hover",
          )}
        >
          {isOver ? (
            <>
              <Badge variant={isInvalid ? "destructive" : "code"} size="compact">
                {isInvalid ? "invalid mime" : "release to drop"}
              </Badge>
              <span className="font-mono text-2xs text-muted-foreground">accept: {accept}</span>
            </>
          ) : rejectedName ? (
            <>
              <div className="flex items-center gap-1.5">
                <Badge variant="destructive" size="compact">
                  rejected
                </Badge>
                <span className="max-w-40 truncate font-mono text-xs font-semibold text-destructive">
                  {rejectedName}
                </span>
              </div>
              <span className="font-mono text-2xs text-muted-foreground">requires {accept}</span>
            </>
          ) : latestFile ? (
            <>
              <div className="flex items-center gap-1.5">
                <span className="max-w-44 truncate font-mono text-xs font-semibold text-foreground">
                  {latestFile.name}
                </span>
                {files.length > 1 && (
                  <Badge variant="code" size="compact" className="tabular-nums">
                    +{files.length - 1}
                  </Badge>
                )}
              </div>
              <span className="font-mono text-2xs text-muted-foreground tabular-nums">
                {latestFile.type || "unknown"} · {Math.max(1, Math.round(latestFile.size / 1024))}{" "}
                KB
              </span>
            </>
          ) : (
            <>
              <div className="flex items-center gap-1.5 text-foreground">
                <UploadIcon className="size-3.5 text-muted-foreground" />
                <span className="font-mono text-xs font-semibold">drop files here</span>
              </div>
              <span className="font-mono text-2xs text-muted-foreground">accept: {accept}</span>
            </>
          )}
        </div>
      </CardContent>
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={ImageIcon}
          onClick={() => simulateDrop("frame.png", "image/png", 18_432)}
          className="flex-1 font-mono"
        >
          .png
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={FileCodeIcon}
          onClick={() => simulateDrop("config.json", "application/json", 4096)}
          className="flex-1 font-mono"
        >
          .json
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={RotateCcwIcon}
          onClick={handleClear}
          disabled={files.length === 0 && rejectedName === null}
        >
          Clear
        </Button>
      </CardFooter>
    </Card>
  );
}
