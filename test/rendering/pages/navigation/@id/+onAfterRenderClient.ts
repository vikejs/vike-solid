// https://vike.dev/onAfterRenderClient
import type { PageContextClient } from "vike/types";

// Records what the page shows when the hook runs, checked by .testRun.ts
export function onAfterRenderClient(pageContext: PageContextClient) {
  (window as unknown as { onAfterRenderClientResult: unknown }).onAfterRenderClientResult = {
    urlPathname: pageContext.urlPathname,
    title: document.querySelector("h1")?.textContent,
    documentTitle: document.title,
  };
}
