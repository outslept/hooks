"use client";

import { useRef, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoPanel, DemoSegmented, DemoStats } from "@/components/demo-kit";
import { useTextSelection } from "@/hooks/useTextSelection";

const SCOPES = ["scoped", "global"] as const;
type ScopeMode = (typeof SCOPES)[number];
const SCOPE_OPTIONS = SCOPES.map((mode) => ({ label: mode, value: mode }));

// A single string child keeps the paragraph one text node, which `selectSamplePhrase` relies on.
const PASSAGE =
  "React hooks compose browser APIs into declarative primitives with live bounding client rect coordinates.";
const SAMPLE_PHRASE = "declarative primitives";

export default function UseTextSelectionDemo() {
  const [scope, setScope] = useState<ScopeMode>("scoped");
  const passageRef = useRef<HTMLParagraphElement>(null);
  const { text, rect } = useTextSelection(scope === "scoped" ? passageRef : undefined);

  const trimmed = text.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
  const hasSelection = text.length > 0;
  const rectWidth = rect ? Math.round(rect.width) : 0;
  const rectHeight = rect ? Math.round(rect.height) : 0;

  const selectSamplePhrase = () => {
    const textNode = passageRef.current?.firstChild;
    if (!textNode || textNode.nodeType !== Node.TEXT_NODE) {
      return;
    }
    const startIndex = (textNode.textContent ?? "").indexOf(SAMPLE_PHRASE);
    if (startIndex === -1) {
      return;
    }
    const range = document.createRange();
    range.setStart(textNode, startIndex);
    range.setEnd(textNode, startIndex + SAMPLE_PHRASE.length);
    const selection = window.getSelection();
    if (!selection) {
      return;
    }
    selection.removeAllRanges();
    selection.addRange(range);
    document.dispatchEvent(new Event("selectionchange"));
  };

  const clearSelection = () => {
    const selection = window.getSelection();
    if (!selection) {
      return;
    }
    selection.removeAllRanges();
    document.dispatchEvent(new Event("selectionchange"));
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="selection scope"
          showLabel
          keepFocus
          options={SCOPE_OPTIONS}
          value={scope}
          onChange={setScope}
        />
        <DemoPanel className="flex flex-col gap-2">
          <p
            ref={passageRef}
            className="text-xs leading-relaxed text-foreground selection:bg-mark selection:text-mark-foreground"
          >
            {PASSAGE}
          </p>
          <div className="flex items-center justify-between gap-2 border-t border-border pt-2 font-mono text-2xs">
            <span
              className={
                hasSelection
                  ? "truncate font-semibold text-foreground"
                  : "truncate text-muted-foreground"
              }
            >
              {hasSelection ? `"${text}"` : "no active selection"}
            </span>
            <Badge variant="code" size="compact" className="shrink-0 tabular-nums">
              {rectWidth}×{rectHeight}px
            </Badge>
          </div>
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          { label: "characters", value: text.length },
          { label: "words", value: wordCount },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={Sparkles}
          onMouseDown={(event) => event.preventDefault()}
          onClick={selectSamplePhrase}
          className="flex-1"
        >
          Select sample
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={X}
          onMouseDown={(event) => event.preventDefault()}
          onClick={clearSelection}
          disabled={!hasSelection}
        >
          Clear
        </Button>
      </CardFooter>
    </Card>
  );
}
