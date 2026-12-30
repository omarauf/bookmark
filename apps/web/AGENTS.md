# Web

React 19 frontend: TanStack Start (Router, Query, Form, Table), Vite, Tailwind v4 and shadcn on Base UI. Scripts live in `package.json`; the dev server runs on port 7001. Repo-wide rules, including no accessibility-specific code, are in the [root guide](../../AGENTS.md).

## Where code goes

| Folder | Holds |
| --- | --- |
| `src/routes/` | File-based routes. A route file declares the path, `head`, `validateSearch` and guards, then renders a page from `modules/`. `src/routeTree.gen.ts` is generated; never edit it. |
| `src/modules/<feature>/` | One product feature (post, collections, imdb, jobs…): its pages, components and query hooks. |
| `src/layout/` | App shell: page wrapper (`main/`), sidebar and nav items (`sidebar/`), command menu (`search/`). |
| `src/preferences/` | UI choices stored in the browser: theme, style, sidebar, direction. |
| `src/integrations/` | oRPC client (`orpc/`), Better Auth client and session (`auth/`), TanStack Query provider. |
| `src/components/ui/` | shadcn-generated primitives. Add them with the shadcn CLI and keep edits minimal. |
| `src/components/form/` | TanStack Form field bindings. |
| `src/components/` | Other components shared by several modules. |
| `src/api/static-file.ts` | `staticFile(key)` turns an S3 key into a URL. Use it for all stored media. |
| `src/config/`, `src/hooks/`, `src/lib/`, `src/utils/` | Validated env, shared hooks, shared utilities. |

Imports flow one way: `routes → modules → layout, preferences → components → integrations, api, hooks, lib, utils, config`. Prefer moving code that several modules need into a shared layer. `modules/common` and `modules/creator` hold shared item UI that other modules may import.

Inside a module, screens go in folders such as `list/` or `detail/`, next to `dialogs/`, `filter/`, `hooks/` and `components/`. Follow the layout of the module being changed.

## Backend API

- Call the backend through `orpc` from `@/integrations/orpc`. Types come from the server router, and request/response schemas from `@workspace/contracts`; do not redeclare them.
- Fetch with `useQuery(orpc.x.list.queryOptions({ input }))` or `useInfiniteQuery(orpc.x.list.infiniteOptions(...))` in the content component or a module hook. Routes do not use loaders. Do not use `useSuspenseQuery` for page data.
- Mutate with `useMutation(orpc.x.update.mutationOptions({ onSuccess, onError }))`. On success, invalidate every affected query with `orpc.x.list.key()`; on failure, show `toast.error(error.message)`. `getError` in `@/utils/error` also formats Zod validation errors.
- Avoid a request per row or card. Add a server filter or a batch procedure instead.
- Auth is a Better Auth cookie session. The root route loads `session` into router context and `/_authenticated` redirects to `/sign-in` without one. Read the user with `useAuthenticatedUser()` from `@/integrations/auth`.
- Code can run on the server during SSR. `/_authenticated` uses `ssr: "data-only"`, so its components render only in the browser, but its `beforeLoad` also runs on the server.

## Pages and lists

- `<name>-page.tsx` holds the layout: `Main` from `@/layout/main` with breadcrumbs, then the filter and a separate `<Name>Content` from `<name>-content.tsx`. Use `layout="fixed"` when the content scrolls inside the page.
- The content component handles states in order: `isPending` shows a skeleton, `!data` shows `QueryError` with retry, then empty, then data. Keep the page layout and filters mounted throughout.
- `EmptyContent` tells an empty dataset apart from filters with no matches, and offers a reset for the latter.
- Keep filters, sort and pagination in the URL. Validate them with the contract schema, for example `validateSearch: ImdbSchemas.list.request`.
- Card feeds use infinite queries with `InfiniteScroll`. Reference: `src/modules/imdb/`.
- Tables use server pagination with `useDataTable`, `DataTable` and `DataTableToolbar`, plus a `use-<items>.ts` hook that keeps previous data and prefetches the next page. Reference: `src/modules/scrapes/list/`.

## Forms and dialogs

- Build forms with `useAppForm` from `@/components/form`, validated by the contract's request schema. Reference: `src/modules/tags/dialogs/update.tsx`.
- Hold a local boolean such as an open dialog with `useBoolean` from `@/hooks/use-boolean`.
- Start each form clean by resetting it on open or mounting it only while open.
- Confirm destructive actions with `ConfirmDialog` or an `AlertDialog` that says what will be deleted.

## Components and styling

- Compose Base UI with `render`, not Radix's `asChild`.
- Import `cn` from `@/lib/utils`. Use theme tokens and logical spacing classes (`ms-`, `pe-`) so light/dark mode and RTL work.
- Use Zustand only for client state shared across distant components, such as layout or selection. Server data stays in TanStack Query.

## Verification

- Run `pnpm check-types` and `pnpm exec biome check <changed files>` in `apps/web`. There are no tests yet.
- Web types read the server's generated declarations. After a server router change, or when `orpc` types look stale, run `pnpm --filter server check-types` first.
- Biome reports whole-file format errors on files checked out with CRLF line endings on Windows. Ignore those; do not reformat unrelated files.
- For UI changes, check the affected flow in light and dark mode, including loading, empty and error states.
