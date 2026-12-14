import type { PageContext } from "vike/types";

export default (pageContext: PageContext) => `About item ${pageContext.routeParams.id}`;
