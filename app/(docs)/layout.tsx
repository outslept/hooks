import { DocSidebar } from "@/components/doc-sidebar";
import type { GuideLink } from "@/components/doc-sidebar";
import { getHookGroups } from "@/lib/hook-index";
import { gitConfig } from "@/lib/shared";

const guide: Array<GuideLink> = [
  { label: "overview", href: "/" },
  { label: "llms.txt", href: "/llms.txt" },
  {
    label: "github",
    href: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
    external: true,
  },
];

export default function Layout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-mark focus:px-3 focus:py-2 focus:text-mark-foreground"
      >
        skip to content
      </a>
      <div className="flex flex-1 flex-col lg:flex-row">
        <DocSidebar groups={getHookGroups()} guide={guide} />
        <main id="main" className="min-w-0 flex-1 pt-(--doc-page-top) pb-16">
          {children}
        </main>
      </div>
    </>
  );
}
