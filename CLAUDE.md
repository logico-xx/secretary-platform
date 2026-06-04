@AGENTS.md

## Code style

Prettier settings differ from defaults: single quotes, no semicolons, trailing commas everywhere (`"trailingComma": "all"`). Match this in all generated code.

There is no `format` script — run `npx prettier --write .` to format manually.

## Key dependencies

- **Tailwind CSS v4**: uses `@tailwindcss/postcss` plugin. Config syntax and class utilities differ from v3.
- **Colors**: CSS variables only. Use `text-foreground`, `bg-surface`, `bg-surface-secondary`, `border-border`, `text-primary`, `text-destructive`, `text-success`, `text-warning`, etc. Never use Tailwind color palette (`gray-*`, `slate-*`, etc.) or raw hex values.
- **ESLint 9.x**: flat config format (`eslint.config.mjs`), not the deprecated `.eslintrc` format.

## TypeScript

Path alias `@/*` resolves to `./src/*`.

## Next.js 16 / React 19

Route segment `params` is `Promise<{ id: string }>`. Unwrap with `use(params)` in `'use client'` components, or `await params` in Server Components. Never access `params.id` directly.

React 19 is in use — `forwardRef` is no longer required.

## Testing

No test framework is configured. Do not suggest or generate test commands.
