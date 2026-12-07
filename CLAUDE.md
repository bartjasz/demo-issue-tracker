# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager is Bun (per README).

```bash
bun install
bun run dev        # Next.js dev server on http://localhost:3000
bun run build      # production build
bun run typecheck  # tsc --noEmit
```

There is no test runner or linter configured.

## Architecture

Minimal kanban issue tracker: Next.js 15 App Router, React 19, TypeScript (strict), drag-and-drop via `@dnd-kit`. Path alias `@/*` maps to the repo root.

**Data layer (`lib/store.ts`).** All state lives in an in-memory `IssueStore` singleton (a `Map<string, Issue>`). Nothing is persisted; data resets on server restart and is re-seeded with three sample issues. In dev the instance is pinned on `globalThis.__issueStore` so it survives hot reloads. API route handlers import `store` directly; there is no service layer.

**Ordering model.** Each issue has a `status` (one of `backlog | todo | in_progress | done`, defined with labels in `STATUSES` in `lib/types.ts`) and an integer `order` that is only meaningful within its column. Rules to preserve:
- `create` and a status change via `update` without an explicit `order` append to the end of the target column (`nextOrder` = max + 1).
- `reorder(status, orderedIds)` rewrites `order` to 0..n-1 and also sets `status`, so it is how cross-column drag moves are persisted.

**API (`app/api/**/route.ts`).** Route handlers use the Next 15 async `params` signature (`{ params: Promise<{...}> }`, must be awaited). Endpoints:
- `GET/POST /api/issues`
- `GET/PATCH/DELETE /api/issues/:id`
- `PUT /api/columns/:status/reorder` with `{ orderedIds: string[] }`

Validation is minimal (only `title` on POST and `orderedIds` being an array); `status` in the reorder URL is cast without checking.

**UI (`components/`).** `app/page.tsx` is a server component that renders the client-side `Board`. `Board` owns all client state: it fetches issues once, groups them by status, and talks to the API through a small `api()` fetch helper. Drag-and-drop works as follows:
- Each `Column` is a `useDroppable` whose id is the status key, wrapping a `SortableContext` of `IssueCard`s (`useSortable` with id = issue id). `findContainer` resolves a drag-target id to a status by checking whether it is a status key or an issue id.
- `onDragOver` optimistically moves the card into the new column in local state only.
- `onDragEnd` computes the final column order and sends a single `PUT /api/columns/:status/reorder`.
- The per-card status `<select>` is a separate path that uses `PATCH /api/issues/:id`. It stops pointer-down propagation so it doesn't start a drag.

Styling is plain global CSS in `app/globals.css` (class names like `board`, `column`, `card`).
