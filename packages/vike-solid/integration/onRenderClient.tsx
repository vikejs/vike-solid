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
    // Before rendering, so that the `lang` set by useConfig() inside components takes precedence. The other settings are
    // in Solid's head, see HeadSettings.
    applyLang(pageContext);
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

  // Solid applies head changes in a microtask, queued by flush(): waiting for it lets the hooks see the new <head>
  await Promise.resolve();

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

function applyLang(pageContext: PageContextClient) {
  applyHeadSettings(undefined, getHeadSetting<string | null>("lang", pageContext), undefined);
}
