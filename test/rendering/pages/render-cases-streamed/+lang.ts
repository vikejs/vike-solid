import type { PageContext } from "vike/types";

// Throws while the streamed shell is completed, after Solid rendered it, see /components/RenderCases.tsx
export default (pageContext: PageContext) => {
  if (pageContext.routeParams.case === "lang-error") throw new Error("render-cases: error in the lang setting");
  return undefined;
};
