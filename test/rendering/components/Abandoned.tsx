import { createMemo, Loading, onCleanup } from "solid-js";

// When each stream type's last server render was disposed, shown by /abandoned/status for .testRun.ts
export const disposals: { node?: string; web?: string } = {};

export function Abandoned(props: { stream: keyof typeof disposals }) {
  let dataResolved = false;
  if (import.meta.env.SSR) {
    onCleanup(() => {
      disposals[props.stream] = dataResolved ? "disposed after its data" : "disposed before its data";
    });
  }
  const data = createMemo(async () => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    dataResolved = true;
    return "Data loaded";
  });
  return (
    <Loading fallback={<p>Loading data...</p>}>
      <p>{data()}</p>
    </Loading>
  );
}
