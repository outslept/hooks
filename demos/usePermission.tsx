"use client";

import { useRef, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { usePermission } from "@/hooks/usePermission";
import type { ExtendedPermissionName } from "@/hooks/usePermission";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoReadout, DemoScreen, DemoSegmented, usePulse } from "@/components/demo-kit";

const PERMISSIONS: Array<{ label: string; value: ExtendedPermissionName }> = [
  { label: "geo", value: "geolocation" },
  { label: "notify", value: "notifications" },
  { label: "camera", value: "camera" },
  { label: "mic", value: "microphone" },
];

export default function UsePermissionDemo() {
  const [selected, setSelected] = useState<ExtendedPermissionName>("geolocation");
  const [isRequesting, setIsRequesting] = useState(false);
  const status = usePermission(selected);
  const frameRef = useRef<HTMLDivElement>(null);

  usePulse(frameRef, `${selected}:${status}`);

  const requestPermission = async () => {
    if (typeof window === "undefined" || isRequesting) {
      return;
    }
    setIsRequesting(true);
    try {
      if (selected === "geolocation" && "geolocation" in navigator) {
        await new Promise<void>((resolve) => {
          navigator.geolocation.getCurrentPosition(
            () => resolve(),
            () => resolve(),
            { timeout: 4000 },
          );
        });
      } else if (selected === "notifications" && "Notification" in window) {
        await Notification.requestPermission();
      } else if (
        (selected === "camera" || selected === "microphone") &&
        navigator.mediaDevices?.getUserMedia
      ) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: selected === "camera",
          audio: selected === "microphone",
        });
        stream.getTracks().forEach((track) => track.stop());
      }
    } catch {
      // A dismissed or denied prompt is a normal outcome; the hook's status already reflects it.
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Permission descriptor"
          options={PERMISSIONS}
          value={selected}
          onChange={setSelected}
        />
        <div ref={frameRef}>
          <DemoScreen active={status === "granted"}>
            <DemoReadout value={status} caption={selected} live />
          </DemoScreen>
        </div>
      </CardContent>
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          onClick={requestPermission}
          loading={isRequesting}
          disabled={isRequesting || status === "unsupported"}
          leadingIcon={ShieldCheck}
          className="w-full"
        >
          {isRequesting ? "Requesting…" : "Request access"}
        </Button>
      </CardFooter>
    </Card>
  );
}
