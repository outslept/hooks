import { findNeighbour } from "fumadocs-core/page-tree";
import { createRelativeLink } from "fumadocs-ui/mdx";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DocFrame } from "@/components/doc";
import { getMDXComponents } from "@/components/mdx";
import { Button } from "@/components/ui/button";
import { appName, getPageImageUrl, getPageMarkdownUrl, gitConfig } from "@/lib/shared";
import { source } from "@/lib/source";

const pageLinkClass =
  "text-link underline decoration-link underline-offset-4 outline-none lowercase pointer-hover:hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring";

export default async function Page(props: PageProps<"/[[...slug]]">) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;
  const markdownUrl = getPageMarkdownUrl(page).url;
  const githubUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/content/docs/${encodeURI(page.path)}`;
  const neighbours = findNeighbour(source.pageTree, page.url);

  return (
    <DocFrame>
      <header className="flex flex-col gap-3 pb-10">
        <h1 className="text-xl font-bold wrap-break-word">{page.data.title}</h1>
        {page.data.description && (
          <p className="max-w-(--doc-prose-measure) text-muted-foreground">
            {page.data.description}
          </p>
        )}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <a href={githubUrl} target="_blank" rel="noreferrer" className={pageLinkClass}>
            edit on github
          </a>
          <a href={markdownUrl} className={pageLinkClass}>
            markdown
          </a>
        </div>
      </header>

      <div className="doc-prose">
        <MDX
          components={getMDXComponents({
            a: createRelativeLink(source, page),
          })}
        />
      </div>

      <nav
        aria-label="Adjacent pages"
        className="mt-10 flex items-center justify-between gap-4 border-t border-border pt-6"
      >
        {neighbours.previous ? (
          <Button variant="secondary" render={<Link href={neighbours.previous.url} />}>
            <ArrowLeft className="text-muted-foreground" />
            <span>{neighbours.previous.name}</span>
          </Button>
        ) : (
          <div />
        )}
        {neighbours.next ? (
          <Button variant="secondary" render={<Link href={neighbours.next.url} />}>
            <span>{neighbours.next.name}</span>
            <ArrowRight className="text-muted-foreground" />
          </Button>
        ) : (
          <div />
        )}
      </nav>
    </DocFrame>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<"/[[...slug]]">): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const image = getPageImageUrl(page).url;

  return {
    title: page.data.title,
    description: page.data.description,
    alternates: { canonical: page.url },
    openGraph: {
      type: "article",
      url: page.url,
      siteName: appName,
      title: page.data.title,
      description: page.data.description,
      images: image,
    },
    twitter: {
      card: "summary_large_image",
      title: page.data.title,
      description: page.data.description,
      images: image,
    },
  };
}
