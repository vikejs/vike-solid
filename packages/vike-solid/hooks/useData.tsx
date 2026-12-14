export { useData };

import { createStore, untrack } from "solid-js";
import { usePageContext } from "./usePageContext.js";

/** Access `pageContext.data` from any SolidJS component
 *
 * See
 * - https://vike.dev/data
 * - https://vike.dev/pageContext-anywhere
 */
function useData<Data>(): Data {
  const pageContext = usePageContext() as any;

  // Sub store to keep reactivity https://github.com/vikejs/vike-solid/issues/114
  const [data] = createStore<any>(
    () => pageContext?.data,
    untrack(() => (Array.isArray(pageContext?.data) ? [] : {})),
    { shallow: true },
  );

  return data;
}
