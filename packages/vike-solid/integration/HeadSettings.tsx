export { HeadSettings };

import { isServer, useHead } from "@solidjs/web";
import type { PageContext } from "vike/types";
import { usePageContext } from "../hooks/usePageContext.js";
import type { PageContextInternal } from "../types/PageContext.js";
import { getHeadSetting } from "./getHeadSetting.js";
import { getHeadTags, type Viewport } from "./getHeadTags.js";

// Registered before the page's components, so that the useHead() calls of the app take precedence
function HeadSettings() {
  const pageContext = usePageContext() as PageContext & PageContextInternal;
  useHead(() => {
    const title = getHeadSetting<string | null>("title", pageContext);
    const description = getHeadSetting<string | null>("description", pageContext);
    // Server-only settings: the browser leaves their tags as the server rendered them
    if (!isServer) return getHeadTags({ title, description });
    const viewport = getHeadSetting<Viewport>("viewport", pageContext);
    return getHeadTags({
      title,
      description,
      image: getHeadSetting("image", pageContext),
      favicon: getHeadSetting("favicon", pageContext),
      // `null` removes the default
      viewport: viewport === undefined ? "responsive" : viewport,
    });
  });
  return null;
}
