import "server-only";

import { createHighlights } from "fumadocs-core/highlight/highlights";
import { toJsx } from "fumadocs-core/utils/hast-to-jsx";
import { pierreDark, pierreLight } from "@pierre/highlights/themes";
import { CodeBlock } from "@/components/ui/code-block";
import type { CodeBlockProps } from "@/components/ui/code-block";

// Same themes as source.config.ts: fenced blocks in MDX and the blocks rendered here must colour identically.
const highlighter = createHighlights({
  themes: { light: pierreLight, dark: pierreDark },
});

export interface HighlightedCodeProps extends Omit<CodeBlockProps, "children" | "code" | "lang"> {
  code: string;
  lang: string;
}

export async function HighlightedCode({ code, lang, ...props }: HighlightedCodeProps) {
  const hast = await highlighter.codeToHast(code, { lang });

  return (
    <CodeBlock code={code} lang={lang} {...props}>
      {toJsx(hast, { components: {} })}
    </CodeBlock>
  );
}
