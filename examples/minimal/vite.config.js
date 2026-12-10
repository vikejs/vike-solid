import solid from "@solidjs/vite-plugin";
import vike from "vike/plugin";

export default {
  plugins: [vike(), solid({ ssr: true })],
};
