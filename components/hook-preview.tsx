import fs from "node:fs/promises";
import path from "node:path";
import { demos } from "@/demos";
import { HighlightedCode } from "@/components/highlighted-code";
import { HookPreviewFrame } from "@/components/hook-preview-frame";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface HookPreviewProps {
  name: string;
}

export async function HookPreview({ name }: HookPreviewProps) {
  // Pages are prerendered, so a missing demo should fail the build, not ship an error string.
  if (!Object.hasOwn(demos, name)) {
    throw new Error(`HookPreview: no demo registered for "${name}" in demos/index.ts`);
  }

  const Demo = demos[name];
  const code = await fs.readFile(path.join(process.cwd(), "demos", `${name}.tsx`), "utf-8");

  return (
    <Tabs defaultValue="Preview" variant="underline" className="my-6 gap-3">
      <TabsList>
        <TabsTrigger value="Preview">Preview</TabsTrigger>
        <TabsTrigger value="Code">Code</TabsTrigger>
      </TabsList>
      <TabsContent value="Preview">
        <HookPreviewFrame>
          <Demo />
        </HookPreviewFrame>
      </TabsContent>
      <TabsContent value="Code">
        <HighlightedCode lang="tsx" code={code.trim()} />
      </TabsContent>
    </Tabs>
  );
}
