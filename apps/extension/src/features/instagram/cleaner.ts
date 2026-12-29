import type { TabScriptResult } from "@/lib/tab-script";

type Props = {
  username: string;
  posts: number;
};

/** Injected into the page: opens the first saved post and un-saves one after another. */
export async function instagramCleaner({ username, posts }: Props): Promise<TabScriptResult<null>> {
  console.log("[bookmark]", "Instagram Post Cleaner initializing... v4");

  function openAllPostsPage() {
    const link = document.querySelector<HTMLAnchorElement>(
      `a[href="/${username}/saved/all-posts/"]`,
    );
    link?.click();
    return link !== null;
  }

  function openFirstPost() {
    const href = document.querySelector<HTMLAnchorElement>('a[href^="/p/"]');
    if (!href) return;
    href.click();
  }

  function delay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function remove() {
    const unsaveSvg = document.querySelector('svg[aria-label="Remove"]');
    let divButton = unsaveSvg?.parentElement;

    while (divButton && divButton.getAttribute("role") !== "button") {
      divButton = divButton.parentElement;
    }

    if (divButton && "click" in divButton) {
      divButton.click();
    }

    await new Promise((resolve) => setTimeout(resolve, Math.floor(Math.random() * 50) + 100));

    const removeButton = Array.from(
      document.querySelectorAll<HTMLButtonElement>('button[tabindex="0"]'),
    ).find((btn) => btn.textContent?.trim() === "Remove");

    if (removeButton) {
      removeButton.click();
    }

    const next = document.querySelector('svg[aria-label="Next"]')?.closest("button");
    next?.click();
    const delay = Math.floor(Math.random() * 50) + 750;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  await delay(5000);
  if (!openAllPostsPage()) return { error: "Saved posts link not found, are you logged in?" };
  await delay(5000);
  openFirstPost();

  for (let i = 0; i < posts; i++) {
    await remove();
    console.log("[bookmark]", `Post ${i + 1} un-saved.`);
    await delay(750);
  }

  return { data: null };
}
