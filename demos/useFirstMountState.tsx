"use client";

import { useState } from "react";
import { RefreshCwIcon, RotateCcwIcon } from "lucide-react";
import { useFirstMountState } from "@/hooks/useFirstMountState";
import { DemoReadout, DemoStats } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

interface ProbeReadoutProps {
  instanceId: number;
  renderPass: number;
}

function ProbeReadout({ instanceId, renderPass }: ProbeReadoutProps) {
  const isFirstMount = useFirstMountState();

  return (
    <>
      <CardContent className="flex flex-col gap-3">
        <Badge variant="code" size="compact" className="w-fit tabular-nums">
          instance #{instanceId}
        </Badge>
        <DemoReadout value={String(isFirstMount)} caption="first mount state" />
      </CardContent>
      <DemoStats
        items={[
          { label: "render pass", value: `#${renderPass}` },
          { label: "mount cycle", value: `#${instanceId}` },
        ]}
      />
    </>
  );
}

export default function UseFirstMountStateDemo() {
  const [instanceId, setInstanceId] = useState(1);
  const [renderPass, setRenderPass] = useState(1);

  return (
    <Card className="w-full max-w-80">
      <ProbeReadout key={instanceId} instanceId={instanceId} renderPass={renderPass} />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={RefreshCwIcon}
          onClick={() => setRenderPass((r) => r + 1)}
          className="flex-1"
        >
          Re-render
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={RotateCcwIcon}
          onClick={() => {
            setInstanceId((id) => id + 1);
            setRenderPass(1);
          }}
          className="flex-1"
        >
          Remount
        </Button>
      </CardFooter>
    </Card>
  );
}
