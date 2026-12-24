# Hirael

A shadcn registry of "the components shadcn/ui doesn't ship": components,
section blocks and full-page templates. Consumers run
`npx shadcn add https://hirael.com/r/<name>.json` and own the source; there is
no npm package. This repo is the showcase site, a static Next.js export that
previews every item and serves the generated `/r/*`. Full workflow and item
checklist: [CONTRIBUTING.md](./CONTRIBUTING.md).

## Stack traps

Next.js 16, React 19, Tailwind v4, pnpm 12, Vitest 5. Check the `nextjs` /
`shadcn` skills before framework code.

- **`output: "export"`, no runtime server.** Data is read at `next build` and
  frozen into `out/`. Images are `unoptimized`, route `params` are Promises,
  `dynamicParams = false`: routes come from `registry-meta.ts`.
- **React Compiler is required.** It compiles the site, the tests and every
  shipped item, and consumers are expected to enable it. No hand-written
  `useMemo` / `useCallback` / `memo` anywhere outside `ui/`; lint rejects them.
  The exception is a file under `"use no memo"` (TanStack Table components),
  which opts out of the compiler and keeps its own memoization.
- **Tailwind is CSS-first.** No config file; tokens live in `@theme inline` in
  `app/globals.css`.

## Registry

- **[registry-meta.ts](./registry/hirael/registry-meta.ts) is the single
  source of truth.** Listing an item there publishes it; sidebar, pages, counts
  and sitemap derive from it. Previews are picked up from the file layout
  (`<kind>/<name>/<name>.tsx`, `examples/<name>-demo.tsx`).
- **Generated files are never committed or hand-edited:** `registry*.json`,
  `registry-props.json`, `llms.txt`, `public/r/**` (JSON and per-item `.md`).
  `pnpm install` and `pnpm build` regenerate them. The exception is
  `content/og-shots/`: blocks' and templates' social-card screenshots, taken
  by `pnpm og:shots` after a build and committed, since the deploy has no
  browser. Re-shoot an item when its look changes.
- **`registryDependencies` by bare name.** Generation turns Hirael-to-Hirael
  deps into `/r/<name>.json` or `/r/base/<name>.json` URLs.

## Two bases

Every item exists in `registry/hirael/bases/radix/` (default, `/r/<name>.json`)
and `registry/hirael/bases/base/` (Base UI, `/r/base/<name>.json`). Meta paths
are base-relative. Author in `radix/`, then port to `base/`: identical where no
primitive is touched, otherwise `asChild` → `render`, `data-[state=…]` →
`data-open` / `data-checked` / `data-pressed` / …, anchored content →
Positioner + Popup, menu `onSelect` → `onClick`. Never change one tree only
unless the difference is deliberate.

Hooks and utilities touch no primitive, so they live once in
`registry/hirael/hooks/` and `registry/hirael/lib/` and build into both
registries. They may not import from either base; `check:registry` enforces it.

## Item shape

- **Compound API.** Flat parts, no namespacing; the bare `Name` holds state.
  A single-prop form is optional, never the only API.
- **`data-slot="<kebab>"`** on every rendered part.
- **`ui/` is shadcn primitives only**, mirrored verbatim; Hirael's own go in
  `components/`. Import via `@/registry/hirael/bases/<base>/{ui,components}/*`
  within one base; never across bases or items by relative path.
- **Adopt the consumer's design system.** Someone with their own customized
  shadcn primitives and theme must get a matching item with zero class
  cleanup. So shipped source uses only shadcn's tokens (`primary`, `muted`,
  `accent`, `border`, `ring`, `chart-*`, …) plus `success` / `warning` /
  `info` (shipped as `cssVars`), composed with `cn()`; never raw colors,
  site-only tokens (`--halo`) or site-only utilities (`container`,
  `page-rails`). `pnpm check:registry` enforces it. Tokens follow shadcn
  (`:root` light, `.dark` dark; dark is the default mode); both must work.
- **RTL with no config.** Logical properties, `rtl:rotate-180` on directional
  icons, mirrored arrow keys. Icons that aren't symmetric top to bottom
  (undo/redo, corner arrows) take `rtl:-scale-x-100` instead; a half turn draws
  them upside down. Physical geometry (`data-[side]`, Sheet `side`) stays
  physical.
- **A demo in both bases** at `examples/<name>-demo.tsx`, strings through
  `useT()` (`t({ en, ar })`).
- **Plain copy.** "Pick a date", not "Effortlessly select your desired date".
  No em dashes in site copy.

## Lint and tests

`shadcn/no-restyle` is an error: `className` on a Hirael or shadcn component
carries layout only. Fix in this order: an existing variant; a new variant, but
only on Hirael's `components/` (never `ui/`, which consumers install from
shadcn), in both bases; a wrapper element; a `contracts` entry in
`eslint.config.mjs`. Never disable it inline. Source under `bases/*/ui/**` and
`bases/*/components/**` is exempt.

Lint also keeps a file readable top to bottom, everywhere outside `ui/`:

- **Dependency order.** Nothing is used before it is defined: private pieces
  sit above the part that uses them, and the export list comes last.
- **No nested ternaries, no `else` after a `return`.** Use guard returns, a
  lookup map, or a small private component.
- **A parameter's object type is a declared interface.** Lint rejects the
  inline type; the interface goes directly above the function that takes it.

Not linted, same intent: a function fits on one screen, about 60 lines. Split a
longer one into private sub-components, hooks and pure functions in the same
file, and hand state down as props. A compound root whose props, context value
and markup alone run longer is the exception. Two tests with one basename
(`x.test.ts` beside `x.test.tsx`) hide the second from `pnpm typecheck`; name
the pure one `x-format.test.ts`.

Vitest: `*.test.ts` runs in Node, `*.test.tsx` in jsdom. Site logic tests sit
beside their file in `lib/`; registry tests live in `registry/hirael/tests/`
(never under `bases/`) and cover both bases with `describe.each`. Titles start
with "should".

Comments explain why (a quirk, a race, a constraint), never what the code
says. Shipped source reaches consumers verbatim. Prop JSDoc stays: it feeds the
API tables.

## Don't undo

- Social link is GitHub, not X.
- Generic controls are components; single-domain compositions are blocks
  (`cloud`, `saas`, `widgets`).
- Auth embeds carry a "doesn't submit" notice (Safe Browsing flagged them).
  Keep native `type="password"` in registry code and don't robots-disallow
  `/embed/`.
- One static-export app: no monorepo, no npm package.

## Gate

```bash
pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm registry:build && pnpm build
```

Plus a manual pass in light, dark and RTL, with both bases.

## Releases

One MDX file per release in `content/changelog/` (`title`, `date`, optional
`version` / `description`), written for visitors. **List new item names under
`added:`**: it dates each item and drives the 7-day "New" badge, the
recently-added rail and `datePublished`. Ship the entry with the change; the
site deploys to Cloudflare Pages on Release.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
