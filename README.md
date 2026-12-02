# blockswap

Swap any block of your page between versions, live, from a draggable floating button.
A dev tool for React / Next.js: compare two headlines, two layouts, a before and an after, without touching the code.

- Floating button, drag it anywhere. `Alt+Shift+L` locks it (padlock shown), `Alt+Shift+V` hides / shows it.
- One selector per block, a "whole page: before / after" switch, a "Show" link that scrolls to the block.
- Your choice stays in your browser (`localStorage`). Other visitors never see it.
- Off in production: only the default version is rendered, no extra HTML.
- No dependency besides React. Its own CSS, nothing to configure in Tailwind or your theme.

> Status: 0.1, early. Tested on Next.js 16 (App Router) and React 19 only.

## Use

```tsx
// any component (server or client)
import { Variants } from "blockswap";

<Variants
  id="home-title"
  label="Home title"
  initial="after"
  options={[
    {
      name: "before",
      label: "Before",
      description: "The old headline",
      node: <h1>Message d’absence activé.</h1>,
    },
    {
      name: "after",
      label: "After",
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

`<Blockswap>`: `enabled` (default: not in production), `locale` (`"en"` | `"fr"`), `presets` (buttons for "whole page", e.g. `[{ name: "before", label: "Before" }, { name: "after", label: "After" }]`).

`<Variants>`: `id`, `label`, `initial` (what visitors see), `options`, `enabled` (default: not in production).

To keep the tool on a preview deployment, pass `enabled` yourself, e.g. `enabled={process.env.NEXT_PUBLIC_BLOCKSWAP === "1"}` on both components.

## How it works

`<Variants>` renders every version inside a wrapper tagged with `data-blockswap-*` attributes, and shows only one.
`<Blockswap>` scans the page for those attributes, builds the menu, and toggles which wrapper is visible.
Any framework that can output these attributes can be driven by it. Only the `<Variants>` helper is React-specific.

## Build

```bash
npm install
npm run build   # tsc → dist/
```

MIT
