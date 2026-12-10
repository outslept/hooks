"use client";

// Replaces the root layout when it throws, so nothing the layout provides (fonts,
// providers, global.css) can be relied on. Stay self-contained: `color-scheme` gives
// system-matching colors without any stylesheet.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" style={{ colorScheme: "light dark" }}>
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif" }}>
        <main
          style={{
            display: "flex",
            minHeight: "100dvh",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.75rem",
            padding: "1.5rem",
            textAlign: "center",
          }}
        >
          <h1 style={{ margin: 0, fontSize: "1.875rem", fontWeight: 600 }}>Something went wrong</h1>
          <p style={{ margin: 0, opacity: 0.7 }}>
            {error.digest ? `Reference: ${error.digest}` : "The page failed to load."}
          </p>
          <button
            type="button"
            onClick={reset}
            style={{ font: "inherit", padding: "0.5rem 1rem", cursor: "pointer" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
