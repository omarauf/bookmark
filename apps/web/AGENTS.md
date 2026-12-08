# Dashboard (shadcn)

React, TypeScript, Vite, TanStack Router/Query/Form, Tailwind and shadcn (Base UI). Scripts live in `package.json`.

## Where code goes

| Folder                                  | Holds                                                                                                                                                 |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/routes/`                           | File-based routes. A route file declares the path, loader, search params and `head`, then renders a page from `modules/`.                             |
| `src/modules/<feature>/`                | One product feature (contacts, audiences, campaigns, errors…): its pages, components and queries.                                                     |
| `src/layout/`                           | The app shell: page wrapper and header (`main/`), sidebar and nav items (`sidebar/`), command menu (`search/`).                                       |
| `src/preferences/`                      | Per-user UI choices stored in the browser: theme, sidebar variant, layout, direction, and the drawer that edits them.                                 |
| `src/components/ui/`                    | shadcn-generated primitives. Add them with the shadcn CLI and keep edits minimal so regenerating stays easy.                                          |
| `src/components/form/`                  | TanStack Form field bindings.                                                                                                                         |
| `src/components/`                       | Other app-wide components shared by several modules.                                                                                                  |
| `src/api/`                              | Backend client (`$api`), tokens (`tokens.ts`), session and auth middleware (`session.ts`), `QueryClient` defaults, and the generated `schema.gen.ts`. |
| `src/config/`, `src/hooks/`, `src/lib/` | Validated env, shared hooks, shared utilities.                                                                                                        |

## Dependency direction

Imports flow one way: `routes → modules → layout, preferences → components, api, hooks, lib, config`. A module imports only from its own folder and the shared layers below it; code two modules need moves down into `components/`, `hooks/` or `lib/`.

Inside a module, place each file by who uses it:

| Where                                         | Holds                                                                                       |
| --------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Module root                                   | Only module-wide data: `queries.ts` and `options.ts`.                                       |
| Screen folder (`list/`, `<item>/`, `editor/`) | Files only that screen uses. A screen never imports from another screen.                    |
| Feature folder (`form/`, `send-test/`)        | A part that has several files and is used by several screens, such as a shared form.        |
| `shared/`                                     | Single files several screens use: badges, previews, rules, hooks, dialogs, content helpers. |

Move a `shared/` file into a screen folder once only that screen uses it. Avoid folders by file kind (`components/`, `hooks/`, `dialogs/`, `utils/`). Put a feature's types and constants next to the code that uses them. Reference: `src/modules/whatsapp-templates/`. Older modules (`customers`, `segments`, `orders`) predate this layout; move them when they are next changed.

## Backend API

- Call the backend through `$api` from `@/api/client`. Use `$api.useQuery` for fetching, `$api.useMutation` for mutations, and `$api.queryOptions` in route loaders with `context.queryClient.query({ ...$api.queryOptions(...), staleTime: "static" })`. Avoid deprecated methods such as `ensureQueryData`.
- `src/api/schema.gen.ts` is generated from `openapi/` by `pnpm api`. Update the specs in `openapi/` and regenerate; the file itself is never edited by hand.
- Auth is JWT access + refresh tokens in `localStorage`, stored and refreshed through `tokenManager` in `src/api/tokens.ts`; `src/api/session.ts` builds the user and the auth middleware on top. The middleware attaches the token, refreshes it before expiry, and retries once on 401. The root route puts `user` in router context and `/_dashboard` redirects to `/sign-in` without one; read it with `useUser()` from `@/hooks/use-auth`.
- Read a failed call with `problemOf(error)` from `@/api/problem`: it returns the backend error `code` and a readable `message`, and covers the server being unreachable.
- Add a `modules/<feature>/queries.ts` only when the same query with the same options is reused in several places.
- Start independent loader queries together with `Promise.all`. Avoid requests per table row and full-list downloads for filtering or counts; propose a server filter, summary or batch endpoint when needed. Library tags intentionally use client-side search and pagination for an expected small dataset.
- Invalidate the affected queries using their `$api.queryOptions(...).queryKey`. Use `setQueryData` when the mutation response already contains the updated entity. Poll only data that changes while the user watches.
- Use generated response types. When OpenAPI is inaccurate, fix the backend annotation and refresh the spec rather than hiding the mismatch with a cast. Preserve payload optionality and empty-value meanings (`undefined`, `null`, and `""`) when changing forms.

## Forms and navigation

- Build forms with `useAppForm` and the field bindings from `@/components/form`. Map actionable backend error codes to their fields; use `problemOf` for other failures. Await mutations before showing success or navigating.
- Keep filters, sort, pagination, active tabs and shareable item selections in validated route search params. Use links for list, detail and edit navigation so opening in a new tab works.
- Guard unsaved edits on long forms with the router's `useBlocker`. Confirm destructive actions with an `AlertDialog` naming the item or bulk scope; clear bulk selection when its search or scope changes.
- Distinguish unavailable metrics from zero, and label sample data explicitly. Use theme tokens and logical spacing classes so light/dark mode and RTL work.

## Shared component details

- Use Base UI composition (`render`) with the existing shadcn wrappers. Selects need label mappings through `items`, and change handlers must account for `null`; toggle groups use array values even for a single choice.
- In drag-select scroll areas, attach selection refs and pointer, keyboard and scroll handlers to the actual viewport. Reference: `src/components/drag-to-select/container-scroll-area.tsx`.
- Base UI collapsible panels unmount their children after closing. Tree expansion and selection state must survive that; animate height with `--collapsible-panel-height` and the starting/ending style attributes. Reference: `src/components/tree/`.
- `react-resizable-panels` v4 interprets numeric sizes as pixels. Pass percentage strings for proportional panel widths, as in `src/modules/file-manager/browser/file-manager-page.tsx`.

## Verification

For code changes, run `pnpm typecheck`, `pnpm build` and `pnpm exec biome check` on changed files. For affected user flows, verify signed-in behavior, reader permissions, light/dark mode, RTL, narrow layouts, keyboard use, and loading/empty/error states. API changes also need request-payload checks against the backend. Report checks that remain unverified.

## Page and content components

- Prefer `PageHeader` from `@/components/page-header` for page titles, subtitles, and actions. It is not required; use a custom header when the screen needs a specialized layout or toolbar.
- When creating a page, use `<name>-page.tsx` for the page layout and render a separate `<Name>Content` from `<name>-content.tsx` inside it.
- Fetch data with `useQuery` or `$api.useQuery`. Do not use `useSuspenseQuery` or route `pendingComponent` for page loading.
- The content component handles loading, error, empty results, empty dataset, and successful data rendering. Keep the page layout mounted while content state changes. Use a content skeleton for loading and `QueryError` with retry for failures.
- Distinguish an empty dataset from a search or filter with no matches. Show the dedicated empty-dataset state only when no data exists without active search or filters; keep the toolbar and filters available for empty results.
- Reference: [campaigns-content.tsx](src/modules/in-app-push/list/campaigns-content.tsx). Paginated lists follow the more specific rules below.

## Paginated list pages

A server-paginated list is a hook, a page, a header and a content component, written in the module. `src/modules/customers/list/` is the reference.

- **`use-<items>.ts`**, one per list:
  - Read the search with `<items>Route.useSearch()` and run `useQuery({ ...<items>Query(search), placeholderData: keepPreviousData })`.
  - `isSettled` is `isSuccess && !isPlaceholderData`. `isEmptyDataset` is settled, `totalCount === 0`, page 1, and no search or filter applied.
  - Once settled and a next page exists, prefetch it in an effect with `queryClient.query(<items>Query({ ...search, page: search.page + 1 })).catch(noop)`.
  - Destructure the query result and return named fields: `{ data, error, isPending, isFetching, refetch, totalCount, totalPages, isEmptyDataset }`. TanStack Query re-renders only for the fields a component reads, so spreading the whole result re-renders on every change.
- **`<items>-page.tsx`**: `Main` with breadcrumbs, `<Items>Header` and `<Items>Content`.
- **`<items>-header.tsx`**: the title and a `role="status"` count line from the hook.
- **`<items>-content.tsx`** handles the states in order:
  1. `isPending`: a skeleton of the content area.
  2. `!data`: `QueryError` from `@/components/query-error` with `title="Couldn't load <items>"`, `error={error}`, `onRetry={() => void refetch()}`, and `isRetrying={isFetching}`. It owns the alert markup and problem message; query state stays in the module.
  3. `isEmptyDataset`: `<items>-empty-state.tsx`, `role="status"`.
  4. Otherwise the table or grid. A search or filter with no matches stays in the table, which keeps the toolbar on screen.

## Conventions

- Import `cn` from `@/lib/utils`.
- Hold a local boolean (a dialog or sheet open, editing, pending, a checkbox) with `useBoolean` from `@/hooks/use-boolean`: `setTrue`, `setFalse` and `toggle` name the action and are stable, so they pass straight to `onClick`, `onClose` and `onOpenChange={x.setValue}`. Generated primitives in `components/ui/` keep their own state.
- Choose dialog state ownership by usage. A dialog used in one place outside a dropdown usually owns its trigger and `useBoolean`. Let the parent own `open` and `onClose` when it needs to coordinate actions or control the dialog externally.
- For dialogs opened from table row dropdowns, use `DataTableRowActions`. Menu items call `openAction("edit")` or `openAction("delete")`; its `dialogs` callback receives `{ action, data, closeAction }` and renders dialogs with the item, `open={action === "edit"}` and `onClose={closeAction}`. It renders dialogs outside the dropdown content so closing the menu keeps them mounted. For dialogs that do live inside dropdown content, use `keepMounted`. Return focus to the menu trigger after closing a dialog.
- Load dialog data only while open, and start each form clean by mounting it only while open, using a form `key` that includes `open`, or clearing local state when it closes. Reference: `src/modules/contacts/lists/`.
- A fixed set of choices (a backend enum shown with labels and icons, select or toggle options) gets one `options.ts` beside the code that uses it: an `as const satisfies` array of `{ value, label, icon }`, typed with the backend enum so a wrong value fails the type check, and one exported object with `all` (the options for the field), `types` (the values, for `z.enum`) and `find(value)` (label and icon for display). Every label, icon and allowed value comes from that file. Reference: `src/modules/contacts/fields/options.ts`.
- A zod schema that several files use, such as a route's search params (`<page>SearchSchema`, its type and its defaults) or a form shared by the new and edit pages, goes in a `schema.ts` file at the level that uses it, not in `queries.ts`. A schema only one form uses stays in that form's file. Reference: `src/modules/contacts/contact/schema.ts`, `src/modules/contacts/form/schema.ts`.
- Files ending in `.gen.ts` are generated and ignored by Biome.