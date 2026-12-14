import type { Config } from "vike/types";

// Defaults, so that a setting a page leaves unset has a known value
export default {
  title: "Default title",
  description: "Default description",
  image: "/default.png",
  viewport: 900,
  lang: "de",
} satisfies Config;
