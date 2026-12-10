import { RootProvider } from "fumadocs-ui/provider/next";
import "./global.css";
import { JetBrains_Mono } from "next/font/google";
import type { Metadata } from "next";
import { DocSearchDialog, DocSearchProvider } from "@/components/doc-search";
import { getHookGroups } from "@/lib/hook-index";
import { SizeProvider } from "@/context/size-context";
import { appDescription, appName, appUrl } from "@/lib/shared";

// No explicit weight: next/font serves the variable font, so every weight comes from one file.
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});
export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: appName,
    template: `%s | ${appName}`,
  },
  description: appDescription,
  applicationName: appName,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: appUrl,
    siteName: appName,
    title: appName,
    description: appDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: appName,
    description: appDescription,
  },
};

export default function Layout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={jetbrainsMono.variable} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen font-sans antialiased">
        <DocSearchProvider groups={getHookGroups()}>
          <RootProvider search={{ SearchDialog: DocSearchDialog }}>
            <SizeProvider defaultSize="default">{children}</SizeProvider>
          </RootProvider>
        </DocSearchProvider>
      </body>
    </html>
  );
}
