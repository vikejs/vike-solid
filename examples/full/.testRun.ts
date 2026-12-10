export { testRun };

import { readdirSync, readFileSync } from "node:fs";
import { autoRetry, expect, fetchHtml, getServerUrl, page, partRegex, run, test } from "@brillout/test-e2e";
// Solid 2 writes hydration keys unquoted, as base-36 IDs
const hydrationKey = partRegex`_hk=${/[0-9A-Za-z]+/}`;

let isProd: boolean;

function testRun(cmd: `pnpm run ${"dev" | "preview"}`) {
  run(cmd, {
    serverIsReadyMessage: "Local:",
  });

  isProd = cmd !== "pnpm run dev";

  testUrl({
    url: "/",
    title: "My Vike + Solid App",
    text: "Rendered to HTML.",
    counter: true,
    image: true,
  });

  testClientOnly();

  testClientOnlyHelper();

  testUrl({
    url: "/star-wars",
    title: "6 Star Wars Movies",
    description: "All the 6 movies from the Star Wars franchise",
    text: "A New Hope",
    image: true,
  });

  testUrl({
    url: "/star-wars/3",
    title: "Return of the Jedi",
    description: "Star Wars Movie Return of the Jedi from Richard Marquand",
    text: "1983-05-25",
  });

  const textNoSSR = "This page is rendered only in the browser";
  testUrl({
    url: "/without-ssr",
    title: "No SSR",
    text: textNoSSR,
    counter: true,
    noSSR: true,
  });

  testNavigationBetweenWithSSRAndWithoutSSR();

  testUseConfig();

  testPageNavigation_descriptionUpdate();

  testNestedLayoutNavigation();

  testUseDataNavigation();
}

function testClientOnly() {
  const url = "/";
  const textLoading = "Loading client-only component...";
  const textLoaded = "Only loaded in the browser";

  test(url + " - <ClientOnly> component (HTML)", async () => {
    const html = await fetchHtml(url);
    expect(html).toContain(textLoading);
    expect(html).not.toContain(textLoaded);
  });

  test(url + " - <ClientOnly> component (Hydration)", async () => {
    await page.goto(getServerUrl() + url);
    await testCounter();
    const body = await page.textContent("body");
    expect(body).toContain(textLoaded);
    expect(body).not.toContain(textLoading);
  });

  if (isProd) {
    test(url + " - <ClientOnly> children aren't in the server build", async () => {
      expect(readServerBuild()).not.toContain(textLoaded);
    });
  }
}

function readServerBuild() {
  const dir = new URL("./dist/server/", import.meta.url);
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.m?js$/.test(file))
    .map((file) => readFileSync(new URL(file, dir), "utf8"))
    .join("\n");
}

function testClientOnlyHelper() {
  const url = "/";
  const textLoading = "Waiting for client-side only component to load";

  test(url + " - clientOnly() (HTML)", async () => {
    const html = await fetchHtml(url);
    expect(html).toContain(`${textLoading} (quick)`);
    expect(html).toContain(`${textLoading} (slow)`);
    expect(html).not.toContain("<button");
  });

  test(url + " - clientOnly() (Hydration)", async () => {
    await page.goto(getServerUrl() + url);
    await autoRetry(
      async () => {
        expect(await page.locator("button").count()).toBe(2);
        expect(await page.textContent("body")).not.toContain(textLoading);
      },
      { timeout: 5 * 1000 },
    );
  });
}

function testNestedLayoutNavigation() {
  test("Nested layout keeps its state upon client-side navigation", async () => {
    await page.goto(getServerUrl() + "/starship");
    await testCounter();
    await page.click('a:has-text("Reviews")');
    await autoRetry(async () => {
      expect(await page.textContent("h2")).toBe("Reviews");
    });
    expect(await page.textContent("button")).toBe("Counter 1");
    // Same number of layouts, different nested layout
    await page.click('a:has-text("Nested Layout 2")');
    await autoRetry(async () => {
      expect(await page.textContent("h1")).toBe("Star Dust ✨");
    });
    expect(await page.textContent("button")).toBe("Counter 0");
    await ensureWasClientSideRouted("/pages/starship");
  });
}

// https://github.com/vikejs/vike-solid/issues/114
function testUseDataNavigation() {
  test("useData() upon client-side navigation within the same page", async () => {
    await page.goto(getServerUrl() + "/");
    await testCounter();
    await page.click('a:has-text("Data Fetching")');
    await page.click('a:has-text("A New Hope")');
    await autoRetry(async () => {
      expect(await page.textContent("h1")).toBe("A New Hope");
    });
    // The movie pages don't link to each other
    await page.evaluate(() => {
      const link = document.createElement("a");
      link.href = "/star-wars/3";
      link.id = "test-link";
      link.textContent = "Return of the Jedi";
      document.body.appendChild(link);
    });
    await page.click("#test-link");
    await autoRetry(async () => {
      expect(await page.textContent("h1")).toBe("Return of the Jedi");
    });
    await ensureWasClientSideRouted("/pages/index");
  });
}

function testNavigationBetweenWithSSRAndWithoutSSR() {
  const textWithSSR = "Rendered to HTML.";
  const textWithoutSSR = "It isn't rendered to HTML";

  const url = "/without-ssr";
  test(url + " isn't rendered to HTML", async () => {
    const html = await fetchHtml(url);
    expect(html).toContain('<div id="root"></div>');
    expect(html).not.toContain(textWithoutSSR);
    await page.goto(getServerUrl() + url);
    await testCounter();
    const body = await page.textContent("body");
    expect(body).toContain(textWithoutSSR);
  });

  test("Switch between SSR and non-SSR page", async () => {
    let body: string | null;
    const t1 = textWithoutSSR;
    const t2 = textWithSSR;

    body = await page.textContent("body");
    expect(body).toContain(t1);
    expect(body).not.toContain(t2);
    await ensureWasClientSideRouted("/pages/without-ssr");

    await page.click('a:has-text("Welcome")');
    await testCounter();
    body = await page.textContent("body");
    expect(body).toContain(t2);
    expect(body).not.toContain(t1);
    await ensureWasClientSideRouted("/pages/without-ssr");

    await page.click('a:has-text("Without SSR")');
    await testCounter();
    body = await page.textContent("body");
    expect(body).toContain(t1);
    expect(body).not.toContain(t2);
    await ensureWasClientSideRouted("/pages/without-ssr");
  });
}

function testUrl({
  url,
  title,
  description,
  text,
  counter,
  noSSR,
  image,
}: {
  url: string;
  title: string;
  description?: string;
  text: string;
  counter?: true;
  noSSR?: true;
  image?: true;
}) {
  test(url + " (HTML)", async () => {
    const html = await fetchHtml(url);
    if (!noSSR) {
      expect(html).toContain(text);
    }

    expect(getTitle(html)).toBe(title);
    expect(html).toMatch(partRegex`<link ${hydrationKey} rel="icon" href="${getAssetUrl("logo.svg")}">`);

    if (!description) description = "Demo showcasing Vike + Solid";
    expect(html).toMatch(partRegex`<meta name="description" content="${description}">`);

    if (image) {
      expect(html).toMatch(partRegex`<meta property="og:image" content="${getAssetUrl("logo-new.svg")}">`);
    } else {
      expect(html).not.toContain("og:image");
    }
  });
  test(url + " (Hydration)", async () => {
    await page.goto(getServerUrl() + url);
    if (counter) {
      await testCounter();
    }
    const body = await page.textContent("body");
    expect(body).toContain(text);
  });
}

function testUseConfig() {
  test("useConfig() HTML", async () => {
    const html = await fetchHtml("/images");
    expect(getTitle(html)).toBe("Image created by Romuald Brillout");
    expect(html).toContain('<meta name="description" content="Logo created by Romuald Brillout">');
    expect(html).toContain('<meta property="og:description" content="Logo created by Romuald Brillout">');
    expect(html).toMatch(
      partRegex`<script ${hydrationKey} type="application/ld+json">{"@context":"https://schema.org/","contentUrl":{"src":"${getAssetUrl(
        "logo-new.svg",
      )}"},"creator":{"@type":"Person","name":"brillout"}}</script>`,
    );
    expect(html).toMatch(
      partRegex`<script ${hydrationKey} type="application/ld+json">{"@context":"https://schema.org/","contentUrl":{"src":"${getAssetUrl(
        "logo.svg",
      )}"},"creator":{"@type":"Person","name":"Romuald Brillout"}}</script>`,
    );
  });
  test("useConfig() hydration", async () => {
    await page.goto(getServerUrl() + "/");
    await testCounter();
    await ensureWasClientSideRouted("/pages/index");
    await page.click('a:has-text("useConfig()")');
    await testCounter();
    await ensureWasClientSideRouted("/pages/index");
    await page.goto(getServerUrl() + "/images");
    await testCounter();
    expect(await page.title()).toBe("Image created by Romuald Brillout");
  });
  // The <title> set via useConfig() inside a server-side +data() hook should be applied upon
  // client-side navigation (and persist in prerendered `*.pageContext.json` files).
  // https://github.com/vikejs/vike-vue/issues/233
  test("useConfig() in +data() upon client-side navigation", async () => {
    await page.goto(getServerUrl() + "/");
    expect(await page.title()).toBe("My Vike + Solid App");
    await testCounter();
    await page.click('a:has-text("Data Fetching")');
    await ensureWasClientSideRouted("/pages/index");
    // The movie page sets its <title> via useConfig({ title }) inside its server-side +data() hook.
    await page.click('a:has-text("Return of the Jedi")');
    await expectTitle("Return of the Jedi");
    await ensureWasClientSideRouted("/pages/index");
  });
  // useConfig() inside UI components has precedence over useConfig() inside Vike hooks and over +title, also upon
  // client-side navigation. https://github.com/vikejs/vike/issues/3525
  test("useConfig() in UI components upon client-side navigation", async () => {
    await page.goto(getServerUrl() + "/");
    expect(await page.title()).toBe("My Vike + Solid App");
    await testCounter();
    // The <title> is set by <Config> inside <Image>, overriding the title set by useConfig() inside +data()
    await page.click('a:has-text("useConfig()")');
    await testCounter();
    await expectTitle("Image created by Romuald Brillout");
    await page.click('a:has-text("Welcome")');
    await testCounter();
    await expectTitle("My Vike + Solid App");
    await ensureWasClientSideRouted("/pages/index");
  });
}
// The og:title tag is updated as well
async function expectTitle(title: string) {
  await autoRetry(async () => {
    expect(await page.title()).toBe(title);
    expect(await getMetaContent('meta[property="og:title"]')).toBe(title);
  });
}

// The description tags are updated upon client-side navigation. https://github.com/vikejs/vike/issues/3524
function testPageNavigation_descriptionUpdate() {
  test("description update client-side page navigation", async () => {
    await page.goto(getServerUrl() + "/");
    await testCounter();
    // Set by /pages/+config.ts
    await expectDescription("Demo showcasing Vike + Solid");
    // Set by useConfig() inside +data()
    await page.click('a:has-text("Data Fetching")');
    await expectDescription("All the 6 movies from the Star Wars franchise");
    await page.click('a:has-text("Return of the Jedi")');
    await expectDescription("Star Wars Movie Return of the Jedi from Richard Marquand");
    // Set by <Config> inside UI components
    await page.click('a:has-text("useConfig()")');
    await testCounter();
    await expectDescription("Logo created by Romuald Brillout");
    await page.click('a:has-text("Welcome")');
    await testCounter();
    await expectDescription("Demo showcasing Vike + Solid");
    await ensureWasClientSideRouted("/pages/index");
  });
}
async function expectDescription(description: string) {
  await autoRetry(async () => {
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]']) {
      expect(await getMetaContent(selector)).toBe(description);
    }
  });
}
async function getMetaContent(selector: string) {
  return await page.evaluate((selector) => document.querySelector(selector)?.getAttribute("content"), selector);
}

function getTitle(html: string) {
  const title = html.match(/<title>(.*?)<\/title>/i)?.[1];
  return title;
}

async function testCounter() {
  // autoRetry() for awaiting client-side code loading & executing
  await autoRetry(
    async () => {
      expect(await page.textContent("button")).toBe("Counter 0");
      await page.click("button");
      expect(await page.textContent("button")).toContain("Counter 1");
    },
    { timeout: 5 * 1000 },
  );
}

/** Ensure page wasn't server-side routed.
 *
 * Examples:
 *   await ensureWasClientSideRouted('/pages/index')
 *   await ensureWasClientSideRouted('/pages/about')
 */
async function ensureWasClientSideRouted(pageIdFirst: `/pages/${string}` | `!/pages/${string}`) {
  // Check whether the HTML is from the first page before Client-side Routing.
  // page.content() doesn't return the original HTML (it dumps the DOM to HTML).
  // Therefore only the serialized pageContext tell us the original HTML.
  const html = await page.content();
  const pageId = findFirstPageId(html);
  expect(pageId).toBe(pageIdFirst);
}
function findFirstPageId(html: string) {
  expect(html).toContain('<script id="vike_pageContext" type="application/json">');
  expect(html).toContain('"pageId"');
  expect(html.split('"pageId"').length).toBe(2);
  const match = partRegex`"pageId":"${/([^"]+)/}"`.exec(html);
  expect(match).toBeTruthy();
  let pageId = match![1];
  expect(pageId).toBeTruthy();
  pageId = pageId.replaceAll("\\/", "/");
  return pageId;
}

function getAssetUrl(fileName: string) {
  if (!isProd) {
    return `/assets/${fileName}`;
  }
  const [fileBaseName, fileExt, ...r] = fileName.split(".");
  if (r.length !== 0) {
    throw new Error(`getAssetUrl() doesn't support file names with more than one dot. Found: ${fileName}`);
  }
  return partRegex`/assets/static/${fileBaseName}.${/[a-zA-Z0-9_-]+/}.${fileExt}`;
}
