import type { TabScriptResult } from "@/lib/tab-script";

type Props = {
  username: string;
  posts: number;
};

/** Injected into the page: opens the first saved post and un-saves one after another. */
export async function instagramCleaner({ username, posts }: Props): Promise<TabScriptResult<null>> {
  window.scriptStatus = "Waiting for the page to load";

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

  /** Un-saves the open post and moves to the next. Resolves to whether it had an un-save button. */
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

    return Boolean(divButton);
  }

  await delay(5000);
  if (!openAllPostsPage()) return { error: "Saved posts link not found, are you logged in?" };
  window.scriptStatus = "Opening saved posts";
  await delay(5000);
  openFirstPost();

  let removed = 0;
  for (let i = 0; i < posts; i++) {
    const found = await remove();
    if (found) removed++;
    window.scriptStatus = found
      ? `Un-saved ${removed}/${posts} posts`
      : `No un-save button found, un-saved ${removed}/${posts} posts`;
    await delay(750);
  }

  return { data: null };
}
