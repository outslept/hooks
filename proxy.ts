import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { isMarkdownPreferred, rewritePath } from "fumadocs-core/negotiation";
import { docsContentRoute, docsRoute } from "@/lib/shared";

// A root docs route would otherwise yield "//*path", which never matches.
const docsBase = docsRoute === "/" ? "" : docsRoute;

// oxlint-disable-next-line typescript/unbound-method -- rewritePath returns standalone closures; destructuring is the documented usage
const { rewrite: rewriteDocsMp } = rewritePath(
  `${docsBase}/*path`,
  `${docsContentRoute}/*path/content.md`,
);
// oxlint-disable-next-line typescript/unbound-method -- rewritePath returns standalone closures; destructuring is the documented usage
const { rewrite: rewriteSuffixMd } = rewritePath(
  `${docsBase}/*path.md`,
  `${docsContentRoute}/*path/content.md`,
);

function isShadcnCliRequest(request: NextRequest): boolean {
  const accept = request.headers.get("accept") ?? "";
  const userAgent = request.headers.get("user-agent") ?? "";
  return (
    accept.includes("application/vnd.shadcn.v1+json") ||
    userAgent === "shadcn" ||
    userAgent.startsWith("shadcn/")
  );
}

const addVaryHeaders = (response: NextResponse) => {
  response.headers.set("Vary", "Accept, User-Agent");
  return response;
};

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // With a root docs route the catch-all pattern matches every path, so registry files must bypass rewriting.
  if (pathname.startsWith("/r/")) {
    return addVaryHeaders(NextResponse.next());
  }

  if (isShadcnCliRequest(request)) {
    const segments = pathname.split("/").filter(Boolean);
    const lastSegment = segments.at(-1);
    const targetItem = lastSegment || "all";
    const destination = targetItem.endsWith(".json") ? `/r/${targetItem}` : `/r/${targetItem}.json`;
    return addVaryHeaders(NextResponse.rewrite(new URL(destination, request.nextUrl)));
  }

  if (pathname.endsWith(".md")) {
    const result = rewriteSuffixMd(pathname);
    if (result) {
      return addVaryHeaders(NextResponse.rewrite(new URL(result, request.nextUrl)));
    }
  }

  if (isMarkdownPreferred(request)) {
    // "/*path" requires at least one segment, so the docs index needs its own rule.
    const result =
      pathname === docsRoute ? `${docsContentRoute}/content.md` : rewriteDocsMp(pathname);
    if (result) {
      return addVaryHeaders(NextResponse.rewrite(new URL(result, request.nextUrl)));
    }
  }

  return addVaryHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|og|llms).*)"],
};
