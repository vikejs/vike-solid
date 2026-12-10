import solid from "@solidjs/vite-plugin";
import vike from "vike/plugin";
import type { UserConfig } from "vite";

// Solid's plugin listed first, unlike in the examples, so that <ClientOnly> is checked with both orders
export default {
  plugins: [solid({ ssr: true }), vike()],
} satisfies UserConfig;
