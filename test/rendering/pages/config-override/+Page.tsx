import { createSignal, Show } from "solid-js";
import { Config } from "vike-solid/Config";

// A <Config> mounted then unmounted in the browser, checked by .testRun.ts
export default function Page() {
  const [shown, setShown] = createSignal(false);
  return (
    <>
      <button type="button" onClick={() => setShown((shown) => !shown)}>
        Toggle
      </button>
      <Show when={shown()}>
        <Config viewport={1024} image="/override.png" title="Temporary" />
      </Show>
    </>
  );
}
