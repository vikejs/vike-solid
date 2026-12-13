// https://vike.dev/onRenderHtml

import isBot from "isbot-fast";
import { HydrationScript, renderToStream, renderToString, type JSX } from "@solidjs/web";
import { For, Hydration, NoHydration } from "solid-js";
import { dangerouslySkipEscape, escapeInject, stampPipe } from "vike/server";
import type { OnRenderHtmlAsync, PageContextServer } from "vike/types";
import { PageContextProvider } from "../hooks/usePageContext.js";
import type { Head } from "../types/Config.js";
import type { PageContextInternal } from "../types/PageContext.js";
import { getTagAttributesString, type TagAttributes } from "../utils/getTagAttributesString.js";
import { isCallable } from "../utils/isCallable.js";
import { isNotNullish } from "../utils/isNotNullish.js";
import { isObject } from "../utils/isObject.js";
import { isType } from "../utils/isType.js";
import { getHeadSetting } from "./getHeadSetting.js";
import { getPageElement } from "./getPageElement.js";
import { HeadSettings } from "./HeadSettings.js";
import { configsClientSide } from "../hooks/useConfig/configsClientSide.js";
import { objectKeys } from "../utils/objectKeys.js";
import { includes } from "../utils/includes.js";

export { onRenderHtml };

type TPipe = Parameters<typeof stampPipe>[0];

const onRenderHtml: OnRenderHtmlAsync = async (
  pageContext: PageContextServer & PageContextInternal,
): ReturnType<OnRenderHtmlAsync> => {
  const document = () => getDocument(pageContext);
  const nonce = pageContext.cspNonce ?? undefined;
  // Stops the render when the client leaves: Solid can't tell through the stream Vike hands it
  const signal = pageContext.abortSignal;
  const streamSetting = resolveStreamSetting(pageContext);
  const userAgent: string | undefined =
    pageContext.headers?.["user-agent"] ||
    // TODO/eventually: remove old way of acccessing the User Agent header.
    // @ts-expect-error Property 'userAgent' does not exist on type
    pageContext.userAgent;

  const isBotRequest = !!userAgent && isBot(userAgent);
  if (pageContext.Page && streamSetting.enable && !isBotRequest) {
    const { headHtml, pipe } = await renderToHeadAndBodyStream(
      document,
      { nonce, signal },
      streamSetting.type ?? "node",
      (shell) => setDocumentAttributes(shell, pageContext),
    );
    const head = insertHeadElements(headHtml, pageContext);
    removeServerOnlyConfigFromHook(pageContext);
    return escapeInject`<!DOCTYPE html>${dangerouslySkipEscape(head)}${pipe}</body></html>`;
  }

  const html =
    pageContext.Page && isBotRequest
      ? await renderToStream(document, { nonce, signal })
      : renderToString(document, { nonce });
  const htmlWithHead = insertHeadElements(setDocumentAttributes(html, pageContext), pageContext);
  removeServerOnlyConfigFromHook(pageContext);
  return dangerouslySkipEscape(`<!DOCTYPE html>${htmlWithHead}`);
};

// The document shell isn't hydrated: the client hydrates only the page, inside #root
function getDocument(pageContext: PageContextServer & PageContextInternal) {
  return (
    <NoHydration>
      <html>
        <head>
          <meta charset="UTF-8" />
          __VIKE_ASSETS_BEGIN__
          <PageContextProvider pageContext={pageContext}>
            {/* Otherwise rendered by the page */}
            {!pageContext.Page && <HeadSettings />}
            <For each={ensureArray(pageContext.config.Head).filter(isNotNullish)}>
              {(Head) => (isElement(Head) ? Head : <Head />)}
            </For>
          </PageContextProvider>
          <HydrationScript />
        </head>
        <body>
          <div id="root">{pageContext.Page && <Hydration>{getPageElement(pageContext)}</Hydration>}</div>
        </body>
      </html>
    </NoHydration>
  );
}

// Vike injects its tags only into the HTML around the stream. The shell's `</body></html>` is moved there too, because
// Solid appends what it streams later to the shell.
function renderToHeadAndBodyStream(
  document: () => JSX.Element,
  options: { nonce: string | undefined; signal: AbortSignal },
  type: "node" | "web",
  completeShell: (shell: string) => string,
): Promise<{ headHtml: string; pipe: TPipe }> {
  return new Promise((resolve, reject) => {
    let html = "";
    let chunks: string[] = [];
    let target: { write: (chunk: string) => void; end: () => void } | undefined;
    let shellSent = false;
    let ended = false;

    const pipeTo = (writable: NonNullable<typeof target>) => {
      chunks.forEach((chunk) => writable.write(chunk));
      chunks = [];
      if (ended) writable.end();
      else target = writable;
    };
    const pipe: TPipe =
      type === "web"
        ? (writable: WritableStream) => {
            const writer = writable.getWriter();
            const encoder = new TextEncoder();
            // Rejected when the browser disconnects
            pipeTo({
              write: (chunk) => writer.write(encoder.encode(chunk)).catch(() => {}),
              end: () => writer.close().catch(() => {}),
            });
          }
        : (writable: { write: (chunk: string) => void; end: () => void }) => pipeTo(writable);
    stampPipe(pipe, type === "web" ? "web-stream" : "node-stream");

    renderToStream(document, options).pipe({
      write(chunk) {
        if (shellSent) {
          if (target) target.write(chunk);
          else chunks.push(chunk);
          return;
        }
        html += chunk;
        const shell = /^(?<shell>[\s\S]*?<\/head>[\s\S]*?)<\/body>\s*<\/html>/.exec(html);
        if (!shell?.groups) return;
        let shellHtml: string;
        try {
          shellHtml = completeShell(shell.groups.shell);
        } catch (error) {
          // Solid catches what write() throws and stops rendering, but this promise would never settle
          reject(error);
          throw error;
        }
        shellSent = true;
        const headEnd = shellHtml.indexOf("</head>") + "</head>".length;
        chunks.push(shellHtml.slice(headEnd) + html.slice(shell[0].length));
        html = "";
        resolve({ headHtml: shellHtml.slice(0, headEnd), pipe });
      },
      end() {
        ended = true;
        target?.end();
        if (!shellSent) reject(new Error("[vike-solid] The HTML stream ended before sending the document's shell"));
      },
    });
  });
}

// Set by useConfig() and <Head> while rendering the page, i.e. after the document's <head> was rendered
function insertHeadElements(html: string, pageContext: PageContextServer & PageContextInternal) {
  pageContext._headAlreadySet = true;
  const headElementsHtml = [
    ...ensureArray(pageContext._configFromHook?.Head),
    ...ensureArray(pageContext._configFromComponent?.Head),
  ]
    .filter(isNotNullish)
    .map((Head) => getHeadElementHtml(Head, pageContext))
    .join("");
  const headEnd = html.indexOf("</head>");
  return html.slice(0, headEnd) + headElementsHtml + html.slice(headEnd);
}

// Keep only what the client-side applies upon navigation, and remove the rest (HTML-only and/or non-serializable values
// such as <Head> components). https://github.com/vikejs/vike-vue/issues/233
function removeServerOnlyConfigFromHook(pageContext: PageContextInternal) {
  const configFromHook = pageContext._configFromHook;
  if (!configFromHook) return;
  objectKeys(configFromHook).forEach((configName) => {
    if (!includes(configsClientSide, configName)) delete configFromHook[configName];
  });
  // Remove it altogether if there isn't anything left, saving KBs sent to the client
  if (objectKeys(configFromHook).length === 0) delete pageContext._configFromHook;
}

function getHeadElementHtml(Head: Head, pageContext: PageContextServer): string {
  let headElement: () => JSX.Element;
  if (isElement(Head)) {
    headElement = () => Head;
  } else {
    headElement = () => (
      <PageContextProvider pageContext={pageContext}>
        <Head />
      </PageContextProvider>
    );
  }
  const headElementHtml = renderToString(headElement, { nonce: pageContext.cspNonce ?? undefined });
  return headElementHtml;
}
function isElement(value: unknown): value is JSX.Element {
  return !isCallable(value);
}
function ensureArray<T>(a: T) {
  if (typeof a === "undefined" || a === null) return [];
  if (Array.isArray(a)) return a;
  return [a];
}

// Set by useConfig() and <Config> while rendering the page, i.e. after the document's opening tags were rendered
function setDocumentAttributes(html: string, pageContext: PageContextServer) {
  const { htmlAttributesString, bodyAttributesString, rootAttributesString } = resolveTagAttributes(pageContext);
  return html
    .replace(/^<html>/, () => `<html${htmlAttributesString}>`)
    .replace('<body><div id="root">', () => `<body${bodyAttributesString}><div${rootAttributesString}>`);
}

function resolveTagAttributes(pageContext: PageContextServer) {
  let lang = getHeadSetting<string | null>("lang", pageContext);
  // Don't set `lang` to its default value if it's `null` (so that users can set it to `null` in order to remove the default value)
  if (lang === undefined) lang = "en";

  const bodyAttributes = mergeTagAttributesList(getHeadSetting<TagAttributes[]>("bodyAttributes", pageContext));
  const htmlAttributes = mergeTagAttributesList(getHeadSetting<TagAttributes[]>("htmlAttributes", pageContext));
  const rootAttributes = mergeTagAttributesList(getHeadSetting<TagAttributes[]>("rootAttributes", pageContext));

  return {
    htmlAttributesString: getTagAttributesString({ ...htmlAttributes, lang: lang ?? htmlAttributes.lang }),
    bodyAttributesString: getTagAttributesString(bodyAttributes),
    // The root element's `id` is used by onRenderClient(): it's the user's responsibility not to override it.
    rootAttributesString: getTagAttributesString({ id: "root", ...rootAttributes }),
  };
}
function mergeTagAttributesList(tagAttributesList: TagAttributes[] = []) {
  const tagAttributes: TagAttributes = {};
  tagAttributesList.forEach((tagAttrs) => Object.assign(tagAttributes, tagAttrs));
  return tagAttributes;
}

type StreamSetting = {
  type: "node" | "web" | null;
  enable: boolean | null;
};
function resolveStreamSetting(pageContext: PageContextServer): StreamSetting {
  const { stream } = pageContext.config;
  const streamSetting: StreamSetting = {
    type: null,
    enable: null,
  };
  // Copied: reversing in place would flip Vike's config, which it shares between requests
  [...(stream ?? [])]
    .reverse()
    .filter(isNotNullish)
    .forEach((setting) => {
      if (typeof setting === "boolean") {
        streamSetting.enable = setting;
        return;
      }
      if (typeof setting === "string") {
        streamSetting.type = setting;
        streamSetting.enable = true;
        return;
      }
      if (isObject(setting)) {
        if (setting.enable !== null) streamSetting.enable = setting.enable ?? true;
        if (setting.type !== undefined) streamSetting.type = setting.type;
        return;
      }
      isType<never>(setting);
      throw new Error(`Unexpected +stream value ${setting}`);
    });
  return streamSetting;
}
