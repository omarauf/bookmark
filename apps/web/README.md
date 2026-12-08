# TanStack Router + shadcn/ui

This is a template for a new TanStack Router project with React, TypeScript, and shadcn/ui.

## Development and deployment

Run `pnpm dev` to start Vite on port 3000. Run `pnpm build` to generate the
static app in `dist/`, and `pnpm preview` to preview the production build.

The app renders in the browser. File-based routes live in `src/routes/` and the
Vite router plugin generates `src/routeTree.gen.ts`. Run `pnpm generate-routes`
to regenerate routes without starting Vite.

Configure the production host to serve `index.html` for application routes such
as `/401`, so direct navigation and page refreshes work.

## Query data

Each router creates one QueryClient through `src/integrations/query-client.tsx`.
The same client is available to route loaders as `context.queryClient` and to
components and Query devtools through QueryClientProvider. Queries stay fresh
for one minute by default; individual queries can override `staleTime`.

Use shared `queryOptions` in a route loader and its component. Loaders can call
`context.queryClient.query(options)` to load data before rendering, and components
can read the same cache with `useSuspenseQuery(options)`.

See TanStack Router's [external data loading guide](https://tanstack.com/router/latest/docs/framework/react/guide/external-data-loading).

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```

## Code quality

Use Biome for linting, formatting, and import organization:

```bash
pnpm lint        # Check lint rules
pnpm format      # Format files in place
pnpm check       # Check lint rules, formatting, and imports
pnpm typecheck   # Check TypeScript types
```

Run `pnpm exec biome check --write .` to apply formatting, import organization,
and safe lint fixes. Generated routes, ignored build output, and the pnpm lockfile
are excluded.