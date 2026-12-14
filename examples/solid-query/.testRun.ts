export { testRun };

import { autoRetry, expect, getServerUrl, page, partRegex, run, test } from "@brillout/test-e2e";
const hydrationKey = partRegex`_hk=${/[0-9A-Za-z]+/}`;

function testRun(cmd: `pnpm run ${"dev" | "preview"}`) {
  run(cmd, {
    serverIsReadyMessage: "Local:",
  });

  const content = "Return of the Jedi";
  const loading = "Loading movies...";
  const titleDefault = "My Vike + Solid App";
  const titleOverriden = "6 Star Wars movies";
  const description = partRegex`<meta ${hydrationKey} name="description" content="List of 6 Star Wars movies.">`;
  test("HTML (as user)", async () => {
    const { html, nonce } = await fetchAsUser("/");
    expectNonceOnEveryScript(html, nonce);
    expect(html).toContain(content);
    expect(html).toContain(loading);
    expect(getTitle(html)).toBe(titleDefault);
    expect(html.split("<title").length).toBe(2);
    expect(html).not.toMatch(description);
  });
  test("HTML (as bot)", async () => {
    const { html, nonce } = await fetchAsBot("/");
    expectNonceOnEveryScript(html, nonce);
    expect(html).toContain(content);
    expect(html).not.toContain(loading);
    expect(getTitle(html)).toBe(titleOverriden);
    expect(html.split("<title").length).toBe(2);
    expect(html).toMatch(description);
  });
  test("DOM", async () => {
    await page.goto(getServerUrl() + "/");
    const body = await page.textContent("body");
    // Playwright seems to await the HTML stream
    expect(body).not.toContain(loading);
    expect(body).toContain(content);
    // Set after the shell, so streamed
    await autoRetry(async () => {
      expect(await page.title()).toBe(titleOverriden);
    });
    await testCounter();
    // The first matching button is the server's: a list rendered again on the client would leave it dead
    await autoRetry(
      async () => {
        await page.click(`button:has-text("${content}")`, { timeout: 1000 });
        await page.waitForURL("**/3", { timeout: 1000 });
      },
      { timeout: 5 * 1000 },
    );
  });
}

function expectNonceOnEveryScript(html: string, nonce: string | undefined) {
  expect(nonce).toBeTruthy();
  for (const script of html.match(/<script[^>]*>/g)!) expect(script).toContain(`nonce="${nonce}"`);
}

function getTitle(html: string) {
  const title = html.match(/<title[^>]*>(.*?)<\/title>/i)?.[1];
  return title;
}

async function testCounter() {
  // autoRetry() for awaiting client-side code loading & executing
  await autoRetry(
    async () => {
      expect(await page.textContent("button")).toBe("Counter 0");
    },
    { timeout: 5 * 1000 },
  );
  // Clicked once: Solid replays a click made before hydration, so clicking again on retry would count twice
  await page.click("button");
  await autoRetry(
    async () => {
      expect(await page.textContent("button")).toBe("Counter 1");
    },
    { timeout: 5 * 1000 },
  );
}

async function fetchAsBot(pathname: string) {
  return await fetchHtml(pathname, "curl/8.5.0");
}
async function fetchAsUser(pathname: string) {
  return await fetchHtml(pathname, "chrome");
}
async function fetchHtml(pathname: string, userAgent: string) {
  const response = await fetch(getServerUrl() + pathname, { headers: { ["User-Agent"]: userAgent } });
  const html = await response.text();
  const nonce = /'nonce-([^']+)'/.exec(response.headers.get("content-security-policy") ?? "")?.[1];
  return { html, nonce };
}
