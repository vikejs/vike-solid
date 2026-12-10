import solid from "@solidjs/vite-plugin";
import type { UserConfig } from "vite";

const root = process.cwd();

// Return `UserConfigInterop` instead of `UserConfig` to avoid type mismatch upon different Vite versions
type UserConfigInterop = Record<string, unknown>;
const config: UserConfigInterop = {
  root,
  plugins: [solid({ ssr: true })],
  server: {
    port: process.env.PORT ? parseInt(process.env.PORT) : undefined,
  },
} satisfies UserConfig;

export default config;
