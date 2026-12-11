import { useData } from "vike-solid/useData";
import type { Data } from "./+data";

export default function Page() {
  const data = useData<Data>();
  return (
    <>
      <h1>Item {data.id}</h1>
      <p>{data.note}</p>
      <a href="/navigation/1">Item 1</a> <a href="/navigation/2">Item 2</a> <a href="/no-data">No data</a>{" "}
      <a href="/no-title">No title</a> <a href="/empty-title">Empty title</a>
    </>
  );
}
