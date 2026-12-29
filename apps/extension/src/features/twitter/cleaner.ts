import type { TabScriptResult } from "@/lib/tab-script";

type Props = {
  posts: number;
};

/** Injected into the page: un-saves posts one after another. */
export async function twitterCleaner({ posts }: Props): Promise<TabScriptResult<null>> {
  console.log("[bookmark]", "Twitter Post Cleaner initializing... v4");

  function openAllPostsPage() {
    const link = document.querySelector<HTMLAnchorElement>('a[href="/i/bookmarks"]');
    link?.click();
    return link !== null;
  }

  function delay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function remove() {
    const buttonsClass = `.css-175oi2r.r-1777fci.r-bt1l66.r-bztko3.r-lrvibr.r-1loqt21.r-1ny4l3l[data-testid="removeBookmark"]`;

    const unsavedButton = document.querySelector<HTMLButtonElement>(buttonsClass);
    if (unsavedButton === null) {
      console.log("[bookmark]", "No more posts to remove.");
      return;
    }

    unsavedButton.click();
  }

  await delay(5000);
  if (!openAllPostsPage()) return { error: "Bookmarks link not found, are you logged in?" };
  await delay(5000);

  for (let i = 0; i < posts; i++) {
    await remove();
    console.log("[bookmark]", `Post ${i + 1} un-saved.`);
    await delay(750);
  }

  return { data: null };
}
