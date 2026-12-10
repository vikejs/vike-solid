import { createResource, Suspense } from "solid-js";
import { usePageContext } from "vike-solid/usePageContext";

// Server rendering cases checked by .testRun.ts: an error in the shell, an error after it, and pending async data.
export function RenderCases() {
  const pageContext = usePageContext();
  const renderCase = pageContext.routeParams.case;
  if (renderCase === "error" && import.meta.env.SSR) throw new Error("render-cases: error in the shell");
  const [data] = createResource(async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    if (renderCase === "late-error" && import.meta.env.SSR) throw new Error("render-cases: error after the shell");
    return "Data loaded";
  });
  return (
    <Suspense fallback={<p>Loading data...</p>}>
      <p>{data()}</p>
    </Suspense>
  );
}
