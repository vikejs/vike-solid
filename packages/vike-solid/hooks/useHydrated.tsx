export { useHydrated };

import { type Accessor, createSignal, isHydrating, onSettled } from "solid-js";
import { isServer } from "@solidjs/web";

/**
 * Whether the page has already been hydrated.
 *
 * On the server, it always returns `false`. On the client, it returns `false` on first render and `true` after hydration completes.
 *
 * https://vike.dev/useHydrated
 *
 * Example: Disable a button that needs JavaScript to work.
 * ```tsx
 * const hydrated = useHydrated();
 * return (
 *   <button type="button" disabled={!hydrated()} onClick={doSomething}>
 *     Click me
 *   </button>
 * );
 * ```
 */
function useHydrated(): Accessor<boolean> {
  const [hydrated, setHydrated] = createSignal(!isServer && !isHydrating());

  // Also on the server: it never runs the callback there, but it takes a hydration key, as on the client
  onSettled(() => {
    setHydrated(true);
  });

  return hydrated;
}
