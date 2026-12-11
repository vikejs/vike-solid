export { useConfig };

import type { PageContext } from "vike/types";
import type { PageContextInternal } from "../../types/PageContext.js";
import type { ConfigFromHook } from "../../types/Config.js";
import { usePageContext } from "../usePageContext.js";
import { getPageContext } from "vike/getPageContext";
import { applyHeadSettings } from "../../integration/applyHeadSettings.jsx";
import { getHeadTags } from "../../integration/getHeadTags.js";
import { useHead } from "@solidjs/web";
import { getOwner } from "solid-js";

function useConfig(): (config: ConfigFromHook) => void {
  // Vike hook
  let pageContext = getPageContext({ asyncHook: false }) as PageContext & PageContextInternal;

  // Component
  if (!pageContext) pageContext = usePageContext() as PageContext & PageContextInternal;
  return (config: ConfigFromHook) => {
    if (!("_headAlreadySet" in pageContext)) {
      setPageContextConfigFromHook(config, pageContext);
    } else {
      if (typeof window !== "undefined") applyHead(config);
    }
  };
}

function setPageContextConfigFromHook(config: ConfigFromHook, pageContext: PageContextInternal) {
  pageContext._configFromHook ??= {};
  Object.assign(pageContext._configFromHook, config);
}

function applyHead(config: ConfigFromHook) {
  const { title, lang, description } = config;
  // Inside a component: in Solid's head, which takes precedence over HeadSettings, and removes the tags along with the component
  if (getOwner()) {
    // The others are server-only, see HeadSettings
    useHead(getHeadTags({ title, description }, { replaceRemoved: true }));
    applyHeadSettings(undefined, lang, undefined);
  } else {
    applyHeadSettings(title, lang, description);
  }
}
