import { aiTaggerRouter } from "@/modules/ai-tagger/route";
import { animeRouter } from "@/modules/anime/route";
import { collectionRouter } from "@/modules/collection/route";
import { browseRouter } from "@/modules/file-manager/browse.route";
import { fileRouter } from "@/modules/file-manager/file.route";
import { folderRouter } from "@/modules/file-manager/folder.route";
import { imdbRouter } from "@/modules/imdb/route";
import { itemRouter } from "@/modules/item/route";
import { jobRouter } from "@/modules/job/route";
import { linkRouter } from "@/modules/link/route";
import { postRouter } from "@/modules/post/route";
import { profileRouter } from "@/modules/profile/route";
import { scrapeRouter } from "@/modules/scrape/route";
import { tagRouter } from "@/modules/tag/route";
import { youtubeRouter } from "@/modules/youtube/route";

export const appRouter = {
  scrape: scrapeRouter,
  tag: tagRouter,
  post: postRouter,
  profile: profileRouter,
  collection: collectionRouter,
  item: itemRouter,
  link: linkRouter,
  file: fileRouter,
  folder: folderRouter,
  browse: browseRouter,
  job: jobRouter,
  imdb: imdbRouter,
  anime: animeRouter,
  youtube: youtubeRouter,
  aiTagger: aiTaggerRouter,
};
