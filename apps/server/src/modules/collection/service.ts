import { and, arrayContained, arrayContains, eq, inArray, ne, notInArray, sql } from "drizzle-orm";
import { db, type Tx } from "@/core/db";
import { collectionItems, collections } from "./schema";

/**
 * Checks whether a given path is inside another path's subtree
 * using PostgreSQL ltree operator `<@`.
 *
 * `<@` means:
 *   left_path is descendant of OR equal to right_path
 *
 * This uses database-level hierarchical comparison,
 * not string prefix logic.
 *
 * --------------------------------------------------
 * Example Collection Tree (Vehicles)
 * --------------------------------------------------
 *
 * vehicles
 * ├── vehicles.suv
 * │   ├── vehicles.suv.bmw
 * │   │   └── vehicles.suv.bmw.x5
 * │   └── vehicles.suv.audi
 * └── vehicles.sedan
 *
 * --------------------------------------------------
 * Examples
 * --------------------------------------------------
 *
 * existing.path = "vehicles.suv"
 *
 * isDescendantPath("vehicles.suv.bmw", "vehicles.suv")
 * → true   (bmw is inside suv)
 *
 * isDescendantPath("vehicles.suv.bmw.x5", "vehicles.suv")
 * → true   (x5 is deep inside suv)
 *
 * isDescendantPath("vehicles.suv", "vehicles.suv")
 * → true   (equal path is considered inside subtree)
 *
 * isDescendantPath("vehicles.sedan", "vehicles.suv")
 * → false  (different branch)
 *
 * isDescendantPath("property.residential", "vehicles")
 * → false  (different root)
 *
 * --------------------------------------------------
 * Use Case in Update Logic
 * --------------------------------------------------
 *
 * Prevent moving a collection under its own subtree:
 *
 * if (await isDescendantPath(parent.path, existing.path)) {
 *   throw errors.BAD_REQUEST();
 * }
 *
 * @param descendantPath - The candidate descendant path
 * @param ancestorPath - The candidate ancestor path
 * @returns true if descendantPath is inside ancestorPath subtree
 */
export async function isDescendantPath(
  descendantPath: string,
  ancestorPath: string,
): Promise<boolean> {
  const isInSubtree = await db
    .select({ ok: sql<number>`1` })
    .from(collections)
    .where(
      and(eq(collections.path, descendantPath), arrayContained(collections.path, ancestorPath)),
    )
    .limit(1);

  return isInSubtree.length > 0;
}

/**
 * Moves every item of a childless collection to another one, keeping only each
 * item's deepest memberships: items already in the target's subtree are skipped,
 * and memberships in the target's ancestors are dropped.
 */
export async function moveCollectionItems(
  tx: Tx,
  fromId: string,
  target: { id: string; path: string },
) {
  const sourceItems = tx
    .select({ itemId: collectionItems.itemId })
    .from(collectionItems)
    .where(eq(collectionItems.collectionId, fromId));

  // The source can itself be inside the target, so it doesn't count as "already there".
  const alreadyInTarget = tx
    .select({ itemId: collectionItems.itemId })
    .from(collectionItems)
    .innerJoin(collections, eq(collections.id, collectionItems.collectionId))
    .where(and(arrayContained(collections.path, target.path), ne(collections.id, fromId)));

  const targetAncestors = tx
    .select({ id: collections.id })
    .from(collections)
    .where(and(arrayContains(collections.path, target.path), ne(collections.id, target.id)));

  await tx.insert(collectionItems).select(
    tx
      .select({
        collectionId: sql<string>`${target.id}::uuid`.as("collection_id"),
        itemId: collectionItems.itemId,
        createdAt: collectionItems.createdAt,
      })
      .from(collectionItems)
      .where(
        and(
          eq(collectionItems.collectionId, fromId),
          notInArray(collectionItems.itemId, alreadyInTarget),
        ),
      ),
  );

  await tx
    .delete(collectionItems)
    .where(
      and(
        inArray(collectionItems.itemId, sourceItems),
        inArray(collectionItems.collectionId, targetAncestors),
      ),
    );
}

export function normalizePath(path: string) {
  return path.replaceAll("/", ".").toLowerCase();
}

export function normalizePathSafe(path?: string) {
  if (!path) return undefined;
  return normalizePath(path);
}
