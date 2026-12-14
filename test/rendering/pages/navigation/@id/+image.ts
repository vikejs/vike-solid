import type { PageContextServer } from "vike/types";

// Reads what only the server has: image is a server-only setting
export default (pageContext: PageContextServer) => (pageContext.headers ? "/item.png" : "/no-headers.png");
