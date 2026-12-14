export { Config };

import { useConfig } from "../../hooks/useConfig/useConfig-client.js";
import type { ConfigFromHook } from "../../types/Config.js";
import { untrack } from "solid-js";

function Config(props: ConfigFromHook): null {
  const config = useConfig();
  untrack(() => config(props));
  return null;
}
