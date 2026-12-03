# blockswap

Swap any block of your page between versions, live, from a draggable floating button.
A dev tool for React / Next.js: compare two headlines, two layouts, V1 against V2, without touching the code.

![blockswap in action: switching blocks of a page between V1, V2 and V3](docs/demo.gif)

<p align="center">
  <img src="docs/screenshot-v1.png" width="49%" alt="Whole site switched to V1 from the site version menu" />
  <img src="docs/screenshot-select.png" width="49%" alt="A block selected on the page, with its own version menu" />
</p>

- Floating button, drag it anywhere. `Alt+Shift+L` locks it (padlock shown), `Alt+Shift+V` hides / shows it.
- A "Site version" menu switches the whole page at once (V1 / V2 / V3…, as many as you have).
- Click any element of the page to select it: blocks with versions get their own version menu, other elements get a ready-made prompt to ask your AI for versions.
- Your choice stays in your browser (`localStorage`). Other visitors never see it.
- Off in production: only the default version is rendered, no extra HTML.
- No dependency besides React. Its own CSS, nothing to configure in Tailwind or your theme.

> Status: 0.1, early. Tested on Next.js 16 (App Router) with React 19, and on Vite with React 18 (dev and production build).

## Use

```tsx
// any component (server or client)
import { Variants } from "blockswap";

<Variants
  id="home-title"
  label="Home title"
  initial="v2"
  options={[
    {
      name: "v1",
      label: "V1",
      description: "The old headline",
      node: <h1>Message d’absence activé.</h1>,
    },
    {
      name: "v2",
      label: "V2",
      description: "Says what we sell",
      node: <h1>Des vêtements pour décrocher.</h1>,
    },
  ]}
/>;
```

```tsx
// once, in your root layout
import { Blockswap } from "blockswap";

<Blockswap />;
```

### Options

`<Blockswap>`: `enabled` (default: not in production), `locale` (`"en"` | `"fr"`), `presets` (entries of the "Site version" menu: by default one per version name found on the page, `V1`, `V2`, `V3`…; override with e.g. `[{ name: "v1", label: "V1" }]`).

`<Variants>`: `id`, `label`, `initial` (what visitors see), `options`, `enabled` (default: not in production), `as` (wrapper tag in dev, default `"div"`; use `"span"` inside a `<p>`, `<a>`, `<button>` or any inline text).

To keep the tool on a preview deployment, pass `enabled` yourself, e.g. `enabled={process.env.NEXT_PUBLIC_BLOCKSWAP === "1"}` on both components.

## Working with an AI coding agent

Let your agent create the versions for you: it keeps the old block as `v1`, adds its work as `v2`, `v3`…, and you flip between them in the browser.
Give it [`AI-GUIDE.md`](AI-GUIDE.md) (naming rules, steps, what not to touch), or paste the short snippet at the bottom of that file into your `CLAUDE.md` / `AGENTS.md`.

Or let the CLI do it: `npx blockswap init` adds those rules to the `CLAUDE.md` or `AGENTS.md` of your project (it keeps what is already there, and does nothing if the rules are in). `npx blockswap init --dry-run` shows what it would write, and `npx blockswap guide` prints the guide.

## How it works

`<Variants>` renders every version inside a wrapper tagged with `data-blockswap-*` attributes (`display: contents`, so it doesn't affect layout), and shows only one.
`<Blockswap>` scans the page for those attributes, builds the menu, and toggles which wrapper is visible.
Both are React components: React 18+ only for now (no Vue / Svelte / plain HTML panel).

## Known limits

Only in development: in production there is no wrapper and no panel, just the `initial` version.

- **Structural CSS.** The wrapper is an extra element in the DOM. Selectors like `:first-child`, `:nth-child`, `> *` or Tailwind's `space-y-*` / `divide-*` can see it instead of your element. Wrap a whole container (a section, a list) rather than a single child of such a parent.
- **Lists and tables.** Wrap the whole `<ul>` / `<table>`, not each `<li>` / `<tr>` (a `div` wrapper isn't valid there).
- **Selecting on the page** intercepts clicks on the page while it's on, so your own click handlers don't fire. Switch it off with the "Click an element on the page" button when you need to use the page. Iframes and videos can be selected as a whole, not their inside.
- A focus trap (some modal libraries) may refuse focus to the panel's menus while a modal is open.

## Build

```bash
npm install
npm run build   # tsc → dist/
```

MIT
