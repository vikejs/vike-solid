import { QueryClient, QueryClientProvider } from "@tanstack/solid-query";
import type { JSX } from "@solidjs/web";
import { untrack } from "solid-js";
import { usePageContext } from "vike-solid/usePageContext";

export default function Wrapper(props: { children?: JSX.Element }) {
  const pageContext = usePageContext();
  const queryClient = new QueryClient(untrack(() => pageContext.config.queryClientConfig));

  return <QueryClientProvider client={queryClient}>{props.children}</QueryClientProvider>;
}
