// https://vike.dev/data
import type { PageContextServer } from "vike/types";

export type Data = { id: string; note?: string };

export function data(pageContext: PageContextServer): Data {
  const { id } = pageContext.routeParams;
  // Only item 1 has a note, to check that it doesn't carry over to item 2
  return id === "1" ? { id, note: "Only on item 1" } : { id };
}
