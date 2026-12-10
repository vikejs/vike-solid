import solid from "@solidjs/vite-plugin";
import vike from "vike/plugin";
import type { UserConfig } from "vite";

export default {
  plugins: [vike(), solid({ ssr: true })],
} satisfies UserConfig;
