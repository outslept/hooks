import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { OG_SIZE, OgCard } from "@/components/og-card";
import type { OgRow } from "@/components/og-card";
import { getHookGroups } from "@/lib/hook-index";
import { loadOgFonts } from "@/lib/og-fonts";
import { appName, appUrl, getPageImageUrl } from "@/lib/shared";
import { source } from "@/lib/source";

export const revalidate = false;

const SEPARATOR = " \u00b7 ";
const INSTALL_PREFIX = "npx shadcn@latest add @ohooks/";

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function getCardContent(page: NonNullable<ReturnType<typeof source.getPage>>) {
  const groups = getHookGroups();
  const host = appUrl.replace(/^https?:\/\//, "");

  if (page.slugs.length === 0) {
    const total = groups.reduce((sum, group) => sum + group.hooks.length, 0);
    const rows: Array<OgRow> = [
      {
        label: "what",
        text: `${total} react hooks you install as source, not as a dependency.`,
        maxLines: 3,
      },
      { label: "install", text: `${INSTALL_PREFIX}use-local-storage` },
      {
        label: "groups",
        text: groups
          .map((group) => group.label.toLowerCase())
          .filter(Boolean)
          .join(SEPARATOR),
      },
      { label: "docs", text: host, link: true },
    ];
    return { title: appName, rows };
  }

  const group = groups.find((item) => item.hooks.some((hook) => hook.url === page.url));
  const position = group ? group.hooks.findIndex((hook) => hook.url === page.url) + 1 : 0;
  const description = page.data.description?.replaceAll("`", "").trim();
  const rows: Array<OgRow> = [];
  if (description) {
    rows.push({ label: "what", text: description, maxLines: 3 });
  }
  rows.push({ label: "install", text: `${INSTALL_PREFIX}${page.slugs.join("/")}` });
  if (group) {
    rows.push({
      label: "group",
      text: `${group.label.toLowerCase()}${SEPARATOR}${pad(position)} / ${pad(group.hooks.length)}`,
    });
  }
  rows.push({ label: "docs", text: `${host}${page.url}`, link: true });
  return { title: page.data.title, rows };
}

export async function GET(_req: Request, { params }: RouteContext<"/og/docs/[...slug]">) {
  const { slug } = await params;
  const page = source.getPage(slug.slice(0, -1));
  if (!page) {
    notFound();
  }

  const { title, rows } = getCardContent(page);
  return new ImageResponse(<OgCard title={title} rows={rows} />, {
    ...OG_SIZE,
    fonts: await loadOgFonts(),
  });
}

export function generateStaticParams() {
  return source.getPages().map((page) => ({
    slug: getPageImageUrl(page).segments,
  }));
}
