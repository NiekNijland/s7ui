# Contributing to s7ui

Thanks for helping. s7ui is small on purpose: every piece is drawn by hand, accessible, and copy-pasteable through the shadcn CLI.

## Ground rules

1. **Read [CONVENTIONS.md](CONVENTIONS.md).** It is the spec: pixel scale, measurements, density tokens, fonts, forced colors.
2. **Original artwork only.** No Apple logo, icons, fonts, sounds or screenshots, and nothing traced from them. Draw with `<Bitmap>` from rows of characters. Apple names may appear in prose ("in the style of System 7"), never in component names.
3. **Accessible by default.** Keyboard first, visible focus, reduced motion, forced colors, contrast ≥ 4.5:1 for live text.
4. **Portable.** Registry files must work in any React 19 + Tailwind v4 app. No `next/*` imports in registry files.

## Setup

```bash
pnpm install
pnpm dev          # docs + demos on http://localhost:3000
```

## Adding a component

1. Write the component in `components/ui/` (shadcn-compatible primitive) or `components/retro/` (classic-desktop block).
2. Add a demo in `components/demos/<name>.tsx` (default export, English, neutral data).
3. Register it in the matching `registry-items/<group>.json` with `title`, `description`, `categories`, `files`, `dependencies` and `registryDependencies` (`@s7ui/<name>`).
4. Run the checks:

```bash
pnpm registry:build   # regenerates registry.json and public/r
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
```

`registry.json` is generated from `registry-items/`; never edit it by hand. Commit it together with your fragment change.

## Fonts

The bitmap fonts are built from text sources in `fonts/src/`. See [fonts/README.md](fonts/README.md).

## Pull requests

- One component or fix per PR.
- Include a screenshot at device scale 1 and 2 for visual changes.
- Describe keyboard behaviour for interactive components.
