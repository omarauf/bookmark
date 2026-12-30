# AGENTS.md

Coding agent guidelines for this repository.


## 🧠 Core Idea

Core Idea: Personal Knowledge Graph
This project is a personal knowledge graph — not just a bookmark manager. The central concept is:
1. Everything is an Item — a polymorphic entity that can be a social media post or a creator profile, sourced from Instagram, TikTok, or Twitter. Each item carries platform-specific metadata via a discriminated union schema.
2. Items are connected via Relations — typed directed edges (created_by, tagged, mentions, quoted, related) that form a graph. For example, a post item is linked to its creator profile via created_by, and tagged profiles carry x/y coordinates for positioning within photos.
3. Organization through Collections & Tags — Collections form hierarchical trees (PostgreSQL ltree), while Tags provide flat cross-cutting labels. Both attach to Items.
4. A "Post" is an assembled view — when you query a post, it resolves the item + its creator (via created_by relation) + tagged profiles (via tagged relation) + media attachments + collection memberships into a single rich object.
5. Data flows in via imports — raw platform exports are parsed, normalized into items+relations+media, and processed through async download jobs that fetch media to S3.
Additionally there's a separate Link system for traditional URL bookmarks with OpenGraph previews, and a File Manager for general-purpose file storage — but the knowledge graph (Items + Relations) is the architectural heart of the project.

## Project Overview

> Personal project with one developer and one user. There is no team, no reviewers, and no release process.

pnpm workspaces + Turborepo monorepo. If a project has its own `AGENTS.md`, read it before changing files there.

| Area | Location | Responsibility |
| --- | --- | --- |
| Web | [apps/web/](apps/web/AGENTS.md) | React frontend: TanStack Router, Vite, shadcn/ui, TailwindCSS v4 |
| Server | apps/server/ | Backend API and background jobs: Hono, oRPC, Bun, Drizzle ORM, PostgreSQL |
| Extension | apps/extension/ | Browser extension that scrapes platforms from the side panel |
| Mobile | [apps/mobile/](apps/mobile/AGENTS.md) | Expo / React Native app. iOS only; Android is nice to have, not a priority |
| Contracts | [packages/contracts/](packages/contracts/ARCHITECTURE.md) | Shared Zod schemas and TypeScript types |
| Core | packages/core/ | Shared utilities |

## A small glossary

Graph core
- **Item**: polymorphic node. `externalId + platform + kind + metadata`. Persisted form adds `tagIds`, `collectionIds`, `favorite`, `rate`, `note`.
- **Platform** / **Kind**: platforms `instagram, tiktok, twitter, chrome, imdb, mal, youtube`; kinds `post, profile, link, movie, tv, anime, video`.
- **ItemMetadata**: discriminated union on `platform`, then `kind`. Platform-specific fields live here, never on Item root.
- **Relation**: typed directed edge `fromItemId -> toItemId`. Types: `created_by, tagged, mentions, quoted, related`. `tagged` carries `x/y` photo coordinates.
- **Media**: file attached to an `itemId` via S3 `key`. Raw `type: image|video|gif`; assembled view uses `NormalizedMedia` (image/video + dimensions, video adds `thumbnail/duration`).

Organization
- **Collection**: hierarchical tree (`parentId, path, level`), attached to Items by id.
- **Tag**: flat label, name normalized to lowercase-dashed, attached to Items by id.

Assembled views
- **Post**: read-model joining item + `creator` (Profile) + `media[]` + `collections` + `tags` + `taggedItems` (with `x/y`) + optional `quoteItem`.
- **Profile**: `kind: profile` with `username, name, avatar, verified, postCount/tagCount`.
- **Link**: `chrome` bookmark (OpenGraph preview) plus `FolderTree`.

Ingest pipeline
- **Raw**: unmodified platform export types (`instagram.ts, tiktok.ts, twitter.ts`).
- **PlatformHandler**: per-platform `validate(data)` (valid/invalid counts) + `parse(data)` (raw -> ScrapePayload).
- **Scrape / ScrapePayload**: Scrape is the upload record (`filename, platform, validPost/invalidPost`). Payload is the normalized batch: `items + relations + downloadTasks + invalidItems`.

Background jobs
- **Job**: async work unit. Types: `scrape_upload, scrape_process, download_media, *_discover, *_fetch, youtube_download, ai_tag_item`. Status: `pending, processing, retrying, completed, failed, cancelled`.
- **JobLog**: `debug|info|warn|error` line scoped to a `jobId`.
- **AiTagRun / AiTagResult**: an AI tagging request (filter + model + caps) and its per-item outcome. Cancelling a run stops its pending items and keeps applied tags. One `ai_tag_item` job per result.

Storage
- **File Manager**: generic S3 storage outside the graph. `Folder/FolderTree` + `File` (`s3Key, folderId, mimeType`); `BrowseItem` is either.

## Accessibility

This project is for personal use only. Do not add accessibility-specific attributes or features unless explicitly requested.

- Avoid ARIA attributes such as `aria-label`, `aria-current`, `aria-describedby`, and `aria-live`.
- Do not add accessibility-specific code solely to satisfy accessibility guidelines.
- Prioritize simplicity, readability, and minimal code.

## Working style

> An idiot admires complexity; a genius admires simplicity.

- Use the simplest approach that fully solves the task, with the smallest set of high-quality changes. Reuse existing libraries and patterns. Add abstractions or dependencies only for a concrete need.
- Think a new idea through before committing to it. Question the proposal and your own assumptions, and suggest a simpler or better approach if one exists. Ask when the goal or constraints are unclear.
- Questions ask for answers. If the request is exploratory, explain and offer a change before editing.
- For non-trivial UI or layout changes, show a few static mockups in a wide desktop frame and wait for a selection before modifying real components. Follow the existing theme, spacing, and components, in both light and dark mode. Prefer dense, clean layouts with minimal copy.

## Working across projects

- When a contract in `packages/contracts` changes, check every consumer: server, web, extension, and mobile where applicable.
- Run focused checks for the changed behavior. Report what ran, what failed, and what remains unverified. Documentation-only changes need no checks beyond links and the diff.
- Update existing guidance when the behavior it describes changes.

## Comments

Use clear code and meaningful names so code explains itself. Comment only to explain why: non-obvious logic, constraints, business rules, or workarounds. Skip comments that restate the implementation.

## Git

- Work and commit directly on `main`. Do not create a branch or worktree unless explicitly asked.
- Commit or push only when asked. A request to commit is not a request to push.
- Do not open or suggest a PR. Changes do not need to be split into PRs.
- Commit messages are conventional commits in plain language that say what changed, for example `feat(web): filter posts by creator`. Scopes: `web`, `server`, `extension`, `mobile`, `contracts`, `core`, or a feature name such as `scrapes`.

If a PR is explicitly requested:

- Use one PR for the whole request, with a title in the commit message format.
- Keep the body concise: the problem in one or two sentences, how the change fixes it, and what was verified or left unverified.
- Call out anything hard to reverse, such as a data migration or destructive schema change, and what reverting would take.
