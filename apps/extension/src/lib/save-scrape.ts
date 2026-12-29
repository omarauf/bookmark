import type { Platform } from "@workspace/contracts/platform";
import { generateScrapeFilename } from "@workspace/core/scrape";
import { client } from "@/api/rpc";

type Options = {
  download: boolean;
  send: boolean;
};

/** Saves scraped posts to disk and/or uploads them to the server. */
export async function saveScrape(
  platform: Platform,
  posts: unknown[],
  { download, send }: Options,
) {
  const file = new File([JSON.stringify(posts, null, 2)], generateScrapeFilename(platform), {
    type: "application/json",
  });

  if (download) downloadFile(file);
  if (send) await client.scrape.create({ file });
}

function downloadFile(file: File) {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  URL.revokeObjectURL(url);
}
