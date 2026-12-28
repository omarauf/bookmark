import type { AiTagFilter } from "@workspace/contracts/ai-tagger";
import { and, eq, exists, gte, inArray, isNull, lt, notExists, type SQL } from "drizzle-orm";
import { parseDateWithFlexibleTZ } from "@/core/date";
import { db } from "@/core/db";
import { collectionItems } from "@/modules/collection/schema";
import { items } from "@/modules/item/schema";
import { itemTags } from "@/modules/tag/schema";
import { aiTagResults } from "./schema";

/** WHERE clause for the items a run would pick. */
export function buildWhere(filter: AiTagFilter) {
  const clauses: (SQL | undefined)[] = [isNull(items.deletedAt), inArray(items.kind, filter.kinds)];

  if (filter.platforms?.length) clauses.push(inArray(items.platform, filter.platforms));

  if (filter.collectionIds?.length) {
    clauses.push(
      exists(
        db
          .select()
          .from(collectionItems)
          .where(
            and(
              eq(collectionItems.itemId, items.id),
              inArray(collectionItems.collectionId, filter.collectionIds),
            ),
          ),
      ),
    );
  }

  if (filter.tagIds?.length) {
    clauses.push(
      exists(
        db
          .select()
          .from(itemTags)
          .where(and(eq(itemTags.itemId, items.id), inArray(itemTags.tagId, filter.tagIds))),
      ),
    );
  }

  if (filter.untaggedOnly) {
    clauses.push(notExists(db.select().from(itemTags).where(eq(itemTags.itemId, items.id))));
  }

  if (filter.skipAiTagged) {
    // Pending results count too, so two overlapping runs don't pick the same item.
    clauses.push(
      notExists(
        db
          .select()
          .from(aiTagResults)
          .where(
            and(
              eq(aiTagResults.itemId, items.id),
              inArray(aiTagResults.status, ["pending", "applied"]),
            ),
          ),
      ),
    );
  }

  if (filter.from) clauses.push(gte(items.publishedAt, parseDateWithFlexibleTZ(filter.from)));
  if (filter.to) {
    const end = parseDateWithFlexibleTZ(filter.to);
    end.setUTCDate(end.getUTCDate() + 1);
    clauses.push(lt(items.publishedAt, end));
  }

  return and(...clauses);
}
