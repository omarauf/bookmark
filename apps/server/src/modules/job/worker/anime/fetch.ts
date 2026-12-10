import type { Job } from "@workspace/contracts/job";
import { JobPayloadSchemas } from "@workspace/contracts/job";
import z from "zod";
import { fetchAnimeItem, saveAnimeItem } from "@/modules/anime/service";
import { delay } from "@/utils/delay";
import { log, updateJobProgress } from "../../service";

export async function processAnimeFetch(job: Job) {
  const parseResult = JobPayloadSchemas.animeFetch.safeParse(job.payload);
  if (!parseResult.success) {
    const error = z.prettifyError(parseResult.error);
    throw new Error(`Invalid job payload: ${error}`);
  }

  const { animeId, linkId } = parseResult.data;

  await log(job.id, "info", "Fetching MyAnimeList details", { animeId, linkId });
  await updateJobProgress(job.id, 10);

  const fetched = await fetchAnimeItem(animeId);
  if (!fetched) throw new Error(`Anime ${animeId} is unavailable on MyAnimeList`);

  await updateJobProgress(job.id, 50);

  const saved = await saveAnimeItem(fetched.item, linkId);
  await log(job.id, "info", saved ? "Item imported" : "Anime already in library", {
    animeId,
    title: fetched.item.caption,
    type: fetched.mediaType,
  });
  await updateJobProgress(job.id, 100);

  await delay(500);
}
