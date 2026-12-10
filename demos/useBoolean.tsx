"use client";
import { Check, RefreshCw, X } from "lucide-react";
import { useBoolean } from "@/hooks/useBoolean";
import { DemoScreen } from "@/components/demo-kit";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { cn } from "@/lib/cn";

export function UseBooleanDemo() {
  const { value, setValue, setTrue, setFalse, toggle } = useBoolean(true);

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoScreen active={value} corners>
          <div className="flex h-24 w-full flex-col items-center justify-center gap-2.5">
            <span className="font-mono text-xl font-semibold text-foreground">{String(value)}</span>
            <button
              type="button"
              role="switch"
              aria-checked={value}
              aria-label="Toggle boolean via setValue"
              onClick={() => setValue((prev) => !prev)}
              className={cn(
                "inline-flex h-5 w-9 shrink-0 cursor-pointer items-center border p-0.5 outline-none select-none",
                "focus-visible:ring-2 focus-visible:ring-focus",
                value ? "border-link bg-mark" : "border-border-hover bg-control",
              )}
            >
              <span
                className={cn(
                  "block size-3.5 transition-transform duration-150 ease-out motion-reduce:transition-none",
                  value ? "translate-x-4 bg-mark-foreground" : "translate-x-0 bg-muted-foreground",
                )}
              />
            </button>
          </div>
        </DemoScreen>
      </CardContent>
      <CardFooter className="border-t">
        <Button
          size="compact"
          variant="primary"
          leadingIcon={RefreshCw}
          onClick={toggle}
          className="flex-1 font-mono"
        >
          toggle()
        </Button>
        <Button
          size="compact"
          variant="secondary"
          leadingIcon={Check}
          disabled={value}
          onClick={setTrue}
          className="font-mono"
        >
          setTrue
        </Button>
        <Button
          size="compact"
          variant="secondary"
          leadingIcon={X}
          disabled={!value}
          onClick={setFalse}
          className="font-mono"
        >
          setFalse
        </Button>
      </CardFooter>
    </Card>
  );
}

export default UseBooleanDemo;
