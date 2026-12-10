"use client";

import { useState } from "react";
import { Lock, Smartphone, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoReadout, DemoScreen, DemoSegmented, DemoStats } from "@/components/demo-kit";
import { useScreenOrientation } from "@/hooks/useScreenOrientation";

type LockTarget = "portrait" | "landscape";

const LOCK_TARGETS: Array<{ label: string; value: LockTarget }> = [
  { label: "portrait", value: "portrait" },
  { label: "landscape", value: "landscape" },
];

export default function UseScreenOrientationDemo() {
  const { type, angle, lock, unlock } = useScreenOrientation();
  const [target, setTarget] = useState<LockTarget>("portrait");
  const [statusNote, setStatusNote] = useState("ready");
  const [isLocked, setIsLocked] = useState(false);

  const handleLock = async () => {
    try {
      await lock(target);
      setIsLocked(true);
      setStatusNote(`locked → ${target}`);
    } catch (error) {
      setIsLocked(false);
      const raw = error instanceof Error ? error.message : "requires mobile fullscreen";
      setStatusNote(raw.replace(/^.*:\s*/, "").toLowerCase());
    }
  };

  const handleUnlock = () => {
    try {
      unlock();
      setIsLocked(false);
      setStatusNote("orientation unlocked");
    } catch (error) {
      setStatusNote(error instanceof Error ? error.message : "unlock failed");
    }
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Target lock orientation"
          options={LOCK_TARGETS}
          value={target}
          onChange={setTarget}
        />
        <DemoScreen active={isLocked}>
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center border border-border bg-card">
              <Smartphone
                aria-hidden
                className="size-4 transition-transform duration-200 ease-out motion-reduce:transition-none"
                style={{ transform: `rotate(${angle}deg)` }}
              />
            </div>
            <div className="min-w-0 flex-1">
              <DemoReadout value={type || "unknown"} caption={statusNote} live />
            </div>
          </div>
        </DemoScreen>
      </CardContent>
      <DemoStats
        items={[
          { label: "lock state", value: isLocked ? "locked" : "unlocked" },
          { label: "angle", value: `${angle}°` },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={Lock}
          onClick={handleLock}
          className="flex-1"
        >
          Lock {target}
        </Button>
        <Button variant="secondary" size="compact" leadingIcon={Unlock} onClick={handleUnlock}>
          {isLocked ? "Unlock" : "Release"}
        </Button>
      </CardFooter>
    </Card>
  );
}
