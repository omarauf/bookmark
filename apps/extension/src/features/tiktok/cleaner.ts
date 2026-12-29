import type { TabScriptResult } from "@/lib/tab-script";

type Props = {
  posts: number;
};

/** Injected into the page: un-saves posts one after another. */
export async function tiktokCleaner({ posts }: Props): Promise<TabScriptResult<null>> {
  console.log("[bookmark]", "Tiktok Post Cleaner initializing... v4");

  function openAllPostsPage() {
    const favoritesLink = Array.from(document.querySelectorAll("span")).find(
      (el) => el.textContent?.trim() === "Favorites",
    );
    favoritesLink?.click();
    return favoritesLink !== undefined;
  }

  function openFirstPost() {
    const firstContainer = document.getElementById("column-item-video-container-0");
    if (!firstContainer) return;
    const href = firstContainer.querySelector<HTMLAnchorElement>('a[href*="/video/"]');
    if (!href) return;
    href.click();
  }

  function delay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function remove() {
    const allButtons = document.querySelectorAll("button");

    const matchingButtons = Array.from(allButtons).filter((button) =>
      /ButtonActionItem/.test(button.className),
    );

    const unsavedButton = matchingButtons[matchingButtons.length - 1];
    if (!unsavedButton) {
      console.log("[bookmark]", "No more posts to remove.");
      return false;
    }
    unsavedButton.click();
    return true;
  }

  function nextPost() {
    const nextVideoButton = document.querySelector<HTMLButtonElement>(
      'button[aria-label="Go to next video"]',
    );
    nextVideoButton?.click();
  }

  await delay(5000);
  if (!openAllPostsPage()) return { error: "Favorites tab not found, are you logged in?" };
  await delay(5000);
  openFirstPost();

  for (let i = 0; i < posts; i++) {
    if (!remove()) {
      if (i === 0) return { error: "Un-save button not found" };
      break;
    }
    nextPost();
    console.log("[bookmark]", `Post ${i + 1} un-saved.`);
    await delay(750);
  }

  return { data: null };
}
