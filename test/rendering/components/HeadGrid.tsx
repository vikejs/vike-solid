import { createSignal, For, Show } from "solid-js";
import { usePageContext } from "vike-solid/usePageContext";
import { Config } from "vike-solid/Config";

// Pages of the head settings grid, checked by /.testHeadGrid.ts
const kinds = ["value", "null", "empty", "unset"] as const;
type Kind = (typeof kinds)[number];

export function HeadGridPage() {
  const pageContext = usePageContext();
  return <h1>{pageContext.urlPathname}</h1>;
}

export function HeadGridBasePage() {
  return (
    <>
      <HeadGridPage />
      <For each={kinds}>
        {(kind) => (
          <>
            <a href={`/head-grid/page-${kind}`}>page {kind}</a>{" "}
            <a href={`/head-grid/component/${kind}`}>component {kind}</a>{" "}
          </>
        )}
      </For>
    </>
  );
}

const componentSettings = {
  value: {
    title: "Component title",
    description: "Component description",
    image: "/component.png",
    viewport: 700,
    lang: "es",
  },
  null: { title: null, description: null, image: null, viewport: null, lang: null },
  // viewport takes no string
  empty: { title: "", description: "", image: "", lang: "" },
  unset: {},
};

export function HeadGridComponentPage() {
  const pageContext = usePageContext();
  const [shown, setShown] = createSignal(true);
  return (
    <>
      <HeadGridPage />
      <Show when={shown()}>
        <button type="button" onClick={() => setShown(false)}>
          Unmount
        </button>
        <Config {...componentSettings[pageContext.routeParams.kind as Kind]} />
      </Show>
    </>
  );
}
