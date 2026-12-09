import type { Youtube } from "@workspace/contracts/views/youtube";
import { Check, Eye, MessageCircle, Play, Star, ThumbsUp, Tv } from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { formatDuration, fShortenNumber } from "@/utils/format-number";
import { YoutubeDetailsDialog } from "../dialogs/details";

type Props = {
  youtube: Youtube;
};

export function YoutubeCard({ youtube }: Props) {
  const [open, setOpen] = useState(false);

  const downloadedVideos = youtube.media.filter((media) => media.type === "video").length;

  const title = youtube.caption ?? youtube.externalId;

  const publishedAt = new Date(youtube.publishedAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <>
      <Card
        role="button"
        tabIndex={0}
        aria-label={title}
        onClick={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setOpen(true);
          }
        }}
        className="group flex cursor-pointer flex-col gap-0 overflow-hidden rounded-xl border-border/50 bg-card p-0 shadow-none transition-all duration-200 hover:border-foreground/20 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {/* Thumbnail */}
        <div className="relative isolate aspect-video overflow-hidden bg-muted">
          {youtube.thumbnail ? (
            <img
              src={youtube.thumbnail}
              alt={title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Tv className="size-9 text-muted-foreground/30" />
            </div>
          )}

          {/* Gradient */}
          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-black/10" />

          {/* Play overlay */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-300 group-hover:bg-black/15">
            <div className="flex size-12 scale-90 items-center justify-center rounded-full bg-black/50 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
              <Play className="ml-0.5 size-5 fill-current" />
            </div>
          </div>

          {/* Download status */}
          {downloadedVideos > 0 && (
            <div className="absolute top-2 left-2 flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 font-medium text-[10px] text-white backdrop-blur-md">
              <Check className="size-3 text-emerald-400" />
              {downloadedVideos > 1 ? `${downloadedVideos} downloads` : "Downloaded"}
            </div>
          )}

          {/* Favorite */}
          {youtube.favorite && (
            <div className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-md bg-black/60 backdrop-blur-md">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
            </div>
          )}

          {/* Duration */}
          <div className="absolute right-2 bottom-2 rounded-md bg-black/80 px-1.5 py-0.5 font-medium text-[11px] text-white tabular-nums backdrop-blur-sm">
            {formatDuration(youtube.duration)}
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col gap-2.5 p-3">
          {/* Title */}
          <h3 title={title} className="truncate font-medium text-foreground text-sm leading-5">
            {title}
          </h3>

          {/* Channel */}
          <span className="truncate text-muted-foreground text-xs">{youtube.channelTitle}</span>

          {/* Metadata */}
          <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10px] text-muted-foreground tabular-nums leading-none">
            <span className="inline-flex items-center gap-1">
              <Eye className="size-3 shrink-0" />
              <span className="[text-box:trim-both_cap_alphabetic]">
                {fShortenNumber(youtube.views)}
              </span>
            </span>

            <span className="inline-flex items-center gap-1">
              <ThumbsUp className="size-3 shrink-0" />
              <span className="[text-box:trim-both_cap_alphabetic]">
                {fShortenNumber(youtube.likes)}
              </span>
            </span>

            <span className="inline-flex items-center gap-1">
              <MessageCircle className="size-3 shrink-0" />
              <span className="[text-box:trim-both_cap_alphabetic]">
                {fShortenNumber(youtube.comments)}
              </span>
            </span>

            <span className="ml-auto whitespace-nowrap">{publishedAt}</span>
          </div>
        </div>
      </Card>

      <YoutubeDetailsDialog youtube={youtube} open={open} onOpenChange={setOpen} />
    </>
  );
}
