import type { AiTagSuggestion } from "@workspace/contracts/ai-tagger";
import { and, eq, inArray, lt, notExists, sql } from "drizzle-orm";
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
 * new ones within the per-item and per-run caps, keeps only the deepest collection
 * memberships, and records every change on the result row so the run can be undone.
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
    const createdTagIds: string[] = [];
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

      if (createdTagIds.length >= LIMITS.newTagsPerItem) continue;
      if (!(await reserve(tx, runId, "newTags", input.maxNewTags))) continue;

      const [created] = await tx
        .insert(tags)
        .values({ name, color: pickColor(name) })
        .returning({ id: tags.id });
      tagIds.push(created.id);
      createdTagIds.push(created.id);
    }

    // --- collections -------------------------------------------------------
    const chosen = suggestion.collections.length
      ? await tx.select().from(collections).where(inArray(collections.path, suggestion.collections))
      : [];
    const createdCollectionIds: string[] = [];

    if (suggestion.newCollection && chosen.length < LIMITS.collectionsPerItem) {
      const created = await createCollection(
        tx,
        runId,
        input.maxNewCollections,
        suggestion.newCollection,
      );
      if (created) {
        chosen.push(created.row);
        if (created.isNew) createdCollectionIds.push(created.row.id);
      }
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
        addedTagIds,
        createdTagIds,
        addedCollectionIds,
        createdCollectionIds,
        removedCollectionIds,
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
  if (existing) return { row: existing, isNew: false };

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

  return { row, isNew: true };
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

/**
 * Reverts every applied result of a run: detaches what was added, restores
 * replaced ancestor memberships, and deletes tags/collections the run created
 * once nothing else uses them. Pending results are marked undone so their jobs skip.
 */
export async function undoRun(runId: string) {
  return db.transaction(async (tx) => {
    const results = await tx
      .select()
      .from(aiTagResults)
      .where(
        and(eq(aiTagResults.runId, runId), inArray(aiTagResults.status, ["applied", "pending"])),
      );

    for (const r of results) {
      if (r.addedTagIds.length) {
        await tx
          .delete(itemTags)
          .where(and(eq(itemTags.itemId, r.itemId), inArray(itemTags.tagId, r.addedTagIds)));
      }
      if (r.addedCollectionIds.length) {
        await tx
          .delete(collectionItems)
          .where(
            and(
              eq(collectionItems.itemId, r.itemId),
              inArray(collectionItems.collectionId, r.addedCollectionIds),
            ),
          );
      }
      if (r.removedCollectionIds.length) {
        await tx
          .insert(collectionItems)
          .values(
            r.removedCollectionIds.map((collectionId) => ({ collectionId, itemId: r.itemId })),
          )
          .onConflictDoNothing();
      }
    }

    const createdTagIds = results.flatMap((r) => r.createdTagIds);
    if (createdTagIds.length) {
      await tx
        .delete(tags)
        .where(
          and(
            inArray(tags.id, createdTagIds),
            notExists(tx.select().from(itemTags).where(eq(itemTags.tagId, tags.id))),
          ),
        );
    }

    // Children first, so a created parent can go once its created child is gone.
    const createdCollectionIds = results.flatMap((r) => r.createdCollectionIds);
    const created = createdCollectionIds.length
      ? await tx.select().from(collections).where(inArray(collections.id, createdCollectionIds))
      : [];
    for (const c of created.toSorted((a, b) => b.level - a.level)) {
      const [used] = await tx
        .select({ one: sql`1` })
        .from(collectionItems)
        .where(eq(collectionItems.collectionId, c.id))
        .limit(1);
      const [child] = await tx
        .select({ one: sql`1` })
        .from(collections)
        .where(eq(collections.parentId, c.id))
        .limit(1);
      if (!used && !child) await tx.delete(collections).where(eq(collections.id, c.id));
    }

    if (results.length) {
      await tx
        .update(aiTagResults)
        .set({ status: "undone" })
        .where(
          inArray(
            aiTagResults.id,
            results.map((r) => r.id),
          ),
        );
    }
    await tx.update(aiTagRuns).set({ undoneAt: new Date() }).where(eq(aiTagRuns.id, runId));

    return results.length;
  });
}
