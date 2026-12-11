import type { JSX } from "@solidjs/web";
import type { ConfigFromHookResolved } from "./Config";

// https://vike.dev/pageContext#typescript
declare global {
  namespace Vike {
    interface PageContext {
      /** The root Solid component of the page */
      Page?: () => JSX.Element;
    }
  }
}

// hack for following issue
// [!] RollupError: Exported variable "global" is not defined in "types/PageContext.ts"
export const global = null;

// Internal usage
export type PageContextInternal = {
  _configFromHook?: ConfigFromHookResolved;
  // Set by components while rendering on the server, and not passed to the client: the components set them again there
  _configFromComponent?: ConfigFromHookResolved;
  _headAlreadySet?: boolean;
};
