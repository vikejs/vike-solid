import solid from "@solidjs/vite-plugin";
import vike from "vike/plugin";
import type { UserConfig } from "vite";

// Without `ssr: true` on purpose
export default {
  plugins: [vike(), solid()],
} satisfies UserConfig;
