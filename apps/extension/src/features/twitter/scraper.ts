import type { TabScriptResult } from "@/lib/tab-script";

type Props = {
  pages: number;
};

/** Injected into the page: scrolls the bookmarks and collects the API responses it triggers. */
export async function twitterScraper({ pages }: Props): Promise<TabScriptResult<unknown[]>> {
  window.scriptStatus = "Waiting for the page to load";

  const savedPosts: unknown[] = [];

  // X loads bookmarks with fetch from api.x.com/graphql/<id>/BookmarkTimeline
  function init() {
    const originalFetch = window.fetch;

    window.fetch = async (input, init) => {
      const response = await originalFetch(input, init);
      const url = input instanceof Request ? input.url : String(input);

      if (response.ok && url.includes("/graphql/") && url.includes("/BookmarkTimeline")) {
        const body: unknown = await response.clone().json();
        savedPosts.push(body);
      }

      return response;
    };
  }

  function openAllPostsPage() {
    const link = document.querySelector<HTMLAnchorElement>('a[href="/i/history"]');
    link?.click();
    return link !== null;
  }

  function getLastPost() {
    const articles = document.querySelectorAll("article");
    const lastArticle = articles.length > 0 ? articles[articles.length - 1] : undefined;
    return lastArticle;
  }

  function delay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function scrollLoop2() {
    let lastScrollY = window.scrollY; // track initial scroll position
    let stagnantCount = 0; // count consecutive times scroll position didn't change
    const stagnantLimit = 2; // number of times to check before stopping

    while (true) {
      const lastPost = getLastPost();
      if (!lastPost) {
        window.scriptStatus = "No posts on the page";
        break;
      }

      lastPost.scrollIntoView({ behavior: "smooth", block: "center" });

      // Wait for a random delay between 1 to 2 seconds
      const delayMs = 2000 + Math.random() * 1000;
      window.scriptStatus = `Scrolling, captured ${savedPosts.length}/${pages} pages`;

      await delay(delayMs);

      // Check if scroll position changed
      if (window.scrollY === lastScrollY) {
        stagnantCount++;
        if (stagnantCount >= stagnantLimit) {
          window.scriptStatus = `Reached the end, captured ${savedPosts.length} pages`;
          break;
        }
      } else {
        stagnantCount = 0;
      }

      lastScrollY = window.scrollY;

      if (savedPosts.length >= pages) {
        window.scriptStatus = `Done, captured ${savedPosts.length} pages`;
        break;
      }
    }
  }

  await delay(5000);
  init();

  if (!openAllPostsPage()) return { error: "History link not found, are you logged in?" };
  window.scriptStatus = "Opening bookmarks";
  await delay(5000);

  await scrollLoop2();

  if (savedPosts.length === 0) return { error: "No saved posts were captured" };
  return { data: savedPosts };
}
