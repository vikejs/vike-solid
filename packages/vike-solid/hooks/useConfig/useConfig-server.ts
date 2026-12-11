export { useConfig };
import type { PageContext } from "vike/types";
import type { PageContextInternal } from "../../types/PageContext.js";
import type { ConfigFromHook } from "../../types/Config.js";
import { usePageContext } from "../usePageContext.js";
import { getPageContext } from "vike/getPageContext";
import { objectKeys } from "../../utils/objectKeys.js";
import { includes } from "../../utils/includes.js";
import { configsCumulative } from "./configsCumulative.js";
import { configsClientSide } from "./configsClientSide.js";
import { getHeadTags } from "../../integration/getHeadTags.js";
import { useHead } from "@solidjs/web";
import { getOwner } from "solid-js";

/**
 * Set configurations inside components and Vike hooks.
 *
 * https://vike.dev/useConfig
 */
function useConfig(): (config: ConfigFromHook) => void {
  // Vike hook. getPageContext() also works in a component rendered while onRenderHtml() runs: the owner tells them apart.
  let pageContext = getPageContext({ asyncHook: false }) as PageContext & PageContextInternal;
  if (pageContext && !getOwner()) {
    return (config: ConfigFromHook) => setPageContextConfigFromHook(config, pageContext, "_configFromHook");
  }

  // Component
  pageContext = usePageContext();
  return (config: ConfigFromHook) => {
    if (!pageContext._headAlreadySet) {
      setPageContextConfigFromHook(config, pageContext, "_configFromComponent");
    } else {
      // <head> already sent to the browser: Solid streams the change
      useHead(getHeadTags(config));
    }
  };
}

function setPageContextConfigFromHook(
  config: ConfigFromHook,
  pageContext: PageContext & PageContextInternal,
  key: "_configFromHook" | "_configFromComponent",
) {
  const configFromHook = (pageContext[key] ??= {});
  objectKeys(config).forEach((configName) => {
    // Skip HTML only configs which the client-side doesn't need, saving KBs sent to the client as well as avoiding serialization errors.
    if (pageContext.isClientSideNavigation && !includes(configsClientSide, configName)) return;

    if (!includes(configsCumulative, configName)) {
      // Overridable config
      const configValue = config[configName];
      if (configValue === undefined) return;
      configFromHook[configName] = configValue as any;
    } else {
      // Cumulative config
      const configValue = config[configName];
      if (!configValue) return;
      configFromHook[configName] ??= [];
      configFromHook[configName].push(configValue as any);
    }
  });
}
