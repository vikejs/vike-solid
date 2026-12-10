import { usePageContext } from "vike-solid/usePageContext";

export default function Page() {
  const pageContext = usePageContext();
  return <h1>Data: {JSON.stringify(pageContext.data) ?? "none"}</h1>;
}
