// Landing page: bundles demo.jsx (the real blockswap from ../src) and serves landing/ on :5174.
//   npm run landing            → watch + serve
//   node landing/serve.mjs --build → one-shot minified build of demo.js (for a static deploy)
import { build, context } from "esbuild";
import { fileURLToPath } from "node:url";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const options = {
  entryPoints: [here("demo.jsx")],
  bundle: true,
  minify: true,
  outfile: here("demo.js"),
  jsx: "automatic",
  target: "es2020",
  // React's production build; <Variants>/<Blockswap> get `enabled` explicitly in demo.jsx.
  define: { "process.env.NODE_ENV": '"production"' },
  // a single React copy, the repo's
  alias: { react: here("../node_modules/react"), "react-dom": here("../node_modules/react-dom") },
  logLevel: "info",
};

if (process.argv.includes("--build")) {
  await build(options);
} else {
  const ctx = await context(options);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: here("."), port: 5174, host: "127.0.0.1" });
  console.log(`\n  blockswap landing → http://127.0.0.1:${port}\n`);
}
