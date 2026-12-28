import { chat } from "@tanstack/ai";
import { createOpenaiChat } from "@tanstack/ai-openai";
import { AiTagSuggestionSchema } from "@workspace/contracts/ai-tagger";
import type { Job } from "@workspace/contracts/job";
import { JobPayloadSchemas } from "@workspace/contracts/job";
import { eq, sql } from "drizzle-orm";
import z from "zod";
import { env } from "@/config/env";
import { db } from "@/core/db";
import { applySuggestion } from "@/modules/ai-tagger/apply";
import { collectItemImages } from "@/modules/ai-tagger/media";
import { estimateCost } from "@/modules/ai-tagger/pricing";
import { buildItemPrompt, buildSystemPrompt } from "@/modules/ai-tagger/prompt";
import { aiTagResults } from "@/modules/ai-tagger/schema";
import { collections } from "@/modules/collection/schema";
import { tags } from "@/modules/tag/schema";
import { log } from "../../service";

/** Tags one item of an AI tagging run: gathers text and images, asks the model, applies the answer. */
export async function processAiTagItem(job: Job) {
  const parsed = JobPayloadSchemas.aiTagItem.safeParse(job.payload);
  if (!parsed.success) throw new Error(`Invalid job payload: ${z.prettifyError(parsed.error)}`);

  const result = await db.query.aiTagResults.findFirst({
    where: (r, { eq }) => eq(r.id, parsed.data.resultId),
    with: { run: true },
  });

  // Cancelled or already finished: nothing to do.
  if (!result || result.status !== "pending") return;

  try {
    if (!env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is not set");

    const item = await db.query.items.findFirst({
      where: (i, { eq }) => eq(i.id, result.itemId),
      with: {
        media: true,
        outgoing: { with: { toItem: true } },
        tags: { with: { tag: { columns: { name: true } } } },
        collections: { with: { collection: { columns: { path: true } } } },
      },
    });
    if (!item) throw new Error(`Item ${result.itemId} not found`);

    const [allTags, allCollections, images] = await Promise.all([
      db.select({ name: tags.name }).from(tags).orderBy(tags.name),
      db.select({ path: collections.path, label: collections.label }).from(collections),
      collectItemImages(item.media),
    ]);

    const { model, instructions, maxNewTags, maxNewCollections } = result.run.settings;

    const suggestion = await chat({
      adapter: createOpenaiChat(model, env.OPENAI_API_KEY),
      systemPrompts: [
        buildSystemPrompt({
          tagNames: allTags.map((t) => t.name),
          collections: allCollections,
          instructions,
        }),
      ],
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              content: buildItemPrompt(
                item,
                images.map((i) => i.label),
              ),
            },
            ...images.map((image) => ({
              type: "image" as const,
              source: { type: "data" as const, value: image.base64, mimeType: "image/jpeg" },
              metadata: { detail: "low" as const },
            })),
          ],
        },
      ],
      outputSchema: AiTagSuggestionSchema,
      threadId: result.id,
      // Tagging is classification, not puzzle solving: keep reasoning cheap.
      reasoning: "low",
      middleware: [
        {
          name: "record-usage",
          // Saved per call, so failed attempts that were still billed count too.
          onUsage: async (_ctx, usage) => {
            await db
              .update(aiTagResults)
              .set({
                inputTokens: sql`${aiTagResults.inputTokens} + ${usage.promptTokens}`,
                outputTokens: sql`${aiTagResults.outputTokens} + ${usage.completionTokens}`,
                cost: sql`${aiTagResults.cost} + ${estimateCost(model, usage)}`,
              })
              .where(eq(aiTagResults.id, result.id));
          },
        },
      ],
    });

    await applySuggestion({
      resultId: result.id,
      runId: result.runId,
      itemId: item.id,
      suggestion,
      maxNewTags,
      maxNewCollections,
    });

    await log(job.id, "info", "Tagged item", {
      itemId: item.id,
      images: images.length,
      suggestion,
    });
  } catch (error) {
    // Only mark the result failed once the job has no retries left.
    if (job.attemptCount + 1 >= job.maxAttempts) {
      const message = error instanceof Error ? error.message : String(error);
      await db
        .update(aiTagResults)
        .set({ status: "failed", error: message })
        .where(eq(aiTagResults.id, result.id));
    }
    throw error;
  }
}
