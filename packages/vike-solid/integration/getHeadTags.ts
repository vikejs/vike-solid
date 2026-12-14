export { getHeadTags };
export type { Viewport };

import type { HeadTag } from "@solidjs/web";

type Viewport = "responsive" | number | null;
type HeadTagsSettings = {
  title?: string | null;
  description?: string | null;
  image?: string | null;
  favicon?: string | null;
  viewport?: Viewport;
};

// `replaceRemoved`: Solid's head can't remove a tag that another useHead() registers, e.g. the page's settings, so a
// `null` or "" registers it empty instead
function getHeadTags(
  { title, description, image, favicon, viewport }: HeadTagsSettings,
  { replaceRemoved = false } = {},
): HeadTag[] {
  const tags: HeadTag[] = [];
  if (title) tags.push({ tag: "title", props: { children: title } }, meta("property", "og:title", title));
  // `null` or "": Solid's head only replaces tags, so without one the previous page's title would remain
  else if (title !== undefined) {
    tags.push({ tag: "title", props: { children: "" } });
    if (replaceRemoved) tags.push(meta("property", "og:title", ""));
  }
  if (description) tags.push(meta("name", "description", description), meta("property", "og:description", description));
  else if (description !== undefined && replaceRemoved) {
    tags.push(meta("name", "description", ""), meta("property", "og:description", ""));
  }
  if (image) tags.push(meta("property", "og:image", image), meta("name", "twitter:card", "summary_large_image"));
  if (favicon) tags.push({ tag: "link", props: { rel: "icon", href: favicon } });
  // `user-scalable=no` isn't recommended anymore:
  //   - https://stackoverflow.com/questions/22354435/to-user-scalable-no-or-not-to-user-scalable-no/22544312#comment120949420_22544312
  if (viewport === "responsive") tags.push(meta("name", "viewport", "width=device-width,initial-scale=1"));
  if (typeof viewport === "number") tags.push(meta("name", "viewport", `width=${viewport}`));
  return tags;
}

function meta(attrName: "name" | "property", attrValue: string, content: string): HeadTag {
  return { tag: "meta", props: { [attrName]: attrValue, content } };
}
