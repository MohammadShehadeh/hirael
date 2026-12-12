---
name: hirael
description: Find, install and use Hirael items, the components shadcn/ui doesn't ship (multi-select, date range picker, data tables, upload queues, kanban boards and more), plus section blocks (heroes, pricing, checkout, sign-in, dashboards) and full-page templates. Use when someone asks for a UI piece that isn't a shadcn/ui primitive in a project that has a components.json, mentions Hirael or @hirael, or wants a landing page or app screen built from ready sections.
---

# Hirael

Hirael is a shadcn registry. Its items install with the shadcn CLI and copy their source into the project. There is no npm package to import from. Once an item is installed, the code belongs to the project and can be edited like any other file.

The catalog has three kinds of item:

- **Components** (`registry:component`), such as `multi-select` and `date-range-picker`. They install to `components/<name>.tsx`.
- **Blocks** (`registry:block`), which are page sections numbered within a category, such as `hero-10`, `pricing-04`, `login-04` and `ecommerce-05`. They install to `components/blocks/<name>.tsx`.
- **Templates**, which are full pages, such as `agency-landing` and `portfolio`. They install to `components/templates/<name>/`.

There are also a few hooks (`use-controllable-state` and others) and utilities. Components pull these in on their own.

## 1. Check the project

1. The project needs a `components.json`. If there isn't one, run `npx shadcn@latest init` first.
2. Work out which primitives the project uses, because Hirael ships every item twice. If `package.json` depends on `@base-ui/react`, the project uses **Base UI**. If it depends on `radix-ui` or `@radix-ui/*`, it uses **Radix UI**. If both are present, the `style` in `components.json` decides: styles that start with `base-` are Base UI.
3. Add the `@hirael` namespace to `components.json` if it isn't there, pointing at the matching registry:

   ```json
   {
     "registries": {
       "@hirael": "https://hirael.com/r/{name}.json"
     }
   }
   ```

   For Base UI, use `https://hirael.com/r/base/{name}.json`. Keep `{name}` exactly as written.

4. Hirael items leave memoization to the React Compiler. If the project doesn't have it on, say so and offer to turn it on (`reactCompiler: true` in `next.config.ts`, or the Babel plugin for Vite and other setups). The items work without it, but they re-render more.

## 2. Find the right item

Search the registry with the shadcn CLI:

```bash
npx shadcn@latest search @hirael -q "date range"
npx shadcn@latest search @hirael -q "pricing" -t block
```

Results are ranked, so the best match comes first. For a broader view, read `https://hirael.com/llms.txt`. It lists every item with a one-line description, grouped into components, blocks by category, templates, and hooks and utilities.

Before installing anything, read the item's Markdown page: `https://hirael.com/r/<name>.md`, or `https://hirael.com/r/base/<name>.md` for Base UI. It has the install command, a usage example, every part and prop, and the full source. Use the parts and prop names it shows. Don't guess them.

Pick one item that fits. If two are close, say which one you chose and why.

## 3. Install

```bash
npx shadcn@latest add @hirael/<name>
```

Several names can go in one command. The CLI also installs the shadcn/ui primitives, Hirael hooks and npm packages that the item depends on. If the project has its own customized versions of those primitives, the CLI asks before it overwrites them. Keep the project's versions: Hirael items work with them.

To update an item that's already installed, run the same command with `--overwrite`. That replaces any local edits, so check that the work is committed first.

## 4. Use it

- **Components** use a compound API. The bare name holds the state and the parts sit inside it, as in this example (check the item's Markdown for the real parts):

  ```tsx
  <MultiSelect value={value} onValueChange={setValue} options={options}>
    <MultiSelectTrigger placeholder="Pick frameworks" />
    <MultiSelectContent searchPlaceholder="Filter" />
  </MultiSelect>
  ```

  Most props can be controlled (`value` with `onValueChange`) or left uncontrolled (`defaultValue`).

- **Blocks and templates** are complete sections with sample data. The content sits in constants at the top of the file (`const PLANS = …`, `const SERVICES = …`). Replace those with the project's real content or props, and leave the layout alone unless the user asks for changes.
- Sample people and companies use placeholder names. Replace them before the page ships.
- Blocks that collect sensitive data, such as sign-in and checkout, don't submit anywhere. Wire their submit handlers to the project's own backend.

## 5. Keep it on the project's design system

Hirael items only use shadcn theme tokens (`primary`, `muted`, `accent`, `border`, `ring`, `chart-1` to `chart-5`, and so on), plus `success`, `warning` and `info`, which the CLI adds to the project's CSS when an item needs them. So an installed item picks up the project's theme on its own.

- To change how every item looks, change the theme tokens. Don't add raw colors (`bg-blue-500`, hex values) to the installed files.
- Hirael components own their own styles. When you place one, pass layout classes in `className` (margins, width, grid placement). Pass the look through the props and variants the item provides.
- Items work right-to-left without changes. Set `dir="rtl"` on a parent element or on `<html>`.

## Things to avoid

- Don't install the Radix UI version into a Base UI project, or the other way round. Their primitive props differ (`asChild` against `render`), so the result won't type-check.
- Don't rebuild something Hirael already has. Search first.
- Don't change files under `components/ui/`. Those are the project's shadcn/ui primitives, and Hirael items are written to work with them as they are.
