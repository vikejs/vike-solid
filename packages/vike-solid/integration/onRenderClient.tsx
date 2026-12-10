// https://vike.dev/onRenderClient
export { onRenderClient };

import { hydrate, render } from "@solidjs/web";
import { getHeadSetting } from "./getHeadSetting.js";
import type { OnRenderClientAsync, PageContextClient } from "vike/types";
import { getPageElement } from "./getPageElement.js";
import { createStore, flush } from "solid-js";
import { callCumulativeHooks } from "../utils/callCumulativeHooks.js";
import type { PageContextInternal } from "../types/PageContext.js";
import { applyHeadSettings } from "./applyHeadSettings.jsx";

// Shallow: a deep store would walk Vike's pageContext objects and warn about each one replaced upon navigation
const [pageContextStore, setPageContext] = createStore<PageContextClient>({} as PageContextClient, { shallow: true });

let dispose: () => void;
let rendered = false;

const onRenderClient: OnRenderClientAsync = async (
  pageContext: PageContextClient & PageContextInternal,
): ReturnType<OnRenderClientAsync> => {
  if (!pageContext.isHydration) {
    // Applied before rendering the page, so that the settings set by useConfig() inside components take precedence (they
    // are applied while rendering, see useConfig-client.ts)
    applyHead(pageContext);
  }
  pageContext._headAlreadySet = true;

  if (!rendered) {
    // Dispose to prevent duplicate pages when navigating.
    if (dispose) dispose();

    updatePageContext(pageContext);

    const container = document.getElementById("root")!;
    if (container.innerHTML !== "" && pageContext.isHydration) {
      // Hydration
      checkHydrationKeys(container);
      dispose = hydrate(() => getPageElement(pageContextStore)!, container);
    } else {
      // First rendering
      dispose = render(() => getPageElement(pageContextStore)!, container);
    }
    rendered = true;
  } else {
    // Client-side navigation

    updatePageContext(pageContext);
  }

  // Use cases:
  // - Custom user settings: https://vike.dev/head-tags#custom-settings
  // - Testing tools: https://github.com/vikejs/vike-react/issues/95
  await callCumulativeHooks(pageContext.config.onAfterRenderClient, pageContext);
};

// Without `ssr: true`, Solid's plugin compiles code that can't hydrate, and production builds don't say so
function checkHydrationKeys(container: HTMLElement) {
  if (container.querySelector(":not(script, template)") && !container.querySelector("[_hk]")) {
    console.error(
      "[vike-solid] The server-rendered HTML has no hydration keys: set `ssr: true` on Solid's Vite plugin, i.e. `solid({ ssr: true })` in your Vite config.",
    );
  }
}

function updatePageContext(pageContext: PageContextClient) {
  // A copy: diffing Vike's object itself would read its deprecated getters, which log warnings
  setPageContext(() => ({ ...pageContext }));
  // Store writes are batched: apply them before hydrate() and onAfterRenderClient() read the store
  flush();
}

function applyHead(pageContext: PageContextClient) {
  const title = getHeadSetting<string | null>("title", pageContext);
  const lang = getHeadSetting<string | null>("lang", pageContext);
  const description = getHeadSetting<string | null>("description", pageContext);
  applyHeadSettings(title, lang, description);
}
