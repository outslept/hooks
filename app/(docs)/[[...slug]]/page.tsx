import { findNeighbour } from "fumadocs-core/page-tree";
import { createRelativeLink } from "fumadocs-ui/mdx";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DocFrame } from "@/components/doc";
import { getMDXComponents } from "@/components/mdx";
import { cn } from "@/lib/cn";
import { appName, getPageImageUrl, getPageMarkdownUrl, gitConfig } from "@/lib/shared";
import { source } from "@/lib/source";

const pageLinkClass =
  "text-link underline decoration-link underline-offset-4 outline-none lowercase pointer-hover:hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring";

interface NeighbourProps {
  direction: "previous" | "next";
  href: string;
  name: React.ReactNode;
  // A lone cell takes the whole row instead of leaving an empty half beside it.
  sole: boolean;
}

function Neighbour({ direction, href, name, sole }: NeighbourProps) {
  const forward = direction === "next";
  const Arrow = forward ? ArrowRight : ArrowLeft;

  return (
    <Link
      href={href}
      rel={forward ? "next" : "prev"}
      className={cn(
        "flex min-w-0 flex-col gap-1 border-border px-4 py-3 outline-none",
        "pointer-hover:hover:bg-accent",
        "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        "not-first:border-t sm:not-first:border-t-0 sm:not-first:border-l",
        forward && "items-end text-right",
        sole && "sm:col-span-2",
      )}
    >
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground lowercase">
        {forward ? null : <Arrow aria-hidden="true" className="size-3.5" />}
        {direction}
        {forward ? <Arrow aria-hidden="true" className="size-3.5" /> : null}
      </span>
      {/* A hook name is an identifier, so it keeps its case. */}
      <span className="font-bold wrap-break-word">{name}</span>
    </Link>
  );
}

export default async function Page(props: PageProps<"/[[...slug]]">) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) {
    notFound();
  }

  const MDX = page.data.body;
  const markdownUrl = getPageMarkdownUrl(page).url;
  const githubUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/content/docs/${encodeURI(page.path)}`;
  const neighbours = findNeighbour(source.pageTree, page.url);
  const { previous, next } = neighbours;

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

      {(previous || next) && (
        <nav
          aria-label="Adjacent pages"
          className="mt-10 grid overflow-clip rounded-squircle border border-border sm:grid-cols-2"
        >
          {previous && (
            <Neighbour direction="previous" href={previous.url} name={previous.name} sole={!next} />
          )}
          {next && <Neighbour direction="next" href={next.url} name={next.name} sole={!previous} />}
        </nav>
      )}
    </DocFrame>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<"/[[...slug]]">): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) {
    notFound();
  }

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
