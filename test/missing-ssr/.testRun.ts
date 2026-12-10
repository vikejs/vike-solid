export { testRun };

import { autoRetry, expect, expectLog, getServerUrl, page, run, test } from "@brillout/test-e2e";

const missingSsr = "solid({ ssr: true })";

function testRun(cmd: `pnpm run ${"dev" | "preview"}`) {
  run(cmd, {
    serverIsReadyMessage: "Local:",
    // What Solid's development build and Vike then report for the page that can't hydrate
    tolerateError: ({ logText }) =>
      logText.includes("Failed attempt to create new DOM elements during hydration") ||
      logText.includes("REACTIVITY_HALTED") ||
      logText.includes("No error page defined"),
  });

  test("Missing ssr: true is reported on hydration", async () => {
    await page.goto(getServerUrl() + "/");
    await autoRetry(() => expectLog(missingSsr), { timeout: 5 * 1000 });
  });

  // A page without elements has no hydration keys either way
  test("Not reported for a page without elements", async () => {
    await page.goto(getServerUrl() + "/text");
    await page.waitForLoadState("networkidle");
    expect(await page.textContent("#root")).toBe("Only text");
  });
}
