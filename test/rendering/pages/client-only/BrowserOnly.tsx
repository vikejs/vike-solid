if (typeof window === "undefined") throw new Error("BrowserOnly.tsx shouldn't be loaded on the server");

export type BrowserOnlyProps = { label: string };

export function BrowserOnly(props: BrowserOnlyProps) {
  return <p>Rendered in the browser: {props.label}</p>;
}
