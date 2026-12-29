import type { TabScriptResult } from "@/lib/tab-script";

declare global {
  interface Window {
    savedPosts: unknown[];
  }
}

type Props = {
  pages: number;
};

/** Injected into the page: scrolls the bookmarks and collects the API responses it triggers. */
export async function twitterScraper({ pages }: Props): Promise<TabScriptResult<unknown[]>> {
  console.log("[bookmark]", "Twitter Scraper initializing... v4");

  const savedPosts: unknown[] = [];

  function init() {
    const originalOpen = XMLHttpRequest.prototype.open;

    if (originalOpen.name !== "overrideRequestListener") {
      XMLHttpRequest.prototype.open = function overrideRequestListener(requestMethod, requestUrl) {
        this.addEventListener("readystatechange", function readystatechange() {
          if (
            this.responseType !== "arraybuffer" &&
            this.responseType !== "blob" &&
            this.readyState === 4
          ) {
            if (
              requestMethod === "GET" &&
              typeof requestUrl === "string" &&
              requestUrl.includes("/i/api/graphql") &&
              this.response.includes("bookmark_timeline_v2")
            ) {
              const parsedResponse = JSON.parse(this.response);
              savedPosts.push(parsedResponse);
              window.savedPosts = savedPosts;
            }
          }
        });

        // @ts-expect-error
        // biome-ignore lint/complexity/noArguments: this is normal
        originalOpen.apply(this, arguments);
      };
    }
  }

  function openAllPostsPage() {
    const link = document.querySelector<HTMLAnchorElement>('a[href="/i/bookmarks"]');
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
      if (!lastPost) break;

      lastPost.scrollIntoView({ behavior: "smooth", block: "center" });

      // Wait for a random delay between 1 to 2 seconds
      const delayMs = 2000 + Math.random() * 1000;
      console.log(
        "[bookmark]",
        `Scrolling... Next delay: ${Math.round(delayMs)}ms | Saved posts so far: ${savedPosts.length}`,
      );

      await delay(delayMs);

      // Check if scroll position changed
      if (window.scrollY === lastScrollY) {
        stagnantCount++;
        console.log("[bookmark]", `Scroll position stagnant (${stagnantCount}/${stagnantLimit})`);
        if (stagnantCount >= stagnantLimit) {
          console.log("[bookmark]", "Scroll position didn't change, stopping scroll loop.");
          break;
        }
      } else {
        stagnantCount = 0;
      }

      lastScrollY = window.scrollY;

      if (savedPosts.length >= pages) {
        console.log(
          "[bookmark]",
          `Reached the specified number of pages: ${pages}, stopping scroll loop.`,
        );
        break;
      }
    }
  }

  await delay(5000);
  init();

  if (!openAllPostsPage()) return { error: "Bookmarks link not found, are you logged in?" };
  await delay(5000);

  await scrollLoop2();

  if (savedPosts.length === 0) return { error: "No saved posts were captured" };
  return { data: savedPosts };
}
