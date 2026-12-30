declare global {
  interface Window {
    /** Progress text an injected script sets for the panel, see `watchStatus`. */
    scriptStatus?: string;
  }
}

/** What an injected function returns. Chrome drops exceptions thrown in the page, so errors are values. */
export type TabScriptResult<T> = { data: T } | { error: string };

/** Opens a tab and resolves with its id once it has loaded. Rejects if it is closed first. */
export async function openTab(url: string) {
  const { id } = await chrome.tabs.create({ url });
  if (id === undefined) throw new Error("Could not open the tab");

  await new Promise<void>((resolve, reject) => {
    const cleanup = () => {
      chrome.tabs.onUpdated.removeListener(onUpdated);
      chrome.tabs.onRemoved.removeListener(onRemoved);
    };
    const onUpdated = (tabId: number, info: chrome.tabs.OnUpdatedInfo) => {
      if (tabId !== id || info.status !== "complete") return;
      cleanup();
      resolve();
    };
    const onRemoved = (tabId: number) => {
      if (tabId !== id) return;
      cleanup();
      reject(new Error("The tab was closed"));
    };

    chrome.tabs.onUpdated.addListener(onUpdated);
    chrome.tabs.onRemoved.addListener(onRemoved);
  });

  return id;
}

/**
 * Runs `func` in the page's own JS context and waits for it to finish.
 * `func` is serialized, so it must be self-contained: no imports or outer variables.
 */
export async function runInTab<Args extends unknown[], T>(
  tabId: number,
  func: (...args: Args) => Promise<TabScriptResult<T>>,
  ...args: Args
) {
  const [injection] = await chrome.scripting.executeScript({
    target: { tabId },
    func,
    args,
    world: "MAIN",
  });

  const result = injection?.result;
  if (!result) throw new Error("The script crashed, check the tab's console");
  if ("error" in result) throw new Error(result.error);
  return result.data;
}

/**
 * Reports `window.scriptStatus` from the tab every second.
 * Polls because page scripts have no access to the extension messaging APIs.
 * Returns a function that reads the final status and stops.
 */
export function watchStatus(tabId: number, onStatus: (status: string) => void) {
  const read = async () => {
    try {
      const [injection] = await chrome.scripting.executeScript({
        target: { tabId },
        func: () => window.scriptStatus,
        world: "MAIN",
      });
      if (injection?.result) onStatus(injection.result);
    } catch {
      // The tab was closed, runInTab reports it.
    }
  };

  const interval = setInterval(read, 1000);
  return () => {
    clearInterval(interval);
    return read();
  };
}
