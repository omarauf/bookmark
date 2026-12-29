import { PlatformScraper } from "@/components/platform-scraper";
import { runInTab } from "@/lib/tab-script";
import { twitterCleaner } from "./cleaner";
import { twitterScraper } from "./scraper";

export function Twitter() {
  return (
    <PlatformScraper
      platform="twitter"
      name="Twitter"
      url="https://x.com/home"
      dotClassName="bg-pink-500"
      buttonClassName="bg-sky-400 hover:bg-sky-500"
      scrape={(tabId, pages) => runInTab(tabId, twitterScraper, { pages })}
      clean={(tabId, posts) => runInTab(tabId, twitterCleaner, { posts })}
    />
  );
}
