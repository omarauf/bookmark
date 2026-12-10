import type { Job } from "@workspace/contracts/job";
import { JobPayloadSchemas } from "@workspace/contracts/job";
import z from "zod";
import { fetchImdbItem, saveImdbItem } from "@/modules/imdb/service";
import { delay } from "@/utils/delay";
import { log, updateJobProgress } from "../../service";

export async function processImdbFetch(job: Job) {
  const parseResult = JobPayloadSchemas.imdbFetch.safeParse(job.payload);
  if (!parseResult.success) {
    const error = z.prettifyError(parseResult.error);
    throw new Error(`Invalid job payload: ${error}`);
  }

  const { imdbId, linkId } = parseResult.data;

  await log(job.id, "info", "Fetching IMDb details", { imdbId, linkId });
  await updateJobProgress(job.id, 10);

  const item = await fetchImdbItem(imdbId);
  if (!item) throw new Error(`No movie or TV series found for ${imdbId}`);

  await updateJobProgress(job.id, 50);

  const saved = await saveImdbItem(item, linkId);
  await log(job.id, "info", saved ? "Item imported" : "Title already in library", {
    imdbId,
    title: item.caption,
    type: item.kind,
  });
  await updateJobProgress(job.id, 100);

  // Small delay to avoid OMDB rate limits when multiple workers run concurrently
  await delay(500);
}
