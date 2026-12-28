import type { AiTagSuggestion } from "@workspace/contracts/ai-tagger";
import { and, eq, inArray, lt, sql } from "drizzle-orm";
import { db } from "@/core/db";
import { collectionItems, collections } from "@/modules/collection/schema";
import { filterForDeepestPaths, getSlugPath } from "@/modules/collection/utils";
import { itemTags, tags } from "@/modules/tag/schema";
import { LIMITS } from "./prompt";
import { aiTagResults, aiTagRuns } from "./schema";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

const PALETTE = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
];

/** Same normalization as TagSchema's name transform. */
export const normalizeTagName = (name: string) => name.trim().toLowerCase().replace(/\s+/g, "-");

const pickColor = (name: string) =>
  PALETTE[[...name].reduce((h, c) => h + c.charCodeAt(0), 0) % PALETTE.length];

/**
 * Attaches a suggestion to the item: reuses existing tags/collections, creates
 * new ones within the per-item and per-run caps, and keeps only the deepest
 * collection memberships.
 */
export async function applySuggestion(input: {
  resultId: string;
  runId: string;
  itemId: string;
  suggestion: AiTagSuggestion;
  maxNewTags: number;
  maxNewCollections: number;
}) {
  const { resultId, runId, itemId, suggestion } = input;

  await db.transaction(async (tx) => {
    // --- tags --------------------------------------------------------------
    const tagIds: string[] = [];
    let newTagCount = 0;
    const names = [...new Set(suggestion.tags.map(normalizeTagName).filter(Boolean))].slice(
      0,
      LIMITS.tagsPerItem,
    );

    for (const name of names) {
      await lock(tx, `tag:${name}`);
      const [existing] = await tx.select({ id: tags.id }).from(tags).where(eq(tags.name, name));
      if (existing) {
        tagIds.push(existing.id);
        continue;
      }

      if (newTagCount >= LIMITS.newTagsPerItem) continue;
      if (!(await reserve(tx, runId, "newTags", input.maxNewTags))) continue;

      const [created] = await tx
        .insert(tags)
        .values({ name, color: pickColor(name) })
        .returning({ id: tags.id });
      tagIds.push(created.id);
      newTagCount++;
    }

    // --- collections -------------------------------------------------------
    const chosen = suggestion.collections.length
      ? await tx.select().from(collections).where(inArray(collections.path, suggestion.collections))
      : [];

    if (suggestion.newCollection && chosen.length < LIMITS.collectionsPerItem) {
      const created = await createCollection(
        tx,
        runId,
        input.maxNewCollections,
        suggestion.newCollection,
      );
      if (created) chosen.push(created);
    }

    const current = await tx
      .select({ id: collections.id, path: collections.path })
      .from(collectionItems)
      .innerJoin(collections, eq(collections.id, collectionItems.collectionId))
      .where(eq(collectionItems.itemId, itemId));

    const currentIds = new Set(current.map((c) => c.id));
    const finalIds = new Set(
      filterForDeepestPaths([...current, ...chosen.slice(0, LIMITS.collectionsPerItem)]).map(
        (c) => c.id,
      ),
    );
    const addedCollectionIds = [...finalIds].filter((id) => !currentIds.has(id));
    const removedCollectionIds = [...currentIds].filter((id) => !finalIds.has(id));

    // --- write -------------------------------------------------------------
    const currentTags = await tx
      .select({ id: itemTags.tagId })
      .from(itemTags)
      .where(eq(itemTags.itemId, itemId));
    const currentTagIds = new Set(currentTags.map((t) => t.id));
    const addedTagIds = [...new Set(tagIds)].filter((id) => !currentTagIds.has(id));

    if (addedTagIds.length) {
      await tx.insert(itemTags).values(addedTagIds.map((tagId) => ({ tagId, itemId })));
    }
    if (addedCollectionIds.length) {
      await tx
        .insert(collectionItems)
        .values(addedCollectionIds.map((collectionId) => ({ collectionId, itemId })))
        .onConflictDoNothing();
    }
    if (removedCollectionIds.length) {
      await tx
        .delete(collectionItems)
        .where(
          and(
            eq(collectionItems.itemId, itemId),
            inArray(collectionItems.collectionId, removedCollectionIds),
          ),
        );
    }

    await tx
      .update(aiTagResults)
      .set({
        status: "applied",
        suggestion,
        confidence: suggestion.confidence,
        error: null,
        appliedAt: new Date(),
      })
      .where(eq(aiTagResults.id, resultId));
  });
}

async function createCollection(
  tx: Tx,
  runId: string,
  maxNewCollections: number,
  proposal: NonNullable<AiTagSuggestion["newCollection"]>,
) {
  const parent = proposal.parentPath
    ? (await tx.select().from(collections).where(eq(collections.path, proposal.parentPath)))[0]
    : undefined;

  // An unknown parent path means the model made one up: drop the proposal.
  if (proposal.parentPath && !parent) return undefined;

  const level = (parent?.level ?? 0) + 1;
  if (level > LIMITS.maxCollectionLevel) return undefined;

  const { slug, path: label } = getSlugPath(proposal.label);
  if (!label) return undefined;
  const path = parent ? `${parent.path}.${label}` : label;

  await lock(tx, `collection:${path}`);
  const [existing] = await tx.select().from(collections).where(eq(collections.path, path));
  if (existing) return existing;

  if (!(await reserve(tx, runId, "newCollections", maxNewCollections))) return undefined;

  const [row] = await tx
    .insert(collections)
    .values({
      label: proposal.label.trim(),
      color: pickColor(path),
      path,
      slug,
      level,
      parentId: parent?.id ?? null,
    })
    .returning();

  return row;
}

/** Atomically takes one slot of a per-run cap. False when the cap is used up. */
async function reserve(tx: Tx, runId: string, field: "newTags" | "newCollections", max: number) {
  const column = aiTagRuns[field];
  const [row] = await tx
    .update(aiTagRuns)
    .set({ [field]: sql`${column} + 1` })
    .where(and(eq(aiTagRuns.id, runId), lt(column, max)))
    .returning({ id: aiTagRuns.id });
  return row !== undefined;
}

/** Serializes concurrent workers creating the same tag name or collection path. */
async function lock(tx: Tx, key: string) {
  await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${key}))`);
}
