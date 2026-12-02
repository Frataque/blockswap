# blockswap: guide for AI coding agents

Read this before you touch UI in a project that uses `blockswap`.
Goal: when you change a block of the page, **keep the old version next to the new one** so the human can flip between them live (floating button, bottom right) instead of reading a diff.

## The rule

Whenever you rewrite, redesign or rephrase an existing block (headline, hero, button, card, section, pricing row…), do not overwrite it. Wrap it in `<Variants>` and add your work as a **new version**.

```tsx
import { Variants } from "blockswap";

<Variants
  id="home-title"            // stable, unique on the page, kebab-case
  label="Home title"         // what the human sees in the menu
  initial="v2"               // version visitors see (see "initial" below)
  options={[
    { name: "v1", label: "V1", description: "Original headline", node: <h1>Message d’absence activé.</h1> },
    { name: "v2", label: "V2", description: "Says what we sell", node: <h1>Des vêtements pour décrocher.</h1> },
  ]}
/>
```

## Naming versions

- `name`: `v1`, `v2`, `v3`… in creation order. **`v1` is always the code that existed before you.** Never renumber, never reuse a number.
- `label`: the same, uppercase (`V1`, `V2`). Keep it short, it is a dropdown entry.
- `description`: one short sentence on what changes in that version (it shows under the dropdown). This is how the human tells versions apart, so make it specific.
- Use the same names (`v1`, `v2`…) across blocks that belong to the same idea or iteration. The "Whole page" buttons switch every block that has that name at once. A block that has no `v3` simply keeps its current choice when the human clicks "V3".

## Steps

**New block to compare (first change to existing code)**
1. Copy the current JSX as-is into `v1`.
2. Put your new JSX in `v2`.
3. Pick a stable `id` and a clear `label`.

**Another iteration on a block that already uses `<Variants>`**
1. Do not edit existing versions (the human may prefer them).
2. Append `v3` (then `v4`…) to `options` with its own `description`.

**Brand-new block with no previous code**
Don't wrap it. Only use `<Variants>` when there is something to compare.

## Where to put `<Variants>`

- Inside a `<p>`, `<a>`, `<button>` or any inline text: add `as="span"` (the default wrapper is a `div`, invalid there).
- For lists and tables: wrap the whole `<ul>` / `<table>`, never each `<li>` / `<tr>`.
- Don't wrap one child of a parent whose CSS relies on `:first-child`, `:nth-child`, `> *`, `space-y-*` or `divide-*`: wrap the whole parent instead.

## `initial`

`initial` is the version real visitors see. Set it to the version the human last validated; when they haven't chosen, use your newest version only if they asked for that change, otherwise leave `initial` on what was live before. Never change `initial` on a block you weren't asked to touch.

## Technical rules

- Each version is a complete `node`. Don't share state between versions and don't put hooks inside `<Variants>` itself: it is a plain component and works in Server and Client Components.
- All versions are in the HTML at the same time (only one visible). Avoid duplicated `id=` attributes, `autoFocus`, or analytics fired on mount inside versions. Prefix ids per version if you need them (`id="cta-v2"`).
- `<Blockswap />` is mounted **once**, in the root layout. Don't add it again. Don't pass `presets`: the "Whole page" buttons are derived from the version names on the page.
- Both components are off in production by default: visitors only get the `initial` version, with no extra HTML. Don't add your own `NODE_ENV` checks.
- Choices live in the human's browser (`localStorage`), not in the code. Changing a choice never needs a code change.

## Retiring versions

Only when the human says "keep V2" (or equivalent):
1. Replace the `<Variants>` with the JSX of the chosen version.
2. Delete the others. Don't leave dead versions behind.

## Snippet to paste in your project's `CLAUDE.md` / `AGENTS.md`

```md
## Versions with blockswap
When you change an existing UI block, keep the old one and add yours as a new version with `<Variants>` from "blockswap".
v1 = the code that existed before; add v2, v3… in order; never edit or renumber existing versions; one-line `description` per version.
Don't change `initial` on blocks you weren't asked to touch. Details: node_modules/blockswap/AI-GUIDE.md
```
