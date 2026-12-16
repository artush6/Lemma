# Lemma — Claude Code guide

Lemma is a study workspace (math-aware note editor, Code Lab, Flashcards) built on TanStack Start, deployed through Lovable, with Supabase for auth and storage. The workspace renders client-only at `/`.

**Read [AGENTS.md](AGENTS.md) first.** It holds the binding project rules: Lovable history constraints, the one-section-per-commit `CHANGELOG.md` requirement, data-compatibility contracts and approval boundaries. This file only adds a quick map; if the two disagree, AGENTS.md wins.

## Commands

Typecheck, tests, `check:unused` and build were run and passed on 2026-12-16; dev, lint and format come from `package.json`.

| Task                     | Command                                |
| ------------------------ | -------------------------------------- |
| Dev server               | `npm run dev`                          |
| Type check               | `npm run typecheck`                    |
| Unit tests (Vitest)      | `npm run test`                         |
| Unreachable-module check | `npm run check:unused`                 |
| Production build         | `npm run build`                        |
| Lint / format            | `npm run lint`, `npm run format:check` |

`npm run lint` reports known, pre-existing errors in the legacy Editor/Workspace/CodeLab/Flashcards modules. Don't add new ones.

**Local UI harness.** `.claude/launch.json` → `workspace-check` serves `/workspace-check.html` with a stubbed Supabase, a synthetic user and sample notes. It binds to 127.0.0.1 only. These harness files are gitignored, so never commit them.

## Layout

```
src/
  routes/               TanStack routes (__root, index); routeTree.gen.ts is generated
  components/
    editor/             TipTap note editor, its nodes, menus, export, document model
    workspace/          Workspace shell: nav rail/sidebar bar, tabs, split panes, sidebars
    spaces/             Code Lab, Flashcards, space switcher, space store
    auth/               Sign-in screen
    ui/                 Shared shadcn-style primitives (button, dialog, select…)
  lib/                  UI-free logic: notes, SRS, card import, drafts, preferences
  integrations/         Supabase client/auth middleware, Lovable hooks
  styles.css            All plain CSS; final "Neutral desk" block overrides earlier ones
drizzle/migrations/     Recorded SQL (schema.ts is intentionally blank)
docs/engineering/       Audits, data inventory, UI consistency, verification notes
.agents/                Charter, project profile, skills and workflows
scripts/                Maintenance checks (check-unused)
```

## Where new code goes

- **Feature UI** goes in the owning folder under `src/components/` (editor, workspace or spaces). A new space gets its own folder there.
- **Logic that doesn't need React** (parsing, scheduling, storage formats) goes in `src/lib/`, with a sibling `*.test.ts`.
- **Shared primitives** extend `src/components/ui/`. Reuse them; don't create look-alike widgets.
- **Backend and SDK access** goes through `src/integrations/`. Features never call raw clients directly.
- **Styling** uses the existing tokens (`--paper`, `--desk`, `--ink`, `--line`, `--focus`…). Screen-only redesign CSS goes inside `@media screen` so printable A4 geometry stays unchanged.
- **SQL** goes in a new numbered file under `drizzle/migrations/`.

## File rules

- One main component per file, named after it. Tests sit next to their source as `*.test.ts(x)`.
- Aim for under ~300 lines. `Editor.tsx` (~3.2k lines), `Workspace.tsx` (~1.4k) and `styles.css` (~13k) are known oversized legacy files. Don't grow them further; extract new responsibilities into their own files instead.
- Keep exports minimal and delete dead code; `check:unused` enforces reachability.

## Keeping this file true

Update this file in the same change whenever folders, commands or ownership boundaries move.
