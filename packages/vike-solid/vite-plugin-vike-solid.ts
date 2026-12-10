import solidPlugin, { type Options as SolidOptions } from "@solidjs/vite-plugin";
import { mergeConfig, type Plugin } from "vite";
import { pluginClientOnly } from "./vite/pluginClientOnly.js";

function overrideConfig(): Plugin {
  return {
    name: "vite-plugin-vike-solid",
    config: () => ({
      optimizeDeps: {
        include: ["solid-js", "@solidjs/web", "vike-solid/__internal/integration/onRenderClient"],
      },
    }),
  };
}

type PluginInterop = Record<string, unknown> & { name: string };
// Return `PluginInterop` instead of `Plugin` to avoid type mismatch upon different Vite versions
export default function (options: Partial<SolidOptions> = {}): PluginInterop[] {
  const plugins: Plugin[] = [
    pluginClientOnly(),
    // `ssr: true` compiles hydratable output for both the server and the client
    ...solidPlugin(mergeConfig({ ssr: true }, options ?? {})),
    overrideConfig(),
  ];
  return plugins as PluginInterop[];
}
