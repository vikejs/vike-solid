import type { PageContext } from "vike/types";

export default (pageContext: PageContext) => `Item ${pageContext.routeParams.id}`;
