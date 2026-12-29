import { PlatformScraper } from "@/components/platform-scraper";
import { env } from "@/config/env";
import { runInTab } from "@/lib/tab-script";
import { tiktokCleaner } from "./cleaner";
import { tiktokScraper } from "./scraper";

export function Tiktok() {
  return (
    <PlatformScraper
      platform="tiktok"
      name="Tiktok"
      url={`https://www.tiktok.com/@${env.VITE_TIKTOK_USERNAME}`}
      dotClassName="bg-gray-500"
      buttonClassName="bg-gray-400 hover:bg-gray-500"
      scrape={(tabId, pages) => runInTab(tabId, tiktokScraper, { pages })}
      clean={(tabId, posts) => runInTab(tabId, tiktokCleaner, { posts })}
    />
  );
}
