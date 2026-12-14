import dts from "rollup-plugin-dts";
import withSolid from "./with-solid.js";

export default [
  withSolid({
    input: {
      "integration/onRenderHtml": "./integration/onRenderHtml.tsx",
      "+config": "./+config.ts",
      "hooks/usePageContext": "./hooks/usePageContext.tsx",
      "hooks/useHydrated": "./hooks/useHydrated.tsx",
      "hooks/useData": "./hooks/useData.tsx",
      "hooks/useConfig/useConfig-client": "./hooks/useConfig/useConfig-client.ts",
      "hooks/useConfig/useConfig-server": "./hooks/useConfig/useConfig-server.ts",
      "components/Config/Config-client": "./components/Config/Config-client.ts",
      "components/Config/Config-server": "./components/Config/Config-server.ts",
      "components/Head/Head-client": "./components/Head/Head-client.ts",
      "components/Head/Head-server": "./components/Head/Head-server.ts",
      "components/ClientOnly": "./components/ClientOnly.tsx",
    },
    ssr: true,
    external: ["vike/server", "vike/plugin", "vike/getPageContext", "vite", "magic-string", "oxc-walker"],
  }),
  withSolid({
    input: {
      "integration/onRenderClient": "./integration/onRenderClient.tsx",
      "hooks/usePageContext": "./hooks/usePageContext.tsx",
      "hooks/useHydrated": "./hooks/useHydrated.tsx",
      "hooks/useData": "./hooks/useData.tsx",
      "hooks/useConfig/useConfig-client": "./hooks/useConfig/useConfig-client.ts",
      "hooks/useConfig/useConfig-server": "./hooks/useConfig/useConfig-server.ts",
      "components/Config/Config-client": "./components/Config/Config-client.ts",
      "components/Config/Config-server": "./components/Config/Config-server.ts",
      "components/Head/Head-client": "./components/Head/Head-client.ts",
      "components/Head/Head-server": "./components/Head/Head-server.ts",
      "components/ClientOnly": "./components/ClientOnly.tsx",
    },
    ssr: false,
    external: ["vike/server", "vike/plugin", "vike/getPageContext"],
  }),
  {
    input: [
      "./+config.ts",
      "./hooks/usePageContext.tsx",
      "./hooks/useHydrated.tsx",
      "./hooks/useData.tsx",
      "./hooks/useConfig/useConfig-client.ts",
      "./hooks/useConfig/useConfig-server.ts",
      "./components/Config/Config-client.ts",
      "./components/Config/Config-server.ts",
      "./components/Head/Head-client.ts",
      "./components/Head/Head-server.ts",
      "./components/ClientOnly.tsx",
    ],
    output: [{ dir: "dist", format: "es", sanitizeFileName: false }],
    external: ["vite", "magic-string", "oxc-walker"],
    plugins: [dts()],
  },
];
