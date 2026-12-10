export default {
  tolerateError,
};

function tolerateError({ logText }) {
  return [
    // Error: clientOnly() is deprecated — use <ClientOnly> https://vike.dev/ClientOnly
    "clientOnly() is deprecated",
    // Added by @solidjs/vite-plugin, until a Vike release includes https://github.com/vikejs/vike/pull/3882
    "export { $$moduleUrl }",
  ].some((txt) => logText.includes(txt));
}
