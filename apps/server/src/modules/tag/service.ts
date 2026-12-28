import { eq, sql } from "drizzle-orm";
import type { Tx } from "@/core/db";
import { itemTags } from "./schema";

/** Attaches every item of one tag to another, skipping items that already have it. */
export async function moveTagItems(tx: Tx, fromId: string, toId: string) {
  await tx
    .insert(itemTags)
    .select(
      tx
        .select({
          tagId: sql<string>`${toId}::uuid`.as("tag_id"),
          itemId: itemTags.itemId,
          createdAt: itemTags.createdAt,
        })
        .from(itemTags)
        .where(eq(itemTags.tagId, fromId)),
    )
    .onConflictDoNothing();
}
