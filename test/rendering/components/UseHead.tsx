import { createMemo, createSignal, Loading } from "solid-js";
import { useHead } from "@solidjs/web";

// Head tags set with Solid's useHead(), checked by .testRun.ts
export function UseHead(props: { late?: true }) {
  useHead({ tag: "title", props: { children: "Title from useHead()" } });
  useHead({ tag: "meta", props: { name: "use-head", content: "shell" } });
  const [count, setCount] = createSignal(0);
  return (
    <>
      <button type="button" onClick={() => setCount((count) => count + 1)}>
        Counter {count()}
      </button>
      <a href="/no-data">No data</a>
      {props.late && (
        <Loading fallback={<p>Loading data...</p>}>
          <Late />
        </Loading>
      )}
    </>
  );
}

function Late() {
  const data = createMemo(async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return "late";
  });
  useHead({
    tag: "meta",
    props: {
      name: "use-head-late",
      get content() {
        return data();
      },
    },
  });
  return <p>Data loaded</p>;
}
