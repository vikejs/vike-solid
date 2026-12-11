import { Config } from "vike-solid/Config";

// Document attributes set while rendering the page, checked by .testRun.ts
export function DocumentAttributes() {
  return (
    <>
      <Config
        lang="fr"
        htmlAttributes={{ "data-html": "page" }}
        bodyAttributes={{ class: "page" }}
        rootAttributes={{ "data-root": "page" }}
      />
      <p>Document attributes</p>
    </>
  );
}
