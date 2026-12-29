import { PlatformScraper } from "@/components/platform-scraper";
import { env } from "@/config/env";
import { runInTab } from "@/lib/tab-script";
import { instagramCleaner } from "./cleaner";
import { instagramScraper } from "./scraper";

const username = env.VITE_INSTAGRAM_USERNAME;

export function Instagram() {
  return (
    <PlatformScraper
      platform="instagram"
      name="Instagram"
      url={`https://www.instagram.com/${username}/saved/`}
      dotClassName="bg-pink-500"
      buttonClassName="bg-pink-600 hover:bg-pink-700"
      scrape={(tabId, pages) => runInTab(tabId, instagramScraper, { username, pages })}
      clean={(tabId, posts) => runInTab(tabId, instagramCleaner, { username, posts })}
    />
  );
}
