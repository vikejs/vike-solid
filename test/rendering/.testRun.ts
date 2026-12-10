export { testRun };

import { readdirSync, readFileSync } from "node:fs";
import { autoRetry, expect, fetchHtml, getServerUrl, page, run, test } from "@brillout/test-e2e";

function testRun(cmd: `pnpm run ${"dev" | "preview"}`) {
  run(cmd, {
    serverIsReadyMessage: "Local:",
    // Errors thrown on purpose by /components/RenderCases.tsx
    tolerateError: ({ logText }) => logText.includes("render-cases"),
  });

  testRenderCases();

  testOnAfterRenderClient();

  testNoStaleKeys();

  testClientOnly(cmd === "pnpm run preview");
}

// Server rendering errors and pending async data, see /components/RenderCases.tsx
function testRenderCases() {
  const errorPage = "Error page";
  const loading = "Loading data...";
  const loaded = "Data loaded";

  test("Error in the shell: error page", async () => {
    for (const { pathname, userAgent } of [
      { pathname: "/render-cases/error", userAgent: userAgentUser },
      { pathname: "/render-cases/error", userAgent: userAgentBot },
      { pathname: "/render-cases-streamed/error", userAgent: userAgentUser },
    ]) {
      const { status, html } = await fetchPage(pathname, userAgent);
      expect(status).toBe(500);
      expect(html).toContain(errorPage);
    }
  });

  // The shell is already rendered: the page is sent with status 200 and the boundary is left to the client
  test("Error after the shell: no error page", async () => {
    for (const { pathname, userAgent } of [
      { pathname: "/render-cases/late-error", userAgent: userAgentBot },
      { pathname: "/render-cases-streamed/late-error", userAgent: userAgentUser },
    ]) {
      const { status, html } = await fetchPage(pathname, userAgent);
      expect(status).toBe(200);
      expect(html).not.toContain(errorPage);
    }
  });

  test("Pending async data without streaming: fallback", async () => {
    const { status, html } = await fetchPage("/render-cases/slow", userAgentUser);
    expect(status).toBe(200);
    expect(html).toContain(loading);
    expect(html).not.toContain(loaded);
  });
}
const userAgentUser = "chrome";
const userAgentBot = "curl/8.5.0";
async function fetchPage(pathname: string, userAgent: string) {
  const response = await fetch(getServerUrl() + pathname, { headers: { ["User-Agent"]: userAgent } });
  return { status: response.status, html: await response.text() };
}

// +onAfterRenderClient runs once the new page is rendered, see /pages/navigation/@id/+onAfterRenderClient.ts
function testOnAfterRenderClient() {
  test("onAfterRenderClient upon client-side navigation within the same page", async () => {
    await page.goto(getServerUrl() + "/navigation/1");
    await autoRetry(async () => {
      expect(await getOnAfterRenderClientResult("urlPathname")).toBe("/navigation/1");
    });
    expect(await getOnAfterRenderClientResult("title")).toBe("Item 1");
    // Lost upon a full page reload
    await page.evaluate(() => ((window as unknown as { isSameDocument: boolean }).isSameDocument = true));
    await page.click('a:has-text("Item 2")');
    await autoRetry(async () => {
      expect(await getOnAfterRenderClientResult("urlPathname")).toBe("/navigation/2");
    });
    expect(await getOnAfterRenderClientResult("title")).toBe("Item 2");
    expect(await page.evaluate(() => (window as unknown as { isSameDocument?: boolean }).isSameDocument)).toBe(true);
  });
}
async function getOnAfterRenderClientResult(key: "urlPathname" | "title") {
  return await page.evaluate(
    (key) =>
      (window as unknown as { onAfterRenderClientResult?: Record<string, string> }).onAfterRenderClientResult?.[key],
    key,
  );
}

// Like vike-react and vike-vue: the next page's pageContext and data replace the previous ones instead of being merged
function testNoStaleKeys() {
  test("Client-side navigation doesn't keep keys of the previous pageContext and data", async () => {
    await page.goto(getServerUrl() + "/navigation/1");
    await autoRetry(async () => {
      expect(await getOnAfterRenderClientResult("urlPathname")).toBe("/navigation/1");
    });
    expect(await page.textContent("p")).toBe("Only on item 1");
    // Lost upon a full page reload
    await page.evaluate(() => ((window as unknown as { isSameDocument: boolean }).isSameDocument = true));
    await page.click('a:has-text("Item 2")');
    await autoRetry(async () => {
      expect(await page.textContent("h1")).toBe("Item 2");
    });
    expect(await page.textContent("p")).toBe("");
    await page.click('a:has-text("No data")');
    await autoRetry(async () => {
      expect(await page.textContent("h1")).toContain("Data:");
    });
    expect(await page.textContent("h1")).toBe("Data: none");
    expect(await page.evaluate(() => (window as unknown as { isSameDocument?: boolean }).isSameDocument)).toBe(true);
  });
}

// See /pages/client-only/+Page.tsx
function testClientOnly(isProd: boolean) {
  const fallback = "Waiting for the browser";
  const rendered = "Rendered in the browser";

  test("<ClientOnly>: fallback in the HTML, for every way of passing children", async () => {
    const html = await fetchHtml("/client-only");
    expect(html).toContain(fallback);
    expect(html).not.toContain(rendered);
  });

  if (isProd) {
    test("<ClientOnly>: children aren't in the server build", async () => {
      const dir = new URL("./dist/server/", import.meta.url);
      const serverBuild = readdirSync(dir, { recursive: true, encoding: "utf8" })
        .filter((file) => /\.m?js$/.test(file))
        .map((file) => readFileSync(new URL(file, dir), "utf8"))
        .join("\n");
      expect(serverBuild).not.toContain(rendered);
    });
  }

  test("<ClientOnly>: children after hydration, and at once when created later", async () => {
    await page.goto(getServerUrl() + "/client-only");
    await autoRetry(async () => {
      expect(await page.textContent("#direct")).toBe(`${rendered}: direct`);
    });
    expect(await page.textContent("#renamed")).toBe(`${rendered}: ClientOnly`);
    expect(await page.textContent("#namespace")).toBe(`${rendered}: namespace`);
    // Records every node inserted, to catch a fallback replaced before the browser even paints it
    const insertedTexts = await page.evaluate(async () => {
      const texts: string[] = [];
      const observer = new MutationObserver((records) => {
        for (const record of records) for (const node of record.addedNodes) texts.push(node.textContent ?? "");
      });
      observer.observe(document.getElementById("later")!, { childList: true, subtree: true });
      document.querySelector("button")!.click();
      await new Promise((resolve) => setTimeout(resolve, 500));
      observer.disconnect();
      return texts.join("|");
    });
    expect(await page.textContent("#later")).toBe(`${rendered}: later`);
    expect(insertedTexts).not.toContain(fallback);
  });
}
