export { testRun };

import { readdirSync, readFileSync } from "node:fs";
import { autoRetry, expect, expectLog, fetchHtml, getServerUrl, page, run, test } from "@brillout/test-e2e";
import { testHeadGrid } from "./.testHeadGrid";

function testRun(cmd: `pnpm run ${"dev" | "preview"}`) {
  run(cmd, {
    serverIsReadyMessage: "Local:",
    // Errors thrown on purpose by /components/RenderCases.tsx
    tolerateError: ({ logText }) => logText.includes("render-cases"),
  });

  testRenderCases(cmd === "pnpm run preview");

  testUseHead();

  testDocumentAttributes();

  testOnAfterRenderClient();

  testHeadGrid();

  testNoStaleKeys();

  testClientOnly(cmd === "pnpm run preview");
}

// Server rendering errors and pending async data, see /components/RenderCases.tsx
function testRenderCases(isProd: boolean) {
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

  // Before the shell is sent, so the error page is still possible. Without a timeout, a hung render would only end with
  // Vike's own hook timeout, also as an error page.
  test("Error while completing the streamed shell: error page", async () => {
    const response = await fetch(getServerUrl() + "/render-cases-streamed/lang-error", {
      headers: { ["User-Agent"]: userAgentUser },
      signal: AbortSignal.timeout(10 * 1000),
    });
    expect(response.status).toBe(500);
    expect(await response.text()).toContain(errorPage);
    if (!isProd) expectLog("[SSR_STREAM_ABANDONED] The response stream was abandoned mid-render (sink)");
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

  // Content after </html> is a parse error that browsers repair
  test("Pending async data with streaming: streamed inside <body>", async () => {
    const { status, html } = await fetchPage("/render-cases-streamed/slow", userAgentUser);
    expect(status).toBe(200);
    expect(html).toContain(loaded);
    expect(html.trimEnd().slice(-"</body></html>".length)).toBe("</body></html>");
    expect(html.split("</html>").length).toBe(2);
  });

  // See /components/Abandoned.tsx
  test("Client leaving a streamed page: the server render is torn down", async () => {
    for (const pathname of ["/abandoned", "/abandoned/web"]) {
      const controller = new AbortController();
      const response = await fetch(getServerUrl() + pathname, {
        headers: { ["User-Agent"]: userAgentUser },
        signal: controller.signal,
      });
      await response.body!.getReader().read();
      controller.abort();
    }
    await autoRetry(async () => {
      const { html } = await fetchPage("/abandoned/status", userAgentUser);
      expect(html).toContain("node: disposed before its data");
      expect(html).toContain("web: disposed before its data");
    });
    // Solid's dev build reports the teardown
    if (!isProd) expectLog("[SSR_STREAM_ABANDONED] The response stream was abandoned mid-render (signal)");
  });

  test("Pending async data without streaming: fallback", async () => {
    const { status, html } = await fetchPage("/render-cases/slow", userAgentUser);
    expect(status).toBe(200);
    expect(html).toContain(loading);
    expect(html).not.toContain(loaded);
  });

  // The most specific +stream wins, on every request: Vike shares the config between requests
  test("A page disabling the streaming its parent enables: fallback on every request", async () => {
    for (let request = 1; request <= 3; request++) {
      const { status, html } = await fetchPage("/stream-precedence/child", userAgentUser);
      expect(status).toBe(200);
      expect(html).toContain(loading);
      expect(html).not.toContain(loaded);
    }
  });
}
const userAgentUser = "chrome";
const userAgentBot = "curl/8.5.0";
async function fetchPage(pathname: string, userAgent: string) {
  const response = await fetch(getServerUrl() + pathname, { headers: { ["User-Agent"]: userAgent } });
  return { status: response.status, html: await response.text() };
}

// Solid's useHead(), see /components/UseHead.tsx
function testUseHead() {
  test("useHead(): tags in the server-rendered <head>", async () => {
    for (const { pathname, userAgent } of [
      { pathname: "/use-head", userAgent: userAgentUser },
      { pathname: "/use-head", userAgent: userAgentBot },
      { pathname: "/use-head/streamed", userAgent: userAgentUser },
    ]) {
      const { html } = await fetchPage(pathname, userAgent);
      const head = html.slice(0, html.indexOf("</head>"));
      expect(head).toMatch(/<head[^>]*>\s*<meta charset="UTF-8"/);
      expect(head).toContain('<meta name="use-head" content="shell"');
      expect(html.split('name="use-head"').length).toBe(2);
      // Vike's own markers, replaced only in the HTML before the stream
      expect(html).not.toContain("__VIKE_ASSETS");
      // Overrides +title, as useConfig() inside UI components does
      const titles = [...head.matchAll(/<title[^>]*>(.*?)<\/title>/g)].map((match) => match[1]);
      expect(titles.join(" | ")).toBe("Title from useHead()");
    }
  });

  test("useHead(): in the browser, and upon client-side navigation", async () => {
    for (const pathname of ["/use-head", "/use-head/streamed"]) {
      await page.goto(getServerUrl() + pathname);
      await page.click("button");
      await autoRetry(async () => {
        expect(await page.textContent("button")).toBe("Counter 1");
      });
      expect(await page.title()).toBe("Title from useHead()");
      expect(await countMetaTags("use-head")).toBe(1);
    }
    // Set inside <Loading> on the streamed page, after the shell
    await autoRetry(async () => {
      expect(await countMetaTags("use-head-late")).toBe(1);
    });
    await page.click('a:has-text("No data")');
    await autoRetry(async () => {
      expect(await page.textContent("h1")).toBe("Data: none");
    });
    expect(await countMetaTags("use-head")).toBe(0);
    expect(await countMetaTags("use-head-late")).toBe(0);
  });

  test("title and description set to null or an empty string remove their tags upon client-side navigation", async () => {
    // See the +title.ts and +description.ts of /pages/no-title and /pages/empty-title
    for (const link of ["No title", "Empty title"]) {
      await page.goto(getServerUrl() + "/navigation/1");
      await autoRetry(async () => {
        expect(await getOnAfterRenderClientResult("urlPathname")).toBe("/navigation/1");
      });
      expect(await page.title()).toBe("Item 1");
      expect(await getMetaContent('meta[property="og:title"]')).toBe("Item 1");
      expect(await getMetaContent('meta[name="description"]')).toBe("About item 1");
      expect(await getMetaContent('meta[property="og:description"]')).toBe("About item 1");
      // Lost upon a full page reload, which wouldn't have the previous title either
      await page.evaluate(() => ((window as unknown as { isSameDocument: boolean }).isSameDocument = true));
      await page.click(`a:has-text("${link}")`);
      await autoRetry(async () => {
        expect(await page.textContent("h1")).toBe(link);
      });
      await autoRetry(async () => {
        expect(await page.title()).toBe("");
      });
      for (const selector of [
        'meta[property="og:title"]',
        'meta[name="description"]',
        'meta[property="og:description"]',
      ]) {
        expect(await getMetaContent(selector)).toBeFalsy();
      }
      expect(await page.evaluate(() => (window as unknown as { isSameDocument?: boolean }).isSameDocument)).toBe(true);
    }
  });

  test("viewport and image are kept upon hydration and client-side navigation", async () => {
    await page.goto(getServerUrl() + "/navigation/1");
    for (const pathname of ["/navigation/1", "/navigation/2"]) {
      if (pathname !== "/navigation/1") await page.click('a:has-text("Item 2")');
      await autoRetry(async () => {
        expect(await getOnAfterRenderClientResult("urlPathname")).toBe(pathname);
      });
      // Set by /pages/navigation/@id/+viewport.ts and +image.ts
      expect(await getMetaContent('meta[name="viewport"]')).toBe("width=720");
      expect(await getMetaContent('meta[property="og:image"]')).toBe("/item.png");
    }
  });

  // Server-only settings, which the browser leaves as the server rendered them, see /pages/config-override/+Page.tsx
  test("A <Config> mounted then unmounted in the browser leaves viewport and image as rendered", async () => {
    await page.goto(getServerUrl() + "/config-override");
    await page.click("button");
    await autoRetry(async () => {
      expect(await page.title()).toBe("Temporary");
    });
    await page.click("button");
    await autoRetry(async () => {
      expect(await page.title()).toBe("Override page");
    });
    expect(await getMetaContent('meta[name="viewport"]')).toBe("width=720");
    expect(await getMetaContent('meta[property="og:image"]')).toBe("/start.png");
  });
}
async function getMetaContent(selector: string) {
  return await page.evaluate((selector) => document.querySelector<HTMLMetaElement>(selector)?.content, selector);
}

// Set by <Config> inside the page, see /components/DocumentAttributes.tsx
function testDocumentAttributes() {
  test("Document attributes set inside a component", async () => {
    for (const { pathname, userAgent } of [
      { pathname: "/document-attributes", userAgent: userAgentUser },
      { pathname: "/document-attributes", userAgent: userAgentBot },
      { pathname: "/document-attributes/streamed", userAgent: userAgentUser },
    ]) {
      const { html } = await fetchPage(pathname, userAgent);
      const openingTag = (pattern: RegExp) => pattern.exec(html)?.[0];
      expect(openingTag(/<html[^>]*>/)).toMatch(/ lang="fr"/);
      expect(openingTag(/<html[^>]*>/)).toMatch(/ data-html="page"/);
      expect(openingTag(/<body[^>]*>/)).toMatch(/ class="page"/);
      expect(openingTag(/<div[^>]* id="root"[^>]*>/)).toMatch(/ data-root="page"/);
    }
  });
}

async function countMetaTags(name: string) {
  return await page.evaluate((name) => document.querySelectorAll(`meta[name="${name}"]`).length, name);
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
    expect(await getOnAfterRenderClientResult("documentTitle")).toBe("Item 2");
    expect(await page.evaluate(() => (window as unknown as { isSameDocument?: boolean }).isSameDocument)).toBe(true);
  });
}
async function getOnAfterRenderClientResult(key: "urlPathname" | "title" | "documentTitle") {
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
