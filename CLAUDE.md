# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

The project uses Bun (lockfiles are gitignored).

```bash
bun install
bun run dev        # Next.js dev server on http://localhost:3000
bun run build      # production build
bun run start      # serve the production build
bun run typecheck  # tsc --noEmit — the only static check configured
```

There is no test runner, linter, or formatter configured.

## Architecture

Minimal kanban issue tracker: Next.js 15 App Router, React 19, TypeScript (strict), drag and drop via `@dnd-kit`. The `@/*` import alias maps to the repo root.

**Data layer (`lib/`)**
- `lib/types.ts` defines `Status` and the `STATUSES` array, which is the single source of column order and labels for the UI.
- `lib/store.ts` is an in-memory `IssueStore` (a `Map`), seeded with three issues. All data is lost on server restart. The instance is pinned on `globalThis` outside production so it survives dev hot reloads.
- `order` is a per-column index, not global. `create` and a status change via `update` (without an explicit `order`) append to the end of the target column via `nextOrder`. `reorder(status, orderedIds)` rewrites both `status` and `order` for every id passed.

**API (`app/api/`)** — thin route handlers over `store`, no persistence or auth:
- `GET/POST /api/issues`, `GET/PATCH/DELETE /api/issues/[id]`, `PUT /api/columns/[status]/reorder` with `{ orderedIds }`.
- Route `params` are a `Promise` (Next 15) and must be awaited.
- Validation is minimal: only `title` on POST and `orderedIds` being an array are checked. `status` values in PATCH and the reorder path are not validated.

**UI (`components/`)** — all client components, rendered from `app/page.tsx`:
- `Board.tsx` owns all state (the flat `issues` array) and the `DndContext`. It groups issues into columns with `byStatus`, and contains a small `api()` fetch helper.
- Drag flow: `onDragOver` moves a card into another column optimistically (local state only). `onDragEnd` computes the final ordered ids for the destination column, updates local state, then persists with a single `PUT /api/columns/:status/reorder`. Droppable ids are status keys (columns) and issue ids (cards), and `findContainer` resolves either one to a status.
- `Column.tsx` is a `useDroppable` + `SortableContext`. `IssueCard.tsx` is a `useSortable` card whose status `<select>` stops pointer-down propagation so it doesn't start a drag; changing it issues a `PATCH`.
- Styling is plain CSS in `app/globals.css`.

## Adding or changing a status

A status is referenced in several places that must stay in sync: the `Status` union and `STATUSES` in `lib/types.ts`, the hard-coded empty map in `Board.tsx`'s `byStatus`, and `grid-template-columns: repeat(4, 1fr)` in `.board` in `globals.css`.
