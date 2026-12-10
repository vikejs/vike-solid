// TO-DO/breaking-change: remove it

import type { Component } from "solid-js";
import { clientOnly as solidClientOnly } from "@solidjs/web";
import { assertWarning } from "../utils/assert";

/**
 * Load and render a component only on the client-side.
 * @see {@link https://vike.dev/clientOnly}
 */
export function clientOnly<T extends Component<any>>(
  fn: () => Promise<{ default: T } | T>,
  options: { lazy?: boolean } = {},
) {
  assertWarning(false, "clientOnly() is deprecated — use <ClientOnly> https://vike.dev/ClientOnly");

  // Solid's clientOnly() expects a module with a default export
  return solidClientOnly(
    () => fn().then((m) => ("default" in (m as object) ? (m as { default: T }) : { default: m as T })),
    options,
  );
}
