import type { Platform } from "@workspace/contracts/platform";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { saveScrape } from "@/lib/save-scrape";
import { openTab, watchStatus } from "@/lib/tab-script";
import { cn } from "@/lib/utils";

type Props = {
  platform: Platform;
  name: string;
  /** Page opened in a new tab before running a script. */
  url: string;
  dotClassName: string;
  buttonClassName: string;
  scrape: (tabId: number, pages: number) => Promise<unknown[]>;
  clean: (tabId: number, posts: number) => Promise<unknown>;
};

/** Card that scrapes or cleans the saved posts of one platform. */
export function PlatformScraper({
  platform,
  name,
  url,
  dotClassName,
  buttonClassName,
  scrape,
  clean,
}: Props) {
  const pagesId = useId();
  const downloadId = useId();
  const sendId = useId();

  const [running, setRunning] = useState<"scrape" | "clean">();
  const [status, setStatus] = useState<string>();
  const [error, setError] = useState<string>();
  const [config, setConfig] = useState({
    pages: 1,
    download: true,
    send: true,
  });

  const run = async (action: "scrape" | "clean", task: (tabId: number) => Promise<unknown>) => {
    setRunning(action);
    setStatus(undefined);
    setError(undefined);
    try {
      const tabId = await openTab(url);
      const stopWatching = watchStatus(tabId, setStatus);
      try {
        await task(tabId);
      } finally {
        await stopWatching();
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));
    } finally {
      setRunning(undefined);
    }
  };

  const handleScrape = () =>
    run("scrape", async (tabId) => {
      const posts = await scrape(tabId, config.pages);
      await saveScrape(platform, posts, config);
    });

  const handleCleaner = () => run("clean", (tabId) => clean(tabId, config.pages));

  return (
    <Card className="gap-0 rounded-none border-neutral-700 bg-neutral-800">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg text-white">
          <div className={cn("h-2 w-2 rounded-full", dotClassName)} />
          {name} Scraper
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor={downloadId} className="text-neutral-300 text-sm">
            Download Content
          </Label>
          <Switch
            id={downloadId}
            checked={config.download}
            onCheckedChange={(checked) => setConfig((prev) => ({ ...prev, download: checked }))}
          />
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor={sendId} className="text-neutral-300 text-sm">
            Send to Server
          </Label>
          <Switch
            id={sendId}
            checked={config.send}
            onCheckedChange={(checked) => setConfig((prev) => ({ ...prev, send: checked }))}
          />
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor={pagesId} className="text-neutral-300 text-sm">
            Number of Pages
          </Label>
          <Input
            id={pagesId}
            type="number"
            min="1"
            max="50"
            value={config.pages}
            onChange={(e) =>
              setConfig((prev) => ({ ...prev, pages: Math.max(1, Number(e.target.value)) }))
            }
            className="h-7 w-1/3 border-neutral-600 bg-neutral-700 text-white"
            placeholder="Enter pages to scrape"
          />
        </div>
        <div className="flex w-full gap-2">
          <Button
            onClick={handleScrape}
            disabled={running !== undefined}
            className={cn("w-1/2 text-white", buttonClassName)}
          >
            {running === "scrape" ? "Scraping..." : `Start ${name} Scrape`}
          </Button>
          <Button
            onClick={handleCleaner}
            disabled={running !== undefined}
            className="w-1/2 bg-blue-600 text-white hover:bg-blue-700"
          >
            {running === "clean" ? "Cleaning..." : `Start ${name} Cleaner`}
          </Button>
        </div>
        {status && <p className="text-sm text-white">{status}</p>}
        {error && <p className="text-red-400 text-sm">{error}</p>}
      </CardContent>
    </Card>
  );
}
