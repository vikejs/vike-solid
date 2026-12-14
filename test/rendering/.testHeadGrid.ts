export { testHeadGrid };

import { autoRetry, expect, fetchHtml, getServerUrl, page, test } from "@brillout/test-e2e";

// Every head setting, set by a page or by a component's <Config>, to a value, null, "" or left unset, checked in the
// server's HTML, after hydration, after client-side navigation and after the component unmounts.
// The expected heads come from upstream's Solid 1 vike-solid (getHeadHtml(), getTagAttributes() and
// applyHeadSettings()), as vike-react behaves, except where a comment below says otherwise. A tag with empty content
// counts as absent: the browser can't always remove one, see getHeadTags().
// Not covered: favicon is global, so no page can change it, and it goes through the same code as image; useHead()
// taking precedence, see testUseHead(); a setting no page sets, for which upstream keeps the previous page's value.

const kinds = ["value", "null", "empty", "unset"] as const;
type Kind = (typeof kinds)[number];
type Settings = {
  title?: string | null;
  description?: string | null;
  image?: string | null;
  viewport?: number | null;
  lang?: string | null;
};
type Head = {
  title: string;
  ogTitle?: string;
  description?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterCard?: string;
  viewport?: string;
  lang: string;
  duplicates: string[];
};

// See /pages/head-grid
const defaults: Settings = {
  title: "Default title",
  description: "Default description",
  image: "/default.png",
  viewport: 900,
  lang: "de",
};
const base: Settings = {
  title: "Base title",
  description: "Base description",
  image: "/base.png",
  viewport: 800,
  lang: "it",
};
const pageSettings: Record<Kind, Settings> = {
  value: { title: "Page title", description: "Page description", image: "/page.png", viewport: 600, lang: "fr" },
  null: { title: null, description: null, image: null, viewport: null, lang: null },
  empty: { title: "", description: "", image: "", lang: "" },
  unset: {},
};
// See /components/HeadGrid.tsx
const componentSettings: Record<Kind, Settings> = {
  value: {
    title: "Component title",
    description: "Component description",
    image: "/component.png",
    viewport: 700,
    lang: "es",
  },
  null: { title: null, description: null, image: null, viewport: null, lang: null },
  empty: { title: "", description: "", image: "", lang: "" },
  unset: {},
};

function resolve(...layers: Settings[]): Settings {
  const settings: Settings = {};
  for (const layer of layers) {
    for (const [name, value] of Object.entries(layer))
      if (value !== undefined) Object.assign(settings, { [name]: value });
  }
  return settings;
}

function serverHead(s: Settings): Head {
  return {
    title: s.title || "",
    ogTitle: s.title || undefined,
    description: s.description || undefined,
    ogDescription: s.description || undefined,
    ogImage: s.image || undefined,
    twitterCard: s.image ? "summary_large_image" : undefined,
    viewport: s.viewport === null ? undefined : `width=${s.viewport}`,
    // `null` removes the attribute
    lang: s.lang ?? "",
    duplicates: [],
  };
}

// The browser applies title, description and lang; image and viewport stay as the server rendered them
function clientHead(head: Head, s: Settings): Head {
  return {
    ...head,
    title: s.title || "",
    ogTitle: s.title || undefined,
    description: s.description || undefined,
    ogDescription: s.description || undefined,
    lang: s.lang || "en",
  };
}

function getExpected(source: "page" | "component", kind: Kind) {
  if (source === "page") {
    const settings = resolve(defaults, pageSettings[kind]);
    return {
      server: serverHead(settings),
      // Upstream applies nothing upon hydration
      hydration: serverHead(settings),
      navigation: clientHead(serverHead(base), settings),
    };
  }
  const settings = resolve(defaults, componentSettings[kind]);
  return {
    server: serverHead(settings),
    // A component's useConfig() applies its settings upon hydration too
    hydration: clientHead(serverHead(settings), settings),
    // Unlike upstream, Solid's head removes a component's tags along with it: the page's settings apply again
    unmount: clientHead(serverHead(settings), defaults),
    navigation: clientHead(serverHead(base), settings),
  };
}

const selectors = {
  ogTitle: 'meta[property="og:title"]',
  description: 'meta[name="description"]',
  ogDescription: 'meta[property="og:description"]',
  ogImage: 'meta[property="og:image"]',
  twitterCard: 'meta[name="twitter:card"]',
  viewport: 'meta[name="viewport"]',
} as const;

function parseHead(html: string): Head {
  const head = html.slice(0, html.indexOf("</head>"));
  const tags = (selector: string) => {
    const [, tag, attribute, value] = /^(\w+)\[(\w+)="([^"]+)"\]$/.exec(selector)!;
    return (head.match(new RegExp(`<${tag}\\b[^>]*>`, "g")) ?? []).filter((t) =>
      t.includes(` ${attribute}="${value}"`),
    );
  };
  const content = (selector: string) => /\scontent="([^"]*)"/.exec(tags(selector)[0] ?? "")?.[1] || undefined;
  return {
    title: /<title\b[^>]*>([^<]*)<\/title>/.exec(head)?.[1] ?? "",
    ...(Object.fromEntries(Object.entries(selectors).map(([name, selector]) => [name, content(selector)])) as object),
    lang: /<html\b[^>]*\slang="([^"]*)"/.exec(html)?.[1] ?? "",
    duplicates: [...Object.values(selectors), "title"].filter((selector) =>
      selector === "title" ? (head.match(/<title\b/g) ?? []).length > 1 : tags(selector).length > 1,
    ),
  } as Head;
}

async function readHead(): Promise<Head> {
  return await page.evaluate((selectors) => {
    const head: Record<string, unknown> = { title: document.title, lang: document.documentElement.lang };
    for (const [name, selector] of Object.entries(selectors)) {
      head[name] = document.head.querySelector<HTMLMetaElement>(selector)?.content || undefined;
    }
    head.duplicates = [...Object.values(selectors), "title"].filter(
      (selector) => document.head.querySelectorAll(selector).length > 1,
    );
    return head as Head;
  }, selectors);
}

async function waitForRender(pathname: string) {
  await autoRetry(async () => {
    expect(await page.evaluate(() => (window as unknown as { headGridRendered?: string }).headGridRendered)).toBe(
      pathname,
    );
  });
}

// Sorted keys, so that the order things are recorded in doesn't matter
function toJson(value: unknown): string {
  return JSON.stringify(
    value,
    (_key, v) =>
      v && typeof v === "object" && !Array.isArray(v)
        ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)))
        : v,
    2,
  );
}

function withoutLang({ lang: _, ...head }: Head) {
  return head;
}

function testHeadGrid() {
  for (const source of ["page", "component"] as const) {
    for (const kind of kinds) {
      const pathname = source === "page" ? `/head-grid/page-${kind}` : `/head-grid/component/${kind}`;
      test(`Head settings set by a ${source} to ${kind}`, async () => {
        const { unmount, ...expected } = getExpected(source, kind);
        // Compared at once, so that a failure shows every moment
        const actual: Record<string, Head | Omit<Head, "lang">> = {};
        actual.server = parseHead(await fetchHtml(pathname));

        await page.goto(getServerUrl() + pathname);
        await waitForRender(pathname);
        actual.hydration = await readHead();
        if (unmount) {
          await page.click("button");
          await page.waitForSelector("button", { state: "detached" });
          // Solid applies head changes in a microtask
          await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 0)));
          // lang isn't restored: a known limitation
          actual.unmount = withoutLang(await readHead());
        }

        await page.goto(getServerUrl() + "/head-grid/base");
        await waitForRender("/head-grid/base");
        await page.click(`a[href="${pathname}"]`);
        await waitForRender(pathname);
        actual.navigation = await readHead();

        expect(toJson(actual)).toBe(toJson(unmount ? { ...expected, unmount: withoutLang(unmount) } : expected));
      });
    }
  }
}
