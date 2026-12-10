export { Head };

import { useConfig } from "../../hooks/useConfig/useConfig-server.js";
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";

/**
 * Add arbitrary `<head>` tags.
 *
 * (The children are teleported to `<head>`.)
 *
 * https://vike.dev/Head
 */
function Head(props: { children: JSX.Element }): null {
  const config = useConfig();
  // Lazy: building the children here would take hydration keys that the client-side <Head> doesn't.
  // The cast is needed because useConfig() rejects functions, to keep users from passing getters.
  const HeadChildren: Component = () => props.children;
  config({ Head: HeadChildren as unknown as JSX.Element });
  return null;
}
