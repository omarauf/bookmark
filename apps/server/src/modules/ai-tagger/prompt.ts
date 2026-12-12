import type { CollectionEntity } from "@/modules/collection/schema";
import type { ItemEntity } from "@/modules/item/schema";
import type { RelationEntity } from "@/modules/relation/schema";

export const LIMITS = {
  tagsPerItem: 5,
  newTagsPerItem: 2,
  collectionsPerItem: 3,
  maxCollectionLevel: 3,
};

/** Rules plus the whole current taxonomy. Identical for every item, so OpenAI caches it. */
export function buildSystemPrompt(input: {
  tagNames: string[];
  collections: Pick<CollectionEntity, "path" | "label">[];
  instructions?: string;
}) {
  const tree = input.collections
    .toSorted((a, b) => a.path.localeCompare(b.path))
    .map((c) => `${c.path} (${c.label})`)
    .join("\n");

  return `You organize a personal knowledge graph of saved social media posts, videos and links.
For the item you are given, choose tags and collections.

Rules:
- Tags are short topic labels, lowercase, words joined by dashes (e.g. "street-food").
- Prefer existing tags. Only invent a tag when no existing one fits, at most ${LIMITS.newTagsPerItem} new per item.
- Return 1 to ${LIMITS.tagsPerItem} tags. Fewer, precise tags beat many vague ones. No tags for the platform name, "video" or "post".
- Collections are a tree, written as dot separated paths. Return up to ${LIMITS.collectionsPerItem} existing collection paths, most specific first.
- Prefer the deepest existing collection that fits. Only propose a newCollection when nothing fits at all.
- A newCollection goes under an existing parentPath (or null for top level). Keep the tree shallow: the new collection's depth must be ${LIMITS.maxCollectionLevel} or less.
- confidence is 0 to 1. reason is one short sentence.
${input.instructions ? `\nExtra instructions from the owner:\n${input.instructions}\n` : ""}
Existing tags:
${input.tagNames.join(", ") || "(none yet)"}

Existing collections:
${tree || "(none yet)"}`;
}

type ItemForPrompt = ItemEntity & {
  outgoing: (RelationEntity & { toItem: ItemEntity })[];
  tags: { tag: { name: string } }[];
  collections: { collection: Pick<CollectionEntity, "path"> }[];
};

/** Everything we know about one item, as plain text. */
export function buildItemPrompt(item: ItemForPrompt, imageLabels: string[]) {
  const related = (type: RelationEntity["relationType"]) =>
    item.outgoing.filter((r) => r.relationType === type).map((r) => describeProfile(r.toItem));

  const creator = related("created_by")[0];
  const tagged = related("tagged");
  const mentions = related("mentions");
  const quoted = item.outgoing.find((r) => r.relationType === "quoted")?.toItem;

  const lines = [
    `Platform: ${item.platform}`,
    `Kind: ${item.kind}`,
    item.caption && `Caption: ${truncate(item.caption, 2000)}`,
    creator && `Creator: ${creator}`,
    tagged.length > 0 && `Tagged: ${tagged.join("; ")}`,
    mentions.length > 0 && `Mentions: ${mentions.join("; ")}`,
    quoted && `Quoted post: ${truncate(quoted.caption ?? "", 500)}`,
    `Metadata: ${JSON.stringify(compactMetadata(item.metadata))}`,
    item.note && `Owner note: ${item.note}`,
    `Current tags: ${item.tags.map((t) => t.tag.name).join(", ") || "none"}`,
    `Current collections: ${item.collections.map((c) => c.collection.path).join(", ") || "none"}`,
    imageLabels.length > 0
      ? `Attached images, in order: ${imageLabels.join(", ")}`
      : "No images available, decide from text only.",
  ];

  return lines.filter(Boolean).join("\n");
}

function describeProfile(item: ItemEntity) {
  const m = item.metadata as Record<string, unknown>;
  return [m.username && `@${m.username}`, m.name, m.bio && truncate(String(m.bio), 200)]
    .filter(Boolean)
    .join(" | ");
}

/** Keeps the metadata that carries meaning (titles, hashtags, music, genres) and drops ids, urls and noise. */
function compactMetadata(value: unknown, depth = 0): unknown {
  if (depth > 3) return undefined;
  if (typeof value === "string") return value.startsWith("http") ? undefined : truncate(value, 300);
  if (Array.isArray(value)) {
    return value
      .slice(0, 15)
      .map((v) => compactMetadata(v, depth + 1))
      .filter((v) => v !== undefined);
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value)
      .filter(
        ([k]) => !/(^id$|Id$|url|Url|key|thumbnail|avatar|image|width|height|placeholder)/.test(k),
      )
      .map(([k, v]) => [k, compactMetadata(v, depth + 1)] as const)
      .filter(([, v]) => v !== undefined && v !== null && v !== "");
    return entries.length > 0 ? Object.fromEntries(entries) : undefined;
  }
  return value ?? undefined;
}

function truncate(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max)}...` : text;
}
