import { context } from "esbuild";
import { fileURLToPath } from "node:url";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const ctx = await context({
  entryPoints: [here("main.jsx")],
  bundle: true,
  outfile: here("main.js"),
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"development"' },
  // une seule copie de React, celle du repo
  alias: { react: here("../node_modules/react"), "react-dom": here("../node_modules/react-dom") },
  logLevel: "info",
});
await ctx.watch();
const { port } = await ctx.serve({ servedir: here("."), port: 5173, host: "127.0.0.1" });
console.log(`\n  blockswap demo → http://127.0.0.1:${port}\n`);
