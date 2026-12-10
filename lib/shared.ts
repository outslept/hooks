export const appName = "ohooks";
export const appDescription = "react hooks by outslept.";
export const appUrl =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || "https://ohooks.vercel.app";
export const registryBaseUrl = `${appUrl}/r`;

export const docsRoute = "/";
export const docsImageRoute = "/og/docs";
export const docsContentRoute = "/llms.mdx/docs";

export const gitConfig = {
  user: "outslept",
  repo: "ohooks",
  branch: "main",
};

// Structural on purpose: importing the page type from `@/lib/source` would
// create a cycle, because the loader there reads `docsRoute` from this module.
interface PageWithSlugs {
  readonly slugs: ReadonlyArray<string>;
}

export function getPageImageUrl(page: PageWithSlugs) {
  const segments = [...page.slugs, "image.png"];

  return {
    segments,
    url: `${docsImageRoute}/${segments.join("/")}`,
  };
}

export function getPageMarkdownUrl(page: PageWithSlugs) {
  const segments = [...page.slugs, "content.md"];

  return {
    segments,
    url: `${docsContentRoute}/${segments.join("/")}`,
  };
}
