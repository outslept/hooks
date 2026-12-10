import { createHighlights } from "fumadocs-core/highlight/highlights";
import { rehypeCodeFromHighlighter } from "fumadocs-core/mdx-plugins/rehype-code.core";
import { defineConfig } from "fumadocs-mdx/config";
import { pierreDark, pierreLight } from "@pierre/highlights/themes";
import { rehypeDocSections } from "./lib/rehype-doc-sections.mjs";

const highlighter = createHighlights({
  themes: {
    light: pierreLight,
    dark: pierreDark,
  },
});

export default defineConfig({
  mdxOptions: {
    // The default code plugin is built on shiki, which is not installed: highlighting goes through Pierre.
    rehypeCodeOptions: false,
    rehypePlugins: (plugins) => [
      () =>
        rehypeCodeFromHighlighter(({ transformers }) =>
          highlighter.override({ shikiTransformers: transformers }),
        ),
      ...plugins,
      // Last, so the Fumadocs plugins have already built headings, search records and the
      // table of contents from the original markup before it is wrapped into sections.
      rehypeDocSections,
    ],
  },
});
