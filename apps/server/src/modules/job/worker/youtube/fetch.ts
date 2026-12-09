import type { Job } from "@workspace/contracts/job";
import { JobPayloadSchemas } from "@workspace/contracts/job";
import z from "zod";
import { fetchYoutubeItem, saveYoutubeItem } from "@/modules/youtube/import-video";
import { delay } from "@/utils/delay";
import { log, updateJobProgress } from "../../service";

export async function processYoutubeFetch(job: Job) {
  const parseResult = JobPayloadSchemas.youtubeFetch.safeParse(job.payload);
  if (!parseResult.success) {
    const error = z.prettifyError(parseResult.error);
    throw new Error(`Invalid job payload: ${error}`);
  }

  const { videoId, linkId } = parseResult.data;

  await log(job.id, "info", "Fetching YouTube details", { videoId, linkId });
  await updateJobProgress(job.id, 10);

  const fetched = await fetchYoutubeItem(videoId);
  if (!fetched) throw new Error(`Video ${videoId} is unavailable on YouTube`);

  await updateJobProgress(job.id, 50);

  const saved = await saveYoutubeItem(fetched.item, linkId);
  await log(job.id, "info", saved ? "Item imported" : "Video already in library", {
    videoId,
    title: fetched.video.snippet.title,
    type: fetched.video.kind,
  });
  await updateJobProgress(job.id, 100);

  // Small delay to avoid YouTube rate limits when multiple workers run concurrently
  await delay(500);
}
