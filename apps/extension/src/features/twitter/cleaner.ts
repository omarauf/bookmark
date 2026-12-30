import type { TabScriptResult } from "@/lib/tab-script";

type Props = {
  posts: number;
};

/** Injected into the page: un-saves posts one after another. */
export async function twitterCleaner({ posts }: Props): Promise<TabScriptResult<null>> {
  window.scriptStatus = "Waiting for the page to load";

  function openAllPostsPage() {
    const link = document.querySelector<HTMLAnchorElement>('a[href="/i/history"]');
    link?.click();
    return link !== null;
  }

  function delay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function remove() {
    const buttonsClass = `.css-175oi2r.r-1777fci.r-bt1l66.r-bztko3.r-lrvibr.r-1loqt21.r-1ny4l3l[data-testid="removeBookmark"]`;

    const unsavedButton = document.querySelector<HTMLButtonElement>(buttonsClass);
    unsavedButton?.click();
    return unsavedButton !== null;
  }

  await delay(5000);
  if (!openAllPostsPage()) return { error: "history link not found, are you logged in?" };
  window.scriptStatus = "Opening bookmarks";
  await delay(5000);

  let removed = 0;
  for (let i = 0; i < posts; i++) {
    const found = remove();
    if (found) removed++;
    window.scriptStatus = found
      ? `Un-saved ${removed}/${posts} posts`
      : `No un-save button found, un-saved ${removed}/${posts} posts`;
    await delay(750);
  }

  return { data: null };
}
