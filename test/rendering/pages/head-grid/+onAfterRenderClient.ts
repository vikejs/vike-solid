// https://vike.dev/onAfterRenderClient
import type { PageContextClient } from "vike/types";

// Tells /.testHeadGrid.ts that the page is rendered and its head applied
export function onAfterRenderClient(pageContext: PageContextClient) {
  (window as unknown as { headGridRendered: string }).headGridRendered = pageContext.urlPathname;
}
