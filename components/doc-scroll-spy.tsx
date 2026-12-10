"use client";

import * as React from "react";

const SECTION_SELECTOR = '[data-slot="doc-section"]';

// A section becomes current once its top edge reaches the line where an anchor jump would put it
// (its scroll-margin-top). That is also where its sticky label settles, and it keeps a click on
// "#api" from being overruled by a short section that happens to sit lower on screen.
function findCurrentSectionId(): string | null {
  let current: string | null = null;
  for (const section of document.querySelectorAll<HTMLElement>(SECTION_SELECTOR)) {
    const line = Number.parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
    if (section.getBoundingClientRect().top > line + 1) {
      break;
    }
    current = section.id;
  }
  return current;
}

function readHash(): string {
  const raw = location.hash.slice(1);
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

// replaceState keeps the back button useful: scrolling must not fill the history. The state is
// null on purpose, Next patches the History API and only syncs its router when it is not handed
// its own internal state object.
function syncHash() {
  const next = findCurrentSectionId();
  const hash = readHash();

  if (next === null) {
    // Back above the first section: drop the hash, but only one we own, so a link to some other
    // anchor on the page is left alone.
    if (hash && document.getElementById(hash)?.matches(SECTION_SELECTOR)) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    return;
  }

  if (hash !== next) {
    history.replaceState(null, "", `${location.pathname}${location.search}#${next}`);
  }
}

// Reacts to scrolling only. Running on mount would erase the hash of a deep link before the
// browser has scrolled to it.
export function DocScrollSpy() {
  React.useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) {
        return;
      }
      frame = requestAnimationFrame(() => {
        frame = 0;
        syncHash();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
