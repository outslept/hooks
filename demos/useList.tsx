"use client";

import { useRef, useState } from "react";
import { ArrowUpDown, Plus, RotateCcw, Trash2 } from "lucide-react";
import { DemoLabel, DemoPanel, DemoSegmented, usePulse } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useList } from "@/hooks/useList";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

interface ListNode {
  id: number;
  label: string;
  rev: number;
}

const MAX_SLOTS = 4;

const INITIAL_ITEMS: Array<ListNode> = [
  { id: 1, label: "C-03", rev: 1 },
  { id: 2, label: "A-01", rev: 1 },
  { id: 3, label: "B-02", rev: 1 },
];

type InsertMode = "push" | "prepend";

const INSERT_OPTIONS: Array<DemoSegmentedOption<InsertMode>> = [
  { label: "push()", value: "push" },
  { label: "insertAt(0)", value: "prepend" },
];

const LETTERS = ["D", "E", "F", "G", "H", "J", "K", "L"];

const slotButtonClass =
  "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring pointer-hover:hover:bg-accent";

export default function UseListDemo() {
  const [items, { push, insertAt, updateAt, removeAt, sort, reset, clear }] =
    useList<ListNode>(INITIAL_ITEMS);
  const [insertMode, setInsertMode] = useState<InsertMode>("push");
  // Direction of the next sort, so the first click sorts ascending.
  const [nextAsc, setNextAsc] = useState(true);
  const seqRef = useRef(4);
  const frameRef = useRef<HTMLDivElement>(null);

  usePulse(frameRef, items);

  const handleAdd = () => {
    if (items.length >= MAX_SLOTS) {
      return;
    }

    const nextId = seqRef.current++;
    const prefix = LETTERS[(nextId - 4) % LETTERS.length] ?? "N";
    const nextItem: ListNode = {
      id: nextId,
      label: `${prefix}-${String(nextId).padStart(2, "0")}`,
      rev: 1,
    };

    if (insertMode === "push") {
      push(nextItem);
    } else {
      insertAt(0, nextItem);
    }
  };

  const handleSort = () => {
    const asc = nextAsc;
    setNextAsc(!asc);
    sort((a, b) => (asc ? a.label.localeCompare(b.label) : b.label.localeCompare(a.label)));
  };

  const handleBumpSlot = (index: number, current: ListNode) => {
    updateAt(index, { ...current, rev: current.rev + 1 });
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="List insert mode"
          options={INSERT_OPTIONS}
          value={insertMode}
          onChange={setInsertMode}
        />

        <div ref={frameRef}>
          <DemoPanel>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <DemoLabel>slots</DemoLabel>
                <DemoLabel>click a slot to bump it</DemoLabel>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {Array.from({ length: MAX_SLOTS }, (_, idx) => {
                  const entry = items[idx];

                  if (!entry) {
                    return (
                      <div
                        key={`empty-${idx}`}
                        className="flex h-14 flex-col items-center justify-center border border-dashed border-border font-mono text-2xs text-muted-foreground tabular-nums"
                      >
                        <span>[{idx}]</span>
                        <span>—</span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={entry.id}
                      className="flex h-14 flex-col border border-border bg-card font-mono tabular-nums"
                    >
                      <div className="flex items-center justify-between pl-1.5 text-2xs text-muted-foreground">
                        <span>[{idx}]</span>
                        <button
                          type="button"
                          onClick={() => removeAt(idx)}
                          aria-label={`Remove index ${idx}`}
                          className={`inline-flex size-5 items-center justify-center ${slotButtonClass}`}
                        >
                          ×
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleBumpSlot(idx, entry)}
                        className={`flex w-full flex-1 flex-col items-center justify-center leading-tight ${slotButtonClass}`}
                      >
                        <span className="text-xs font-bold text-foreground">{entry.label}</span>
                        <span className="text-2xs text-muted-foreground">v{entry.rev}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </DemoPanel>
        </div>
      </CardContent>

      <CardFooter className="justify-between gap-1.5 border-t">
        <div className="flex items-center gap-1.5">
          <Button
            variant="primary"
            size="compact"
            onClick={handleAdd}
            disabled={items.length >= MAX_SLOTS}
            leadingIcon={Plus}
          >
            Add
          </Button>
          <Button
            variant="secondary"
            size="compact"
            onClick={handleSort}
            disabled={items.length < 2}
            leadingIcon={ArrowUpDown}
          >
            Sort {nextAsc ? "A→Z" : "Z→A"}
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-compact"
            onClick={() => reset()}
            aria-label="Reset list"
          >
            <RotateCcw className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-compact"
            onClick={() => clear()}
            disabled={items.length === 0}
            aria-label="Clear list"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
