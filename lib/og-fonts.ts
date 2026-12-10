import { readFile } from "node:fs/promises";
import path from "node:path";

export interface OgFont {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 700;
  style: "normal";
}

const WEIGHTS = [400, 700] as const;

// Satori reads TTF, OTF and WOFF but not WOFF2, which is what next/font serves, so the fonts come
// from the fontsource package, which ships WOFF as well.
export function loadOgFonts(): Promise<Array<OgFont>> {
  return Promise.all(
    WEIGHTS.map(async (weight) => {
      const file = path.join(
        process.cwd(),
        "node_modules",
        "@fontsource",
        "jetbrains-mono",
        "files",
        `jetbrains-mono-latin-${weight}-normal.woff`,
      );
      const buffer = await readFile(file);
      return {
        name: "JetBrains Mono",
        data: new Uint8Array(buffer).buffer,
        weight,
        style: "normal" as const,
      };
    }),
  );
}
