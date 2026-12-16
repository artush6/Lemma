# Lemma changelog

One dated section per commit, newest first. Changes belonging to the same commit share a section, including their implementation, usage, compatibility, verification and rollback details. Update the section before committing; add an existing commit link when available. Do not create separate changelog files or fold later commits into an earlier section. Never invent tests, deployments, commit hashes or operational facts.

The older per-file entries below were consolidated by their actual commits. Their detailed evidence and historical limitations are retained. Git history remains the source of the exact diff.

<a id="single-navigation-column-full-height-panes"></a>

## 2026-12-16 — One navigation column and full-height panes

### Navigation

**Before:** the 56px rail (L mark, Library, sidebar toggle, Notes / Code Lab / Flashcards) sat beside the open sidebar. That made two navigation columns on the same background, with two logos (the L mark and "λ lemma"), and Library duplicated close to All notes.

**After:** only one column is on screen at a time.

- **Sidebar open:** the rail isn't rendered. A top bar in the sidebar holds the space icons on the left and Library plus the sidebar toggle on the right. The sidebar's own "λ lemma" brand row is hidden, because the bar's Library button does the same job.
- **Sidebar collapsed:** the slim rail returns with the same controls.
- **Phones (≤680px):** unchanged. The bottom bar stays, and the sidebar opens as an overlay without the top bar.

The controls live in a new shared `WorkspaceNav` component, used by both the rail and the bar. They keep their accessible names ("Library", "Sidebar" with `aria-pressed`, the "Spaces" tablist), so keyboard and screen-reader behaviour is unchanged.

### Full-height panes

**Before:** a 48px global header spanned the window. For Library, Code Lab and Flashcards it held only a Focus button; for notes it held the breadcrumb and the note actions.

**After:** the global header is gone, so the sidebar and pane cards start at the top of the window.

- The active pane's tab bar now carries the note actions next to the split button: Edit mode, focus, the save dot, Share and ⋯.
- For other resources the tab bar shows an icon-only Focus button (⌘/Ctrl Shift F still works).
- The breadcrumb is hidden there because the tab already shows the title; Rename stays in the ⋯ menu.
- In a split, the tools follow the active pane.

### Compatibility, verification and rollback

No routes, persisted note/layout/preferences formats, storage keys, dependencies or SQL changed. All new CSS is screen-only, so printable geometry is untouched.

Verification:

- `npm run typecheck` passed.
- `npm run test -- --reporter=dot` passed **107 tests / 27 files**.
- `npm run check:unused` passed (123 modules / 34 entrypoints).
- `npm run build` passed.
- ESLint on `Workspace.tsx` and `WorkspaceNav.tsx` reported no problems.

Browser checks used the local workspace harness with stubbed Supabase and synthetic notes:

- **Desktop (800×600):** a note, Library, Code Lab and Flashcards with the sidebar open and collapsed; dark mode on Flashcards; a right split, where the tools followed the active pane.
- **Phone (375×812):** the bottom bar, note actions in the tab bar, and no horizontal overflow.

Not verified: wide-screen layouts, vertical and four-pane splits, live auth/cloud save, screen readers, physical touch devices, print and deployment.

Roll back with a normal revert commit; no data migration is needed.

<a id="editor-focus-ring-and-claude-guide"></a>

## 2026-12-16 — Remove the blue editor focus box and add a Claude Code guide

### Editor focus ring

**Before:** the Neutral desk palette's keyboard-focus rule matched every `[tabindex]` element. The note editor is a tabindexed `contenteditable`, and editable text always matches `:focus-visible`, so a 2px blue box framed the whole document while typing.

**After:** the rule now has `:not([contenteditable="true"])`, so editable text surfaces never get the blue ring. The caret already shows where typing goes. Buttons, links, tabs, other focusable elements and the pane divider still show the blue ring on keyboard focus.

### Claude Code guide

Adds a root `CLAUDE.md` with:

- the verified commands;
- a folder map;
- where new feature UI, UI-free logic, shared primitives, integrations, styling and SQL belong;
- file-size notes on the known oversized legacy files (`Editor.tsx`, `Workspace.tsx`, `styles.css`);
- a pointer to `AGENTS.md`, which stays the binding rule set.

### Compatibility, verification and rollback

This is one CSS selector change plus documentation. It changes no routes, persisted formats, preferences, dependencies, SQL or printable geometry (the rule is inside `@media screen`).

Verification:

- `npm run typecheck` passed.
- `npm run test -- --reporter=dot` passed **107 tests / 27 files**.
- `npm run check:unused` passed (122 modules / 34 entrypoints).
- `npm run build` passed.
- Browser check in the local workspace harness, with stubbed Supabase and synthetic notes, at 800×600 in light mode:
  - With the caret in the note editor, the editor still matches `:focus-visible` but its computed outline is `none`.
  - Workspace buttons still match the blue focus rule.

Not verified: dark mode, mobile widths, live auth/cloud save, and deployment.

Roll back with a normal revert commit; no data migration is needed.

<a id="neutral-desk-and-workspace-rail"></a>

## 2026-11-28 — Neutral desk palette and workspace rail

First implementation slice of the Lemma redesign (design canvas “Lemma Redesign”, handoff phases 1–2): tokens and shell. The goal is calmer, more neutral surfaces, and a header that no longer carries global navigation.

### Palette and states

**Before:** warm greys (#f0f0ee desk, #37352f ink, #6f6e6a muted) and a #242424 dark theme. Focus rings used the monochrome accent (near-black, or near-white in dark mode), so they were hard to tell apart from selected states.

**After:** a final screen-only “Neutral desk” block in `src/styles.css` overrides the Unified-surfaces palette.

- **Light:** white paper on a #f5f5f7 desk, #1d1d1f ink, #6e6e73 secondary text, #e5e5ea / #d2d2d7 lines.
- **Dark:** #1c1c1e paper on a black desk, #f5f5f7 ink, #98989d secondary text.
- **Primary actions** stay ink (`--accent` is still monochrome).
- **Focus:** a new `--focus` token (#0071e3 light, #2997ff dark) is the only blue. It drives keyboard focus rings and the shadcn `--ring`.
- **Radii** are now 6 / 8 / 12px, plus a 12px `--r-pane`.

### Shell

**Before:** a 48px header held Library, the sidebar toggle, the Notes / Code Lab / Flashcards switcher, the note breadcrumb and note actions. Panes were edge-to-edge regions separated by 1px lines, and the active pane had no visible marker.

**After:**

- **Rail:** a 56px left rail (`.workspace-rail`) holds Library, the sidebar toggle and the space switcher, now icon-only with vertical keyboard navigation. On phones (≤680px) it becomes a bottom bar with 44px targets.
- **Header:** it now carries only the open resource's breadcrumb and actions.
- **Panes:** white cards with 12px corners on the desk, separated by an 8px gutter. The divider is invisible until hovered or focused.
- **Active pane:** in a split, it shows a 2px blue top edge.
- **Tabs:** selected tabs are soft chips instead of underlines.
- **Sidebars:** the Notes, Code Lab and Flashcards sidebars sit on the desk, and their selected rows are white chips.

The Library and Sidebar buttons and the “Spaces” tablist keep their accessible names and keyboard behaviour. `SpaceSwitcher` gains an optional `orientation` prop, and the standalone editor keeps the horizontal switcher.

### Compatibility, verification and rollback

No routes, persisted note/page/history/share/recovery formats, preferences shape, storage keys, dependencies, SQL or authorization changed. All new CSS is inside `@media screen`, and print hides the rail. Measured A4 document width is unchanged at 793.69px.

Verification:

- `npm run typecheck` passed.
- `npm run test` passed **107 tests / 27 files**.
- `npm run check:unused` passed (122 modules / 34 entrypoints).
- Prettier check on the changed files passed.
- ESLint on `Workspace.tsx` and `SpaceSwitcher.tsx` reported no problems.
- `npm run build` passed.

Browser checks used the local workspace harness with stubbed Supabase and synthetic notes. They covered:

- light and dark mode at 1440×900, and 375×812;
- Home/library, the note editor, a horizontal split, Code Lab with Monaco, and Flashcards;
- keyboard focus ring colour and the sidebar selected rows;
- no horizontal overflow at 375px, and no console errors.

Not verified: live auth/cloud save/share/history, physical touch devices, screen readers, reduced-motion emulation, vertical and four-pane splits, print/PDF output and deployment.

Not in this slice (later redesign phases): desk presets (Focus/Pair/Study), in-page floating windows, links between cards or experiments and their sources, Make card from selection, and the simplified Home and import flows.

Roll back with a normal revert commit; no data migration is needed.

<a id="unified-surfaces-and-navigation"></a>

## 2026-11-22 — Unify surfaces, navigation rails and workspace states

The workspace now uses one visual language across Notes, Home/library, Code Lab, Flashcards, Settings and portalled menus. The Notes sidebar, Home and note header were already the most polished screens and serve as the baseline. Full discrepancy matrix: [UI_CONSISTENCY.md](docs/engineering/UI_CONSISTENCY.md#unified-surfaces-and-navigation--2026-11-22).

### Surfaces and theme

**Before:** Lemma colour tokens lived on `.lemma-app` while shadcn tokens lived on `html`. Portalled dialogs, dropdowns and selects are rendered outside `.lemma-app`, so in dark mode Settings and every menu were pure black over the #242424 app. Hover fills were darker than the surface beneath them, and portals inherited a legacy blue accent and 10px radius. Settings dimmed the page with a 35% scrim and other dialogs with 80% black. The Appearance theme previews used live tokens, so in dark mode “Light” looked dark and “Dark” looked light.

**After:** a final, screen-only “Unified surfaces” block defines one palette on `:root`, `.lemma-app`, Settings, organizer menus and auth, and aliases the shadcn tokens to it. Menus and popovers sit on the soft surface (#2b2b2b in dark mode) with a line border, and every modal uses `--overlay`. Theme previews show the theme they select (System shows a split). Monaco's surfaces now follow paper/soft/line instead of navy, with syntax colours unchanged. A tiny inline script in the root document applies the stored theme before first paint, so dark-mode users no longer see light chrome flash while the client-only workspace mounts. It reads the same `lemma:theme`/`lemma:dark` keys and writes nothing.

### Navigation and actions

- Code Lab, Flashcards and file-view sidebars now match Notes: 12px sentence-case section headers (“Files”, “Datasets”, “Decks”) with 24px actions, 32px/13px rows (compact density keeps 28px), 10px gutters and the same footer. Notes folder rows also match note rows. Every sidebar honours **Settings → General → Sidebar width**. File views gain the Settings/theme footer.
- The workspace header's sidebar button is now the single toggle. Duplicate in-sidebar collapse buttons and the floating “open sidebar” button are hidden in the workspace; that floating button overlapped the Home greeting on mobile. The standalone/shared editor keeps its own toggles.
- Theme toggles use action wording everywhere (“Dark theme” / “Light theme”, with Sun/Moon icons and “Switch to … theme” labels) instead of “Dark appearance” in Notes.
- The note **⋯** menu is grouped and has icons: Rename and **Add to / Remove from favorites**; Export, Version history, Share and Stop sharing; Writing settings. “Toggle note sidebar” was removed because it duplicated the header toggle. Focus mode and Share appear in the menu only at the widths where their header buttons are hidden (≤680px and ≤360px).
- The save indicator stays visible as a status dot when its label hides (≤1100px), with a tooltip. Previously, save feedback disappeared at medium widths.
- Code Lab/Flashcards headers read eyebrow → editable title → storage note; the note previously sat above the title. The Code Lab title is labelled “File name” or “Dataset name”. On mobile, Run/Study becomes a full-width row instead of wrapping alone. The Run shortcut chip inherits the button colour; it was muted text on the inverted button, at roughly 2:1 contrast.
- Home quick actions are a compact outline row rather than four stretched cells in a panel. Home cards use the shared soft token, and “Spaces” is renamed “Folders” to match the sidebar.
- All notes, folder, favorites and search views use Home's centred 1120px width and gutters instead of a left-aligned 960px column. Library rows show the same compact edit times as Home (“Edited 3 h ago”, “Edited 19 Nov”; the year only when it differs) via the shared `src/lib/relativeTime.ts`.
- Loading, unavailable and connection states use a shared centred `.app-status` treatment, with a spinner that is disabled under reduced motion, instead of unstyled text in the top-left corner. The connection error is a floating banner above the sign-in screen.

### Compatibility, verification and rollback

No routes, persisted note/page/history/share formats, preferences shape, storage keys, database/auth policies or dependencies changed. Printable geometry is untouched: all new CSS is inside `@media screen`. At the same viewport the measured document sheet and text widths matched `master` exactly (732px / 580.8px). The device `workspace:v1` layout and `lemma:preferences` are only read. The `NoteHeader` `onSidebar` prop was removed (its only caller was Editor), and `favorite` was added.

Verification: `npm run typecheck` passed. `npm run test -- --reporter=dot` passed **107 tests / 27 files**, including new `relativeTime` tests. `npm run check:unused` passed (122 modules / 34 entrypoints). `npm run format:check` passed, as did a production build with placeholder public Supabase values. ESLint for the touched legacy modules (Editor, Workspace, CodeLab, Flashcards) is unchanged from `master` at 15 errors / 1 warning; the other touched files lint clean. Browser checks used the local workspace harness, with an in-memory Supabase stub, a signed-in synthetic user and synthetic notes, in light and dark at 1440×900, 375×812 and 320×700. They covered Home, All notes, search results, the note editor, the mode and overflow menus, Settings General/Appearance, Code Lab (including a rendered Monaco editor) and Flashcards. At 320px there was no horizontal overflow and header controls did not overlap the space switcher. Not verified: live auth/cloud save/share/history, physical touch devices, screen readers, OS-level reduced-motion emulation, print/PDF output and deployment.

Roll back with a normal revert commit; no data migration is needed.

<a id="equation-focus-and-study-responses"></a>

## 2026-10-30 — Focus new equations and write flashcard responses

New equations open their LaTeX source with the caret ready for typing. Previously Cmd/Ctrl+Shift+M inserted an empty placeholder requiring another click. Cmd/Ctrl+M (inline), Cmd/Ctrl+Shift+M or Shift+E (block), equation insertion menus and `$$` on an empty line now select the new equation and open its existing themed popover. For example, press Cmd+Shift+M, type `x^2`, then Cmd+Enter to apply. A shared insertion command preserves surrounding text and undo while using selection to trigger editing; no UI flags are stored in note JSON. Existing equations retain click-to-edit and expanded source editing.

Removed the hidden `$` followed by `\` demonstration-typography shortcut, which consumed the dollar/backslash while typing mathematics. Typing `$\alpha` now retains that text and surrounding content. Demonstration typography remains available from its toolbar button; the obsolete shortcut tooltip is removed.

Flashcard study now has an optional labeled **Your answer** multiline field below the existing question/expected-answer card. Write a response, reveal the expected answer in its original location, and compare manually with your response below. Reveal preserves the response; grading/advancing, changing card/account/deck or leaving study clears it. The field uses the shared Textarea and existing theme tokens/focus styling. Review shortcuts already ignore textarea input, so spaces, newlines and numbers remain typing. Responses stay in the mounted field only: no automatic comparison, scoring, export, storage or network transmission is added. Manual grading and existing schedules remain unchanged.

Verification: `npm run test -- --reporter=dot` passed **105 tests / 26 files**, including insertion/undo/surrounding-text preservation and flashcard response reveal/reset/shortcut/storage regressions. `npm run typecheck`, `npm run check:unused` (120 modules / 33 roots), production build and changed-file formatting/diff checks passed. Focused ESLint passes for the new command/tests and Flashcards. The touched legacy Editor/nodes modules retain 19 existing lint errors and one existing hook warning; no rules were weakened. The test suite emits existing Workspace act warnings. Browser checks used the local production-component fixture with synthetic notes/cards and stubbed auth/repository: Cmd+Shift+M, Cmd+M and typed `$$` focused LaTeX immediately; typing without another click and applying worked; `$\alpha` preserved surrounding text; a multiline study response remained below the revealed expected answer in a narrow split pane. Live auth/cloud/history/sharing, full mobile/dark-mode/screen-reader coverage, print and deployment were not verified. The Playwright CLI registry lookup was unavailable; browser verification used the available in-app browser instead.

No dependencies, routes, database/auth policies, persisted note/card formats or printable geometry changed. Roll back with a normal revert commit; no migration is required. Existing notes/cards remain compatible. The ephemeral written response is intentionally discarded when its review field unmounts.

<a id="workspace-controls-and-card-imports"></a>

## 2026-10-28 — Scroll flashcard decks, import documents and unify workspace controls

### Flashcard scrolling and document imports

The card list now scrolls with the pointer directly over questions/answers, with keyboard access on the list itself. A legacy responsive `flex: none` rule previously expanded the whole tool pane to fit every card; its nested list had no scroll range and scroll containment blocked the wheel. Flashcards now constrains its main pane, keeps normal-sized header/stats/composer controls above a flexible list, and allows outer scrolling when a very short screen needs it. Mobile rows keep question/answer text together with Edit/Delete actions.

Import opens a shared dialog asking whether to **Open a file** or **Paste text**, which deck to add to, and which card format to read. It supports text-based PDF, Word `.docx`, HTML, CSV/TSV, JSON, text and Markdown. Review/edit extracted text and inspect the question/answer preview before confirming. For example, a Word document with `Q: What is 2 + 2?` / `A: Four` previews one card; a two-column CSV can include a Question/Answer header, quoted commas and multiline fields. Word/HTML two-column tables become Q/A blocks. PDF/Word extract existing pairs, with no AI generation; scanned PDFs require OCR first. Formatting, pictures and equation images are not converted into editable math. Destination selection only adds there; it preserves the currently edited card/form and reports the destination in feedback.

All extraction runs in the browser. PDF.js **6.4.299** and its worker load lazily from the app bundle; `fflate` **0.8.3** is now a direct dependency for Word ZIP extraction (previously transitive). Source files are not uploaded or stored; only confirmed cards enter the existing owner-scoped localStorage. Imported cards get new IDs and fresh schedules, leaving existing cards/review progress intact. Malformed input blocks confirmation instead of partially importing; batches are limited to 2,000 cards, files to 10 MiB, extracted text to one million characters, PDFs to 100 pages and Word XML to 8 MiB. Late file-read results are ignored after cancellation/source changes, and PDF workers are destroyed on success/failure. Preview renders at most 20 pairs while confirming the full displayed count.

### Settings and themes in Code Lab and Flashcards

Their shared far-left sidebar now has persistent **Settings** and **Light/Dark theme** controls below the native files/decks navigation. Device settings work even with no note open. The same version-1 preferences and existing theme/font/size keys are reused; an in-window notification and the storage event synchronize cached note editors with changes from another space/tab. System theme follows the OS. The tool dialog shows device/writing preferences; note-specific Sync and Account information remains in note settings. This avoids inventing a cloud-save status for locally stored tools. No auth or SQL changes were made.

<a id="compact-shadcn-controls"></a>

### Compact shared controls and slash command selection

The slash now stays visible while choosing a block and disappears when that command is applied. Escape or clicking elsewhere keeps the literal slash. This refines the selection behavior introduced in [e990b01](https://github.com/artush6/Lemma/commit/e990b01). A transaction-mapped trigger bookmark removes only the slash that opened that menu, protecting neighbouring literal slashes and replaced/deleted text. For example, `/` → search “heading” → Enter creates an empty heading ready for typing; `/` → Escape leaves `/` in the note. Block + insertion and keyboard shortcuts preserve unrelated slashes.

Shared controls now use compact shadcn/Radix patterns and the existing 4/8/12/16/24/32px spacing scale. Native Button/Slot replaces moving Framer Motion buttons, retaining focus, disabled and drag behavior. Default controls are 32px; small header actions are 28px with consistent 16px icons. Header buttons and breadcrumbs reuse Button, Settings uses shared Input/WorkspaceSelect/Switch, and the remaining custom editor folder dropdown is replaced by WorkspaceSelect. Dropdown/context/select menus share row spacing, padding, radii and theme surfaces. Notes navigation uses 32px rows or the retained 28px compact preference; Home and study-tool actions use the same control rhythm.

The 48px workspace header uses a grid to center the space switcher while containing breadcrumb and actions without hard-coded absolute positions. At narrow widths, hidden Focus/Share controls remain available in the overflow menu. Mobile Settings categories scroll horizontally above full-width content rather than reserving a cramped side column. Embedded sidebars retain their density class after portaling. Library initializes directly in library mode and only matching notes portal document controls, avoiding the brief empty-note header. Screen-only chrome rules preserve printable geometry. See [UI_CONSISTENCY.md](docs/engineering/UI_CONSISTENCY.md) for the discrepancy audit and shared sources.

<a id="remembered-note-splits"></a>

### Remembered note splits and four-pane layouts

The split icon previously merged panes immediately and the workspace could show only two resources. It now opens a keyboard-accessible layout menu in every tab row, including the single-pane view. Move a document left/right/top/bottom, split in those directions, open an existing note or device file, close a document or pane, or merge all panes back into tabs. Tab context menus expose the same directional moves. Occupied neighbours and the four-pane limit constrain further splits; three/four panes use a fixed two-by-two grid, while two-pane layouts retain their divider and horizontal/vertical orientation. On narrow screens Switch pane cycles through all saved slots.

Each primary note remembers its own companion documents on this device. For example, open Algebra beside Algebra.pdf, select Geometry in the primary slot and open Geometry.pdf beside it; switching back restores Algebra.pdf and replaces Geometry's companion slots. A note with no arrangement starts alone when replacing another primary note. Opening a note from a companion slot changes that slot within the current arrangement. The primary slot follows a moved active note. Saved arrangements survive refresh, and focusing a companion note's URL restores that existing view without overwriting the primary. Closed/hidden editors remain mounted for the session, preserving pending edits and undo identity. Repeated views of the same note retain one writable editor and read-only mirrors.

Native tab dragging now avoids Radix's pointer-down suppression; drop targets remain mounted while their visibility changes. Drag tabs between tab rows to move/reorder, or onto a document's edge to split. Notes from navigation and files from the file manager can also target panes; file drops reuse existing attachment validation, reading and owner-scoped storage. Closing a pane closes its tabs without deleting notes/files. Merge preserves open tabs.

### Compatibility, verification and rollback

The split implementation extends the existing device `workspace:v1` descriptor with additive pane/cell/primary-slot fields and per-note arrangements. Old two-pane layouts remain readable. Pairings remain device-local and attachment bytes stay in their existing IndexedDB store. No note/page/history/share format, route, authorization policy, database schema or printable A4 geometry changes. Existing working-tree split and shared-control work is included in this commit as requested.

Verification: **102 tests across 24 files**, TypeScript, reachability (117 modules / 31 roots), focused new/changed-module ESLint, formatting/diff checks and production build passed. Shared legacy Editor lint remains at 15 errors / 1 warning, with the existing Fast Refresh warnings in shared UI modules; no rules were weakened. Tests cover import parsing/validation, quoted/multiline CSV, Q/A Markdown, Word/HTML extraction, cancellation/confirmation, PDF worker cleanup, sidebar preferences, slash-trigger mapping, retained editor identity and remembered splits. Browser checks used production React/Tailwind components with synthetic local data and stubbed auth/repository methods: real PDF (two pairs) and DOCX (one pair) file imports, explicit confirmation, an 80-pair TSV paste, quoted CSV preview, mobile import/settings views, Code Lab and Flashcards sidebar settings/theme controls, and propagation of text size to a cached note. With 83 cards at 1280×900, the list scrolled to 4303px while main scroll stayed 0 and header top stayed 149.1875px. At 390px the import dialog settled inside the viewport (x=12px, width=366px) with its own scrolling body. Earlier control checks also covered 320px layouts, local JavaScript Run and A4 width 793.6875px. The development fixture emitted React flushSync lifecycle warnings during note-node initialization. Live auth/cloud/share/history, screen readers, physical touch, native PDF previews, print output, explicit reduced-motion emulation and deployment remain unverified.

Rollback with a normal revert commit; never rewrite published master history. No data migration is needed. Earlier workspace code ignores additive layout fields and may discard those extended arrangements if it subsequently saves the layout; note data/file bytes remain independent. Imported cards remain compatible with the existing flashcard export and schedule shape.

<a id="editor-caret-and-overlay-fixes"></a>

## 2026-10-28 — Stabilize typing, slash insertion and editor overlays

Document synchronization now runs before paint through `useDocumentSync`. Previously a queued animation frame could retain an older document snapshot and replace newer input, resetting the caret and undo history. Local content echoes skip replacement; changing note identity still starts an isolated undo history. Legacy pages remain continuous and normalize only on edits.

Typing `/` on an empty line now inserts a literal slash and opens the block menu. Escape, clicking elsewhere and choosing a command leave that character in the note. The menu keeps its separate search field; modified shortcuts and composing input do not trigger slash interception. Empty search results can no longer produce a negative keyboard index. Nineteen matching Lucide icons replace font-dependent text glyphs in the insertion menu. For example, type `/`, search “heading”, then Enter to turn that line into a heading while retaining `/`.

Inactive notes close their insertion/search/history/export/settings/attachment controls and equation/graph panels. Equation source is applied before its panel closes on a workspace switch. Equation portals now belong to their own editor's theme container instead of the first `.lemma-app` on the page. Selection controls mount only for the active note, hide while the insertion menu is open, respond to resizing and cancel deferred mouse-up work on unmount. Block grips hide when their target is outside the scroll viewport and refresh after pagination transactions. Hidden editors retain pagination spacers; destroyed editors cannot schedule delayed font-ready measurements. These fixes preserve cached editor identity and printable A4 dimensions.

Verification: 86 tests across 19 files passed in the complete working tree, including document load/selection/undo isolation and outside-menu dismissal regressions. Before publication, an isolated snapshot containing only this editor commit passed 77 tests across 19 files, type checking and production build, independently of the uncommitted workspace split changes. Type checking, reachability (106 modules / 26 roots), focused typed-module lint and production build passed. The touched legacy Editor/nodes/graph modules retain their existing lint errors; no lint rules were weakened. Browser checks used production components with synthetic local notes and stubbed auth/repository methods: literal slash insertion, Escape and outside dismissal, 19 SVG command icons, zero-results keyboard recovery, continuous typing, a five-page note retaining its end caret, and equation editing → Flashcards → Notes with source retained and no stale popup. The 390px view had document scrollWidth 390px. Live auth/cloud/history/shares, screen readers, physical touch, native PDF rendering, print output and deployment remain unverified.

No dependency, SQL, authorization, route or persisted note/layout format changes. Existing workspace split work in the checkout was preserved. Roll back these editor changes with a normal revert; no data migration or published-history rewrite is required.

<a id="shared-left-sidebar"></a>

## 2026-10-26 — Use one sidebar at the far left of the workspace

The navigation sidebar now sits before the entire split grid, so opening it displays one sidebar at the workspace's far-left edge. The per-side sidebar buttons and visibility state from [743fb2e](https://github.com/artush6/Lemma/commit/743fb2e) are removed. The single Sidebar button next to Library controls it in every space; both split views keep their content and tab state.

`SidebarPortal.tsx` mounts the active note/library navigation, Code Lab file/dataset rail or Flashcards deck rail into one workspace-owned host. Existing controls and their callbacks are reused instead of duplicating navigation. Inactive views do not mount additional sidebars. PDF/empty views use FileSidebar in that same host, targeting the active side when opening a note. Note sidebar-width preferences still size the native sidebar. Standalone study-tool/editor usage retains its inline navigation. At mobile widths the one sidebar is a dismissible overlay; print hides the host outside document geometry.

Verification: 75 tests across 17 files passed, including a split regression asserting one sidebar outside both resources, removal of per-side controls, retained editor/draft identity, space switching and PDF navigation targeting. Type checking, focused lint on Workspace/SidebarPortal/FileSidebar/workspace tests/Code Lab/Flashcards, reachability (103 modules / 24 roots) and production build passed. Editor's known lint debt remains outside this formatting/portal change. Prettier and `git diff --check` passed. Existing build warnings remain.

Local production-component browser fixtures at 1280px confirmed one sidebar at x=0, zero navigation sidebars inside resource views, Code Lab navigation in the shared host, and note selection on the active side. At an embedded 390px viewport, the shared note sidebar opened at the left edge and dismissed successfully. Local screenshot: `output/playwright/shared-left-sidebar.png`. Fixtures use synthetic notes and stubbed auth/repository methods. Live cloud/auth, native PDF rendering, screen readers, printed output and deployment remain unverified. No dependencies, SQL, note/layout storage shapes, attachment bytes or share/history contracts change. Roll back with a normal revert commit; no data rollback is needed.

<a id="split-sidebars"></a>

## 2026-10-26 — Keep navigation sidebars available on both sides of a split

Note views previously initialized their sidebar closed, and responsive workspace CSS prevented reopening it. Sidebar visibility now belongs to each side of the workspace, rather than to each mounted editor. Desktop views start with navigation visible; opening or switching notes preserves the side's current choice. At narrow widths navigation starts closed and can be opened as a side overlay with a dismiss backdrop. Read mode also retains workspace navigation.

- The sidebar button next to Library controls the active side, and each tab row has its own labeled sidebar button. Both sidebars can remain open together; changing one does not affect the other, resize the split, close tabs or discard the mounted editor. Code Lab files and Flashcards decks use the same side-specific visibility and remain side rails in split views wider than 480px.
- PDF/file views, empty split sides and mirrored views now have library navigation using the shared NoteIcon and Button primitives. Search and folder grouping expose existing notes; New note, All notes and note selection target that same side. Opening a note beside a PDF leaves the PDF tab available and the other side unchanged. File navigation reads the existing owner-scoped notes/folders repository; no schema, stored note/layout format, dependency or authorization change is introduced.
- Removes the tab-bar visibility toggle and automatic tab/focus restoration introduced in [7b5087f](https://github.com/artush6/Lemma/commit/7b5087f). The PDF download-footer removal from that commit remains. Existing split, focus, tab and attachment-storage behavior otherwise continues, with no pane-hiding feature added.

Verification: `npm test` passed 75 tests in 17 files. Regressions cover desktop/narrow sidebar access, controls across study spaces, independent split visibility, retained draft/editor identity and note navigation from the PDF side. `npm run typecheck`, focused ESLint for Workspace/FileSidebar/the workspace test, and the production build passed. Editor lint retains its existing 15 errors / 2 warnings; no rules were weakened. Reachability found all 102 source modules reachable from 24 roots. Changed-file Prettier and `git diff --check` passed. Build retains existing chunk-size/framework warnings.

Browser verification used production components with local synthetic notes, a PDF attachment fixture and stubbed auth/repository methods. At 1280px both sidebars remained alongside their content; changing the left sidebar preserved the right, and choosing a note beside the PDF opened it on the left while keeping the PDF tab. At an embedded 390px viewport, note and Flashcards sidebars opened as side overlays, and dismissing the study sidebar preserved its content. Screenshot: local `output/playwright/independent-sidebars.png`. Native PDF page rendering, live auth/cloud/history/shares, physical touch, screen readers, print output and deployment remain unverified. Vertical splits are covered by the unchanged grid model, not a new browser claim.

Rollback: make a normal revert commit; this change needs no data rollback. Published master history must not be rewritten.

<a id="tab-bar-access"></a>

## 2026-10-25 — Keep workspace tabs accessible and simplify PDF previews

Opening a note should leave workspace navigation accessible. The shell now clips outer overflow so browser focus scrolling cannot scroll the entire workspace away from its navigation; scrolling stays in the existing content panes. Opening a resource exits workspace focus and restores the tab rows. The header retains its height instead of shrinking.

A **Tab bar** button next to Library shows/hides the tab rows in every space: Notes, Code Lab, Flashcards and documents. Its pressed state and tooltip indicate visibility. Visibility starts enabled and is session-only; no preference or stored-layout migration is needed. Focus mode offers **Show tab bar**, and Escape restores tabs too. Both split orientations collapse hidden tab rows while retaining mounted editors, selection and unsaved view state. The note breadcrumb shifts to make room for the button; controls remain outside the printable canvas and reuse existing tokens/icons.

PDF previews no longer add the redundant **Download filename.pdf** footer shown beneath the viewer. This applies to inline note attachments and full workspace PDF tabs. Office/text attachments keep their download links, and the reference pane's existing header download remains available. No note bytes, attachment storage, history/share links, dependencies, auth or database rules change.

Verification: `npm test` passed all 73 tests in 17 files, including regressions for direct note links, the shared toggle across spaces, focus recovery and retaining the mounted note. `npm run typecheck`, `npm run check:unused` (101 modules / 24 roots) and `npm run build` passed. Focused ESLint on Workspace, its test and attachments has zero errors and two existing Fast Refresh export warnings in attachments. Build retains existing chunk-size and framework deprecation warnings. Changed-file Prettier and `git diff --check` pass.

Browser checks used the production workspace/components with synthetic notes and a local auth/repository stub, at a narrow desktop-panel width and an embedded 390px viewport. Opening from Library, tab hide/show, focus recovery, and shared controls in Flashcards/Code Lab were exercised. A separate attachment fixture confirmed the PDF iframe has no download footer while an Office file retains its download link. The original live-account disappearance was not reproduced; the shell scroll boundary and explicit recovery paths address the observed code risks. Live cloud/auth/share/history, full desktop/vertical-split visual checks, native PDF page rendering, screen readers, print output and hosted deployment remain unverified.

Rollback: revert this commit normally to restore the previous UI; no data rollback is required. Do not reset or force-push published master history.

<a id="branch-consolidation"></a>

## 2026-10-25 — Consolidate branches and preserve legacy fixes

All feature tips except the old Next.js redesign were already ancestors of master, so merging them again would add no code. Reviewed the unique `0009b32` redesign commit and selectively adapted useful behavior to the current TanStack editor. The original snapshot, docs and legacy browser harnesses are preserved by annotated tag `archive/editor-redesign-wip-2026-10-25`; its old framework, CSS and page-navigation implementation do not replace newer workspace behavior.

### Behavior and implementation

- Editor startup now uses Supabase INITIAL_SESSION once. Previously both getSession and the auth subscription loaded notes, and token renewals/repeated sign-ins could refresh the open document. `editorSession.ts` updates the owner ref synchronously, defers loading outside Supabase's callback/session lock, skips same-owner reloads and cancels scheduled work on sign-out/disposal. The stable refresh callback captures an owner ID and discards stale results at async boundaries. Workspace's separate session gate remains unchanged.
- Offline recovery now honors the existing note/page/read query parameters, rather than falling back to the first cached note/page in the standalone editor. Existing workspace-selected note identity still takes priority. No note JSON, draft keys, database policy or schema changes were introduced.
- `plotLifecycle.ts` owns the real function-plot Chart before build, removes chart listeners and its matching global cache entry on redraw/unmount, and cleans up after a failed build. The current renderer and plot options remain; the old branch's alternative SVG renderer is not substituted. Clearing SVG elements alone previously left chart objects reachable in the library cache. This fixes that specific retention path, without claiming a total browser/process-memory result.
- Retired the redundant local feature branches and four origin feature branches, retaining master for active integration. Publication uses one atomic push for master, the archive tag and remote branch deletions, without force pushing. The [branch record](docs/engineering/BRANCHES.md) lists original tips, resolution and recovery commands. GitHub reported no open PRs, master as default, and no protection on retired branches; external deployment dashboard settings remain unverified.

### Verification

- `npm test`: 71 tests passed across 17 files, including five auth-event regressions and two real-library graph lifecycle regressions. These cover repeated same-account events, rapid account changes, pending-load cancellation, anonymous shared-link startup, 20 graph render/dispose cycles and failed-build isolation.
- `npm run typecheck` and `npm run check:unused` passed (101 source modules / 24 entrypoints and tests). Focused lint for all four new helper/test modules passed. Production build with dummy public Supabase values passed; existing bundle-size warning remains.
- Local Playwright browser fixture: twenty redraws left one cached chart and one SVG; clearing left zero of each. The fixture loads the production plot helper and real function-plot library, not a live account or full workspace. Screenshot remains local at output/playwright/branch-consolidation-graph.png. The first generic fixture config scanned unrelated TanStack server modules and failed; restricting dependency scanning to the graph fixture resolved that harness issue.
- Full lint reports 31 existing errors / 18 warnings, down from 33 errors before the port (obsolete any casts were removed with the plot wrapper). No lint rule was weakened. Live auth, cloud persistence/share/history, deployed RLS and deployment success were not tested. Hosted CI may run on publication and is separate from these local results.
- `npm run format:check` and `git diff --check` passed after updating the consolidation record and project profile.

### Compatibility and rollback

No dependencies, route formats, document geometry or stored-data formats changed. No database/account operation or history rewrite was performed. To undo behavior changes, make a new revert commit; do not reset/force-push master. Recreate a retired branch from its recorded tip or the redesign archive tag when needed. Repository cleanup was committed separately as [6f1519f](https://github.com/artush6/Lemma/commit/6f1519f), with its own section below.

<a id="repository-cleanup"></a>

## 2026-10-25 — Repository cleanup, branch inventory and maintenance checks

Removed 38 unreachable source modules after tracing routes, server entrypoints, tests, static/type imports and literal dynamic imports. This includes the unused NoteList, 34 unused UI wrappers, the orphaned mobile hook, and unused service-role/cron scaffolding. Active Supabase authentication, CSRF, recovery drafts, note/page/history/share formats, migrations, preview auth and server-function authorization stay intact. No SQL or live account action was performed.

Removed 27 unused direct dependencies and regenerated `bun.lock` with Bun 1.3.14. The lock graph drops from 809 to 753 records; no new package/version resolutions were introduced. The existing TipTap extension package is now declared directly at 3.31.4, matching the rest of TipTap. Build peer dependencies, Tailwind's CSS import, Drizzle tooling and the active Lovable build/auth integrations remain.

The README now describes Lemma's actual development, storage, checks, structure and Lovable integration. Removed the generic Lovable social attribution. Two generated screenshots are removed from Git tracking while their local files remain. The completed, unreferenced roadmap with an obsolete publishing task is retired; commit history and this changelog retain its feature record. Generated/legacy build output and local browser fixtures are excluded from lint/format checks, without disabling source rules. `.agents/` is retained because AGENTS and the capability map actively reference its engineering skills/workflows; migrations, public favicon/robots and generated route configuration are also retained. Historical CSS is not deleted based on a reference count because cascades and dynamic selectors need separate visual verification.

`npm run check:unused` checks that application source remains reachable from explicit framework/test roots and honors Git ignore rules. It reports candidates for review, not an automatic deletion list. A clean frozen dependency installation in a temporary directory prevents the old working node_modules from hiding missing dependencies.

Consolidated the eight dated changelog entries into this file under five actual commits, and changed repository instructions to require one section per commit. Existing details, checks and rollback guidance are preserved; links now target this file. This cleanup has one section and no new changelog folder.

The 2026-10-25 review retains the existing uncommitted cleanup and adds a [branch inventory](docs/engineering/BRANCHES.md). Most feature branches are already included in master. The old Next.js redesign branch has one unique commit containing UI work, auth-startup and graph-memory fixes plus browser harnesses; it remains preserved for selective comparison with current code. No branch deletion, commit, push or published-history rewrite was performed. Future work should use focused branches from current master rather than continuing stale feature snapshots.

The existing GitHub Actions workflow now sets Node 22 alongside Bun 1.3.14, installs the frozen lockfile, and checks formatting, source reachability, types, tests and build. `bun run typecheck` provides a named script for the existing compiler check. Build configuration uses dummy public Supabase values and requires no live credentials. Full lint remains an explicit local check with its known failures, rather than a failing new CI gate or weakened rules. README documents branch/dependency maintenance; dependency upgrades are deliberately separate from this removal-only package cleanup.

### Verification

- Clean install: Bun 1.3.14 `install --frozen-lockfile --ignore-scripts` succeeded in `/tmp/lemma-cleanup-verification` (595 packages installed). A lockfile comparison found no newly introduced package/version resolutions; removed transitive branches account for hoisting changes.
- Clean-install tests: `vitest run` passed **64 tests across 15 files**. `tsc --noEmit` and `vite build` passed from the same temporary checkout using Node 22.23.3 and dummy public Supabase build values. No live credentials/account data were copied into the temporary checkout. Existing bundle-size warnings remain. The first temporary run used the shell's unsupported Node 20.12.2; selecting the documented Node 22 runtime resolved that tool startup failure.
- `npm run check:unused`: passed; 97 source modules reachable from 22 framework/test roots. A temporary orphan-module probe correctly returned failure status 1; after removing the probe, the check returned success.
- `npm run format:check` and `git diff --check`: passed after updating the protected profile's existing formatting.
- `npm run lint` now completes without scanning generated output. It still reports **33 existing errors and 18 warnings** in surviving source (legacy no-check/any/empty-catch/hook findings); no rule was relaxed to manufacture a pass. New cleanup tooling and changed metadata pass focused lint.
- No visual application behavior was intentionally changed, and no new browser/live-auth/database/deployment verification is claimed for this cleanup.
- Rechecked on 2026-10-25 using Node 22.23.3 and installed dependencies: `npm test` passed 64 tests / 15 files; `npm run typecheck`, `npm run check:unused`, `npm run format:check`, `git diff --check` and the production build with dummy public Supabase values passed. `npm run lint` still reports 33 errors / 18 warnings. Bun is not on this session's PATH, so the earlier clean Bun-install result above was not repeated. The modified GitHub Actions workflow has not run remotely; local checks are not a hosted-CI or live-service claim.

### Rollback and limits

Restore removed modules and their matching package.json/bun.lock changes together, or use a new revert commit after publication. Restore documentation as a unit if undoing the consolidation. Never rewrite Lovable's published history. No production deployment, live auth/RLS test, or note-data migration is part of this cleanup. Ignored local artifacts and existing node_modules have been preserved. CSS consolidation and replacing Lovable would be separate migrations; neither is implied by dead-code removal.

The added workflow steps can be reverted independently with their README/profile references and the typecheck script. The branch inventory is a dated snapshot; refresh divergence counts before taking branch actions. Existing lint debt, old redesign regression coverage, live authorization and deployment checks remain separate follow-up work.

<a id="commit-20f50cf"></a>

## 2026-10-23 — Unified study workspace

Commit: [20f50cf](https://github.com/artush6/Lemma/commit/20f50cf).

### Unified tabs, pane menus and drag-to-split workspace

Date: 2026-10-23. Implementation prepared for master; deployment has not been verified.

#### What changed and why

Notes, PDFs/documents, Code Lab and Flashcards now open in one tabbed workspace. Previously, study tools replaced the notes workspace and references occupied a separate preview subsystem. The default is one pane; a second pane extends the same tab model. Notes can sit beside other editable notes, PDFs or study tools.

The global header has centered Notes / Code Lab / Flashcards navigation, one library/home action and a compact breadcrumb. Active notes expose an explicit Edit/Read dropdown, Focus, save state, Share and an overflow menu. The extra title/tag/folder strip and permanent format ribbon are hidden in this shell. Rename via the breadcrumb or overflow; export, history, favorites, settings and optional note-sidebar access remain available. Contextual formatting, slash commands, block controls and note contents remain intact.

Each pane's + opens a compact menu for a new note, PDF/document, existing document, Code Lab or Flashcards. The invoking pane is the destination. Existing-resource selection opens a centered searchable modal with one destination, instead of duplicating all resources in current/beside lists. In a single pane, the + menu also offers opening resources on the right and starting a side-by-side comparison.

#### How it works

- `workspace/model.ts` is a typed state model with resource identity, ordered tabs, independently active tabs, active pane, orientation and ratio. A localStorage parser discards invalid references and clamps the ratio.
- `Workspace.tsx` renders stable resource components as grid children. Switching, moving and reordering tabs changes placement/visibility instead of recreating editors. Closed resources stay mounted, hidden, for the current session so a pending autosave is not canceled and reopening preserves undo/selection/scroll. Only open descriptors are restored after refresh.
- One editable instance exists per note resource. Showing that note simultaneously in both panes uses the existing read-only ReferencePane for the second view. A second study-tool view links back to its single live instance, avoiding competing device-storage writers.
- Editor accepts a workspace adapter for navigation, note identity, catalog metadata updates and header portals. Hidden editors and tools ignore global shortcuts. Graph controls resolve their host inside the owning editor workspace, avoiding cross-pane portals. Missing notes do not fall back to an unrelated editable note. Successful deletion closes/removes cached views; ordinary tab closure never calls deletion. Renames write recovery drafts immediately. Node views subscribe to editor editability so graph/image controls respond to Read/Edit without changing note content.
- A thin workspace shell was chosen over rewriting TipTap, duplicating editable views or adding a docking dependency. Existing editor extensions, continuous legacy content, note persistence and A4 geometry remain in place. Shared-note URLs use the original standalone Editor flow.

#### Everyday usage

1. Press + on a pane and choose a resource. That pane receives the tab.
2. Drag a tab toward the left, right, top or bottom of the content to split. Drop centrally to move into a pane, or onto another tab to reorder. Library/sidebar note rows can also be dragged into the workspace.
3. Right-click a tab to move it, duplicate its view, copy a supported note link, close it, close others or close tabs to its right.
4. Drag the divider to resize; double-click resets to 50/50. Focus the divider and use arrows for 5% adjustments or Home to reset.
5. Merge panes with the pane control. Tabs are preserved and duplicate view identities collapse into one tab.
6. Use Focus to maximize the active pane temporarily; Escape restores the previous split. On narrow screens, Switch pane reaches the other pane without discarding the layout.

Workspace shortcuts use **Cmd on macOS / Ctrl elsewhere + Alt**:

| Key         | Action                                               |
| ----------- | ---------------------------------------------------- |
| T           | Open the centered resource picker in the active pane |
| W           | Close the active tab                                 |
| Backslash   | Split / merge panes                                  |
| Right arrow | Move the active tab to the other pane                |
| Left arrow  | Focus the other pane                                 |
| [ / ]       | Previous / next tab in the active pane               |

Alt+1/2/3 switches Notes / Code Lab / Flashcards. Cmd/Ctrl+Shift+F toggles Focus; existing note search and editor shortcuts remain scoped to the active pane. Tab-strip arrows/Home/End navigate tabs. Menus/dialogs reuse Radix focus and keyboard behavior.

#### Data and compatibility

Layout descriptors are device-local under `lemma:<owner>:workspace:v1`. Directly opened files are cached separately in IndexedDB `lemma-workspace-files` / `files`, under owner + SHA-256 identity. Existing attachment validation and limits apply. Cache failures show a message while allowing the current file to remain open. Closing tabs or signing out does not erase cached file bytes; clear site data to remove that cache. These files are not automatically uploaded or inserted into notes. Attachments inserted into notes retain their existing persistence/sharing behavior. No SQL migration, dependency or server authorization change was introduced. The data inventory records this distinction.

PDF controls come from the browser's native embedded PDF viewer, including navigation/search/zoom/fit when supported. Text is previewed locally; Office documents retain download behavior. There is no custom PDF renderer or cross-browser control guarantee.

#### Verification

- `npm test`: **64 tests passed across 15 files**, including workspace transitions/restoration, identity safety, retained view state, narrow-screen split preservation, explicit Read/Edit selection, centered picking and per-pane + targeting.
- `./node_modules/.bin/tsc --noEmit`: passed. The existing Editor `@ts-nocheck` limitation remains.
- Focused ESLint on the new workspace modules and touched study-tool/dialog modules: passed.
- `./node_modules/.bin/eslint src`: reports existing repository failures (33 errors, 23 warnings in the inspected run), including legacy `@ts-nocheck`, explicit-any, empty catch blocks and hook warnings. No errors were reported in new workspace modules. The repository-wide lint command, even excluding generated Vercel/output directories, stalled and was interrupted; it is not claimed to pass.
- Production build: passed with existing large-chunk warnings; no deployment was performed.
- Actual in-app browser inspection used the real editor, workspace and CSS with synthetic notes and mocked repository/auth calls. It exercised native tab dragging into a right split, independent note selection, opening Code Lab alongside a note, centered navigation/picker, and Focus/restore. Read-only editor DOM and disabled graph editing were inspected. Fixture-server dependency aliases disable real account writes and C++ execution. Playwright CLI could not be fetched because registry DNS was unavailable; browser checks used the app's computer-use tools instead.

#### Limitations and rollback

Live auth/cloud-save failure races, deployed RLS, production sharing, physical touch drag, full screen-reader evaluation and native PDF controls across browsers were not tested. Responsive state is covered by component tests; actual browser inspection used the available desktop-sized viewport and narrow split containers. Session caching grows with resources opened until refresh/sign-out. Closed-tab state is retained only for the current session; undo/selection are not serialized across reload. Direct-file cache currently has no app-level purge/retention control. One live Code Lab/Flashcards session is shared across its view identity.

Rollback the workspace route and adapter/header/style additions with a new revert commit; do not rewrite published Lovable history. Old note/page/history/share formats are untouched. Device layout/file caches may remain unused after rollback and can be cleared via site data independently of cloud notes. Existing unrelated dashboard/reference-preview work in the working tree was preserved.

### Dashboard spacing and grouped surfaces — 2026-10-23

The home dashboard previously touched the sidebar edge, stretched its actions across the workspace, and placed an absolutely positioned Open badge over the latest note’s metadata. Recent notes and weekly activity had lost their backgrounds, borders and padding through competing CSS overrides.

The dashboard now uses a centered 1120px shell with responsive outer gutters and a 24px spacing rhythm. Quick actions, Continue writing, Recent notes and This week use subtle theme-derived backgrounds, existing 10px corner tokens and visible borders. The heading, action strip and cards share alignment. Weekly spaces are separated from the activity summary with an inset divider.

Continue writing is a full-width button with a two-column layout: note text and Open sit beside one another on desktop, then stack on narrow screens. Long titles, folder labels and account names wrap without moving controls over text. Recent-note icons retain their size, folder chips wrap, and dashboard buttons have explicit keyboard focus outlines. The chart bars can shrink to leave room for weekday labels.

Implementation is scoped to `Home.tsx` and the final dashboard CSS section in `src/styles.css`, using existing Button, NoteIcon, theme colors and spacing/radius tokens. A local dashboard surface token mixes paper with 4% ink, keeping backgrounds distinct in light and dark themes. The effective selectors account for older overrides; unrelated editor styles and existing document-preview work are preserved. Apple’s [layout guidance](https://developer.apple.com/design/human-interface-guidelines/layout) informed alignment, grouping and adaptable spacing. No third-party global skill was installed.

#### Usage and compatibility

Open All notes to view the dashboard. New note, New folder, Search, Favorites, recent-note and folder actions retain their callbacks. Click anywhere in Continue writing to reopen the latest note. At narrow widths the actions form two columns and the content cards stack.

No dependency, route, database, persistence, auth, sharing or printable canvas changes. No migration or deployment required by this change beyond normal application deployment.

#### Verification

- `npm run test`: passed, 11 files / 50 tests.
- `./node_modules/.bin/tsc --noEmit`: passed; existing unchecked modules remain outside type coverage.
- `./node_modules/.bin/eslint src/components/editor/Home.tsx`: passed.
- `npm run build`: passed, existing bundle-size warnings remain.
- Prettier check on the changed component and CSS, and `git diff --check`: passed.
- Playwright preview of the actual Home component and production stylesheet with synthetic data: screenshots inspected at 1550px desktop and 390px mobile/dark. Checked horizontal overflow at 320, 768 and 1550px with a long account name; New note/Open callbacks and a 2px keyboard focus outline passed. Mobile preview hid the synthetic sidebar to model the available content width. Reduced-motion emulation was enabled during mobile checks.
- Preview artifacts are ignored under `output/playwright/home-spacing*`. The isolated preview required a restricted Vite dependency entry because the generic fixture configuration scanned TanStack server imports.

Live authenticated workspace flows, physical touch, screen readers, production deployment and full sidebar responsiveness were not verified. No new permanent tests were added for this presentation-only change.

#### Rollback

Revert the Home copy wrapper and the final “Dashboard layout” CSS section in a new commit. Do not revert unrelated document-preview changes or rewrite published Lovable history. No data rollback is needed.

### Larger document reading pane

Date: 2026-10-23

#### Behavior and usage

Opening a document beside a note now gives the reading pane more width: 46vw, capped at 800px, instead of 42vw capped at 580px. Left and right docking use one shared CSS width, including the graph-panel offset. Narrow screens retain the full-width overlay.

The attachment preview fills the remaining pane height beneath its header. Previously the inline attachment rule still capped the docked iframe at 65vh and retained preview margins and body padding, leaving unused space around the PDF. The dock removes that cap and spacing, with the download action as an accessible icon in the header. Use Open beside note or the reference pane PDF button as before; no new setting is needed. Inline previews keep their existing sizing.

#### Implementation and compatibility

`src/styles.css` controls layout; `ReferencePane.tsx` supplies the labeled header download link and hides the shared `AttachmentPreview` download row only in the dock. Inline previews retain their download links. Existing theme tokens, header controls and browser PDF viewer remain in use. No dependencies, note formats, stored files, migrations or external services change. Native PDF zoom remains browser controlled.

#### Verification and limits

- `npm run build`: passed, including the final header-icon revision.
- `tsc --noEmit`: passed.
- Targeted ESLint on both changed TSX files: zero errors, two existing Fast Refresh export warnings in attachments.
- Final browser fixture inspection confirmed the labeled header icon and zero bottom download links.
- `prettier --check src/styles.css`: passed.
- `git diff --check`: passed.
- Browser inspection used a synthetic layout fixture with production CSS. At 1422×800 the pane measured about 654px wide and the iframe about 705px high, ending directly above its then-present download row; the final revision moves that action to the header and gives its height back to the iframe. A nested 390×844 fixture visually retained the full-width reading overlay.
- The old full-editor fixture could not start because its standalone Vite configuration lacks TanStack entry aliases; the layout fixture was served separately. Full authenticated workspace interactions, native PDF rendering/zoom, print and deployment were not verified. No unit tests were added for this CSS-only adjustment.

#### Rollback

Revert the CSS changes with a new commit, preserving published Lovable history. No data rollback is required.

<a id="commit-7dfceed"></a>

## 2026-10-22 — Block action flyouts and master consolidation

Commit: [7dfceed](https://github.com/artush6/Lemma/commit/7dfceed).

### Compact block actions and side-opening conversions

Lemma's block menu previously expanded “Turn into” as an indented list inside the action menu. Opening it made the menu tall, displaced common actions, and required scrolling. The replacement follows the supplied Notion reference: compact icon rows, separate action groups, a current block label, and quiet word/character counts at the bottom. Turn into and Color open separate submenus. Only working Lemma actions are included.

#### Behavior and usage

- Click a block's grip and hover or click **Turn into** to open the conversion flyout. Each type has an icon, and the current text/heading/code type has a checkmark. Text, headings 1–3, bullet/task lists and quotes remain available; numbered lists and code now expose existing editor commands here too.
- Search an action or a type directly, for example `heading 2`, then use Down and Enter to apply it. Empty results show “No actions found.”
- Use Up/Down to navigate, Right to enter a submenu, Left to return, and Escape to dismiss. Color choices are in a separate flyout rather than an always-visible swatch row.
- Desktop menus use Radix collision placement. At widths of 560px or below, submenus use a viewport-inset panel with a Back row so they cannot extend past either edge. Their height is bounded and scrolls on short screens.
- Grip dragging, copy, duplicate, move and delete remain available. Copy/move actions have no invented keyboard shortcuts. Editor focus returns without requesting scroll after menu closure.

#### Implementation and compatibility

`src/components/editor/BlockControls.tsx` uses the installed Radix dropdown primitives for nested menus, focus handling, dismissal and positioning. Portals stay inside the workspace controls to inherit Lemma's theme. Mouse and touch pointer-down propagation on the grip is stopped before Radix's trigger handler; clicks open the menu, while native drag initiation remains available. Existing CSS rules for the replaced inline menu were removed and replaced with scoped menu styles in `src/styles.css`. The mobile submenu stacking overrides the existing global popper z-index so its lower choices stay selectable above the parent menu.

This changes editing controls, with no storage-format, SQL, dependency, auth, network or printable-canvas geometry changes. It does not add Notion-only features such as synced blocks, comments, or page conversion. Existing list/quote conversion semantics are retained; this is not a redesign of container transformations.

#### Verification and limits

- `npm run test`: 50 tests passed in 11 files.
- `tsc --noEmit`: passed.
- Targeted ESLint: no errors, one existing Fast Refresh warning for the exported `moveBlock` helper sharing a component file.
- Production build: passed; existing bundle-size warnings remain.
- Changed-file Prettier and `git diff --check`: passed.
- Playwright exercised an isolated real TipTap editor using the production BlockControls and stylesheet: heading conversion and search targeting, Up/Down/Right/Left/Enter/Escape navigation, native drag movement, duplication, color application, mobile Back and submenu containment at 390×844. Screenshots inspected desktop light, desktop dark and mobile dark menus, including reduced-motion preference. The mobile submenu measured x=12 through x=378 at 390px and its lowest row was unobstructed.

The browser fixture uses synthetic text and no cloud/auth connection. Full workspace integration, live persistence, screen readers, physical touch devices, clipboard permissions, print/export and deployment were not verified. The existing standalone full-workspace check configuration could not resolve TanStack server virtual entries, so visual checks used the isolated editor fixture. No release is implied.

#### Rollback

Revert this change with a new commit to restore the previous menu. No data migration or cleanup is needed. Preserve published Lovable history.

### Consolidate current Lemma work on master

GitHub master was at `c4fa82d`, behind the current TanStack application work. This update brings the document/math workspace (`296be54`), Lovable workspace and flashcards (`e82396e`), code themes and shortcuts (`e46de5d`), editor interactions and PDF reading (`f7a3a55`), and the new compact block-action flyouts onto master without rewriting published history.

The existing feature commits remain intact. Master advances through normal Git history; no force push, rebase, amendment or squash is used. The older `codex/editor-redesign-wip` branch is preserved as a historical snapshot: its Next.js paths are not merged into the current TanStack source tree. Other existing remote branches are retained.

#### Repository housekeeping

`.gitignore` now excludes local Playwright session state, generated screenshots/exports under `output/playwright`, and the untracked temporary `workspace-check` entrypoint/configuration. These files remain on the local machine. Previously tracked screenshots are left intact; this change does not delete application code or user data. New source, tests, engineering records and changelog entries are committed. No credentials, browser-session dumps or local flashcard backups are added.

#### Verification and operational limits

The current changes passed 50 tests across 11 files, TypeScript, targeted BlockControls lint (one pre-existing Fast Refresh warning), changed-file formatting and production build. Browser interaction evidence and limitations are recorded in [the block-action entry](#commit-7dfceed); earlier features have their own linked entries in the index. `npm run format:check` passed for the whole repository before publishing; full-source lint retains the previously documented baseline failures.

Publishing to master may trigger the repository's existing Lovable/GitHub or hosting integrations. A successful push confirms repository synchronization, not a successful production deployment, live authentication, or database authorization. No SQL is executed and no separate deployment command is run. Roll back with a new revert commit, preserving Lovable history.

<a id="commit-f7a3a55"></a>

## 2026-10-22 — Editor interactions and flexible PDF reading

Commit: [f7a3a55](https://github.com/artush6/Lemma/commit/f7a3a55).

### Editor interactions, typography and flexible reading — 2026-10-22

The editor now uses a system sans default, clearer paper/canvas contrast, compact contextual menus and more predictable keyboard editing. Notes and Code Lab let readers dock a PDF on either side or open it in a separate window. Existing note content, history, recovery, sharing and flashcard schedules keep their formats; this change does not migrate persisted data.

#### Writing and menus

- The insertion menu opens at the beginning every time. Focus uses `preventScroll`, and the menu follows the live caret and available viewport space. Slash is intercepted before a literal slash is inserted into an empty block.
- Two/three-column insertion places the caret in the first column. Mod+Alt+7/8 inserts columns; Mod+Alt+Left/Right moves between them; Mod+Enter continues below them. Mod means Command on macOS and Control elsewhere. The insertion menu displays creation shortcuts.
- Toolbar mouse actions keep the editor selection. Selected text gets a floating Bold/Italic/Code/Highlight/Heading/Link toolbar. Block grips open searchable actions for conversion, duplication, movement, copying, deletion and text color. **Turn into…** is one expandable button, with its formats inside a submenu; it is available for text blocks. Existing text selection inside a block is retained when converting it.
- LaTeX highlighting retains a lone trailing backslash, which now opens command suggestions immediately. Snippet placeholders map through replacements, and Tab/Shift+Tab navigates either snippet fields or hand-written brace arguments. Snippet selection is set before paint so immediate typing replaces the placeholder rather than appending after the expression. Expanded editing keeps source and preview side by side; clicking the preview still locates source.
- The contents rail stays available when headings exist, with hover/focus expansion and active-heading tracking. The extra topbar toggle is removed. It does not reserve a document column.

#### Documents and reading

The new upload/link picker accepts multiple supported files, with drag-and-drop both in the picker and directly on the note. Async file reads map an editor selection bookmark through intervening edits. Files insert only if the active note has not changed. Unsupported image formats produce a useful error rather than disappearing silently. Limits remain 5 MiB per PDF and 2 MiB per image or other supported document.

Use **Open beside**, then the PDF button, or use an attachment's **Open beside note** action. The pane has a placement menu: **Dock left**, **Dock right**, **Open in new window**. The same choices are available on Code Lab's PDF pane. A detached local PDF gets a Blob URL owned by its new window, so closing the dock does not invalidate the detached file. Closing the detached window releases that URL. Popup blocking is reported in the pane. The browser controls whether popup requests become windows or tabs.

Reference notes use the shared styled selector instead of the oversized native select. The selector is hidden while reading a PDF. At narrow widths the reference pane fills the workspace, with its close/placement controls retained.

The Link tab supports explicit HTTPS PDF embeds. External embedding connects to that site's server; the picker explains this before submission, and frames use `no-referrer`. Providers can block embedding. URLs persist in the existing attachment node and therefore follow ordinary note saving, history and sharing. Local uploads continue to use embedded note data; no new storage service or database table was introduced. A temporary PDF opened only in the reference pane remains temporary.

#### Typography, color and motion

The default is a Notion-style native sans stack (system UI, Apple system, Segoe UI, Helvetica, Arial), rather than a claim to ship Notion's exact font. Explicit Serif/Mono preferences remain available. Versioned preferences now take precedence over legacy font/size keys. The old unconditional legacy fallback could make saved settings appear ineffective. Google Fonts now serves only the retained JetBrains Mono family; Monaco uses native monospace to avoid late font swaps changing Find-widget measurements.

Light mode uses white paper on a warm gray desk; dark mode uses charcoal paper on a darker desk. A superseded hard-coded black A4 override was removed, while page measurements, margins, gaps and print geometry stay intact. Auth controls and Continue affordances are larger. Monaco's Find controls have scoped geometry overrides rather than inheriting generic form sizing.

Framer Motion adds short entrances to Home/auth/workspaces, insertion/block/selection menus and flashcard answer reveal. Shared buttons have subtle hover/press feedback. Reduced-motion hooks disable those movements; existing CSS handles reduced-motion transitions. Motion is kept outside printable document layout. No dependency was added.

#### Design references

- [Notion: columns, headings and dividers](https://www.notion.com/help/columns-headings-and-dividers) — compact always-available contents rail and block transformations.
- [Notion: customize and style content](https://www.notion.com/help/customize-and-style-your-content) — default/serif/mono choices and readable content controls.
- [Duolingo: core-tabs redesign](https://blog.duolingo.com/core-tabs-redesign/) — clearer hierarchy, spacing and consistent interactions. This implementation follows those principles within Lemma's existing components; it does not copy Duolingo's proprietary typography or claim formal guideline compliance.

#### Verification and limits

- `npm test`: **50 tests passed in 11 files**, including placeholder mapping/token preservation, column movement, insertion bookmarks, supported/unsupported file batches and detached-preview URL/MIME boundaries.
- `npx tsc --noEmit`: passed. Targeted ESLint on the new modules and typed changed surfaces: no errors, four Fast Refresh export warnings. `npx prettier --check` on changed files and `git diff --check`: passed.
- `npm run build`: passed. No deployment was run.
- Full-source lint (`npx eslint src --ignore-pattern src/workspace-check.tsx`) still reports **33 errors and 23 warnings**, including legacy `@ts-nocheck`, `any`, empty catches and existing hook/export warnings. Whole-repository lint was stopped because it also traverses generated build output. These broader checks are not reported as passing.
- Actual browser checks: menu opening at scrollTop 0; column insertion into the first cell and Mac Command+Option arrow navigation; fast `\frac` snippet expansion producing `\frac{numerator}{denominator}`; selection toolbar preserving range 25–31 while applying Bold; PDF upload/drop and image drop with a loaded image node; styled reference-note selection; left/right dock positions; independent PDF window retaining all 3,181 fixture bytes after dock closure; Code Lab right docking; Find searching `const` and showing 1 of 2 matches with a 24px/13px source field; flashcard reveal and Good grading. At 390px, page width remained 390px and the reference pane filled the workspace. Mobile expanded LaTeX showed a lone backslash and suggestions under reduced-motion emulation. Light/dark screenshots were inspected.

Browser checks use synthetic local data and a browser-only null Supabase module, with no cloud writes. Local screenshots are developer artifacts under `output/playwright/` and are not committed. Monaco still logs its existing focus/aria-hidden warning when closing Find. Live auth/cloud/share/history, deployed authorization, screen readers, print/export after this typography change and production deployment are not covered by these local checks. The automated browser verifies PDF bytes, Blob lifecycle and iframe wiring; its native PDF viewer does not render document pages. The owner's supplied screenshot shows the native PDF viewer rendering, but that is not a claim of automated cross-browser PDF validation.

#### Rollback

Revert this change with a new commit, preserving Lovable history. No SQL rollback is required. Existing locally uploaded attachment nodes remain compatible; HTTPS-linked PDF nodes require this version's validation/preview support. Font preference values retain their existing shape. Detached windows and dock placement are transient UI state.

<a id="commit-e46de5d"></a>

## 2026-10-22 — Code themes, feedback and shortcuts

Commit: [e46de5d](https://github.com/artush6/Lemma/commit/e46de5d).

### Code themes, useful status colors and a lasting changelog

Date: 2026-10-22. Branch: `codex/lovable-ui-flashcards`. This entry covers the follow-up to the Lovable workspace integration; it is not a deployment announcement.

#### What changed and why

The workspace had a clear monochrome design, but it flattened feedback that benefits from color. Flashcard grades looked alike, warnings looked like ordinary logs, and even a failed run ended with a neutral “execution finished” message. Code editing shortcuts also existed mostly inside Monaco, with little help discovering them.

The updated design keeps the surrounding workspace restrained while giving syntax and feedback distinct meaning:

- **Red:** errors, timeouts, invalid equations/graph input, unavailable storage and the Again grade.
- **Orange:** warnings, local/offline save state and the Hard grade.
- **Green:** successful runs, saved state and Good/Easy grades.
- **Blue:** informational/running state. Code keywords, types, strings and numbers have their own syntax palette; these syntax colors describe code structure rather than success/failure.

Visible labels, icons and grade names remain, so users do not have to recognize a color to understand a state. Light and dark appearances have separate foreground/background tokens. Graph legend swatches again match the existing colored curves.

#### A nicer code editor

`CodeEditor.tsx` now defines coordinated light and dark Monaco themes: pale paper in light mode and a deep slate editor surface in dark mode. Keywords are violet, strings green, numbers amber, types teal, operators blue, and invalid tokens red. Active lines, selections, indentation guides, bracket matches and diagnostics use matching colors. Line numbers and comments remain subdued but readable. Font ligatures and bracket/indentation guides help scanning; reduced-motion settings still control smooth scrolling and cursor animation.

The new editing toolbar exposes **Find**, **Format** and **Wrap**. Buttons are disabled until the enhanced editor is ready. Wrapping is tracked through edits and has an explicit Alt+Z action, because the loaded Monaco build does not provide a wrap action on its own. Format is available for JavaScript; Python and C++ do not acquire a formatter just because the button exists. The existing basic textarea remains available while the external editor loads. No dependency was added.

#### Examples and shortcuts

Run this JavaScript to see warning feedback:

```js
const score = 72;
console.warn("Review the uncertain cases");
console.log({ score, passed: score >= 60 });
```

Before, the warning was recorded as an ordinary log. Now it is preserved as a warning, rendered in orange, and the output is labeled “Warnings” / “Completed with warnings.” A thrown error or `console.error` gets red feedback; a timed-out run is labeled “Timed out.” A clean run gets a green Success label. Starting a run clears the prior result so old output is not presented as the new result.

Open **Shortcuts**, or press **? outside text fields**, for the relevant workspace guide. The guide adapts the main modifier label for Mac and other keyboards. In the enhanced code editor:

| Action              | Shortcut                                    |
| ------------------- | ------------------------------------------- |
| Run current file    | Cmd/Ctrl + Enter                            |
| Find                | Cmd/Ctrl + F                                |
| Replace             | Cmd + Option + F on Mac; Ctrl + H otherwise |
| Toggle line comment | Cmd/Ctrl + /                                |
| Toggle wrapping     | Alt + Z                                     |
| Format JavaScript   | Shift + Option/Alt + F                      |
| Command palette     | F1                                          |
| Next diagnostic     | F8                                          |

Flashcards retain Space/Enter to reveal, 1–4 to grade, and Escape to return to the deck. The guide explains these choices. Alt+1/2/3 still switches workspaces. The ? shortcut ignores editable fields and existing dialogs, so ordinary question marks remain usable in cards/code.

#### The changelog rule

Root `AGENTS.md` now requires every agent working in this repository to maintain the root `changelog/` folder for significant changes or work that cannot be explained well in one commit message. The documentation belongs in the same branch/change before committing or opening/updating its PR. A PR description or commit message does not replace it. Related commits may share an entry; tiny typo/formatting-only edits do not require separate entries.

[The writing guide and index](#writing-guide) describes entry naming and required content: what, why, how, examples, compatibility/data implications, actual verification, limitations and rollback. The [previous integration](#commit-e82396e) is documented retrospectively so that substantial recent work is available here too. This rule applies to this repository; it does not install a global agent configuration or authorize publishing.

#### Implementation and compatibility

- `src/components/spaces/CodeEditor.tsx`: themes and a small ref API for the three editor actions.
- `CodeLab.tsx`: toolbar, run outcome labels/icons, platform-aware run hint and shortcut guide.
- `WorkspaceShortcuts.tsx`: shared, dismissible, keyboard-accessible workspace guide.
- `Flashcards.tsx` and `src/styles.css`: guide access and semantic grade/status styling.
- `src/lib/sandbox.ts`: keeps JavaScript `console.warn` as a warning and classifies outcomes; existing log/error values remain supported.

No note, card or snippet storage format changed, and no SQL migration, external service or dependency was added. Note pagination/print geometry and scheduling logic remain untouched. The existing device-only storage and external runtime/compiler arrangements still apply; see the [data inventory](docs/engineering/DATA_INVENTORY.md).

#### Verification and limitations

42 tests across 10 files, TypeScript, targeted lint and the production build passed. The new outcome tests distinguish warning-only runs, successful quiet runs, errors and timeouts. The existing build chunk-size warning remains.

Browser checks used a browser-only Supabase stub and synthetic local work. The checks exercised the themed editor in light/dark mode; successful/warning/error JavaScript runs; Cmd/Ctrl+Enter; JavaScript formatting; Find and Wrap actions; the shortcuts guide; flashcard grade colors and keyboard grading; narrow layouts and reduced-motion emulation. At 390px the page scroll width remained 390px. A typing question mark did not open the guide. Screenshots are local artifacts under `output/playwright/code-theme-*`, `code-shortcuts*` and `flashcard-status-colors-*`.

Monaco emitted a focus/aria-hidden warning when its Find widget closed; no screen-reader conformance claim is made. Narrow layouts were visually inspected; mobile touch editing was not tested. Desktop checks also confirmed Wrap stays enabled after typing and Alt+Z toggles it back. Live authentication, cloud save/share, Python/C++ execution for this follow-up, deployed authorization, print/export and production deployment were not tested. The initial unstubbed local page still hits the previously documented missing Supabase configuration error.

#### Rollback

Revert this follow-up with a new Git commit if needed. Its changes are presentation, local keyboard controls and ephemeral run feedback, so there is no data migration to reverse. Keep the changelog policy and entries unless the user deliberately changes that policy. Do not rewrite published Lovable history or clear saved notes/cards/snippets as part of rollback.

<a id="commit-e82396e"></a>

## 2026-10-22 — Lovable workspace and flashcards

Commit: [e82396e](https://github.com/artush6/Lemma/commit/e82396e).

### Lovable workspaces and flashcards

Date: 2026-10-22. Implementation: `e82396e` on `codex/lovable-ui-flashcards`. This entry documents the preceding integration retrospectively, when the changelog folder was introduced. It is not a deployment announcement.

#### What changed and why

Lemma gained three connected workspaces: Notes, Code Lab and Flashcards, plus a Home view for returning to recent notes. The user wanted Lovable's new design and features while keeping the editor improvements made since that export. Flashcards were a particular priority.

The export contained an older version of the editor, so replacing the application with it would have removed working features. Instead, the new workspace modules were integrated into the current editor. The block controls, columns, attachments, reference pane, richer icon picker, equation and graph editing, exports, search, recovery storage and pagination implementations were retained.

#### How it works

`Editor.tsx` owns workspace selection; Code Lab and Flashcards load lazily. The URL uses `?space=code` or `?space=cards` and retains the selected note/page so switching back returns to it. Alt+1, Alt+2 and Alt+3 switch workspaces. Browser back/forward respects workspace selection. Shared notes stay in Notes. Workspace navigation occupies its own band outside the printable canvas.

The integration follows Lovable's final typography: Nunito Sans for controls, STIX Two Text for mathematics and JetBrains Mono for code. It initially used monochrome surfaces and feedback; the subsequent theme entry explains the semantic colors added later. Narrow notes start with the sidebar closed, with its controls below the navigation band.

#### Using the new features

- **Home:** resume your latest note, open recent notes, create notes/folders, search or open favorites. The weekly display is a snapshot of each note's latest edit, not a complete history of writing activity.
- **Code Lab:** edit JavaScript, Python or C++, choose datasets, run the code and inspect output. Organize files into folders, open a temporary PDF beside code and export a JSON backup.
- **Flashcards:** create a deck; add a question and answer; use `$x^2$` for inline mathematics or `$$...$$` for a display formula. Start Study, reveal the answer with Space/Enter and grade with 1–4. Again repeats in ten minutes; Good starts at one day; Easy waits longer.
- **Import:** paste `Derivative of $x^2$; $2x$`, tab-separated spreadsheet columns or a JSON deck. Invalid rows produce feedback rather than being silently discarded. Imported cards begin with a fresh review schedule, including cards from an exported backup.

#### Persistence and external services

Notes retain their existing repository and recovery behavior. Code Lab and flashcard data are stored **on this device**, under separate per-account localStorage keys; they do not sync through Supabase. The storage hook guards against writing one account's loaded state under another account's key and reports read/quota errors. Export a backup before relying on device-only storage. Sign-out does not erase it.

Monaco and Python's Pyodide runtime load from jsDelivr. JavaScript and Python execute in disposable browser workers with timeouts. C++ sends source and selected input through an authenticated server function to Compiler Explorer. These workers are not a verified security boundary for hostile code. Provider retention and deployed authorization remain unverified. No SQL migration, new storage bucket or note-data migration was introduced.

#### Verification at integration time

40 tests across 9 files, TypeScript, targeted new-module lint, formatting, diff checks and the production build passed. The existing Editor lint baseline remained 15 errors and 2 warnings.

Browser checks used the full app with a browser-only Supabase stub and synthetic notes. They exercised flashcard add/edit/import/export/deck deletion/study/reload, JavaScript and Python output, note switching with an edit retained, search navigation, equation opening and light/dark/mobile layouts. A settled single-character typing check left scrollTop unchanged. Desktop A4 width measured 793.6875px; the 390px mobile view had no page overflow.

Live authentication, cloud save/share/history, deployed authorization, C++, screen readers and print/PDF output after the typography change were not verified. Nothing was pushed or deployed during that task.

#### Compatibility and rollback

There was no persisted-note format migration to reverse. Revert the integration with a new Git commit if needed; preserve published Lovable history. Export local flashcard/Code Lab work first, because an older UI will not expose those workspaces even though the device keys remain. Do not delete local keys or existing notes as part of a UI rollback.

Further detail: [engineering verification](docs/engineering/LOVABLE_WORKSPACE_INTEGRATION.md) and [data inventory](docs/engineering/DATA_INVENTORY.md).

<a id="writing-guide"></a>

## Writing guide

Write for someone who has not read the chat. In each commit's section explain the problem and resulting behavior, important implementation decisions, practical examples/shortcuts, data/security/dependency/migration implications, actual verification and limitations, and safe rollback. Link deeper engineering documents when useful. Do not include secrets or private note contents. A commit message or PR description does not replace this entry. For future commits, create a fresh dated section at the top; keep the currently prepared change in its own pending section until committed. A hash is optional before commit creation and must never be guessed.
