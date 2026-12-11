import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { ImdbItem } from "@workspace/contracts/views/imdb";
import {
  Calendar,
  Clapperboard,
  Clock,
  DollarSign,
  ExternalLink,
  Film,
  Layers,
  MonitorPlay,
  Star,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { KeyValue } from "@/components/ui/key-value";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { orpc } from "@/integrations/orpc";
import { cn } from "@/lib/utils";
import { ItemUpdateForm } from "@/modules/common/form/update-item";
import { useImdbLayoutSettings } from "./layout-settings";

type Props = {
  imdb: ImdbItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ImdbDetailsDialog({ imdb, open, onOpenChange }: Props) {
  const queryClient = useQueryClient();
  const showForm = useImdbLayoutSettings((state) => state.showDetailsForm);
  const toggleForm = useImdbLayoutSettings((state) => state.toggleDetailsForm);
  const close = () => onOpenChange(false);
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: orpc.imdb.list.key() });

  const rating = imdb.rating ?? 0;
  const ratingColor =
    rating >= 7 ? "text-emerald-500" : rating >= 5 ? "text-amber-500" : "text-rose-500";

  const isMovie = imdb.kind === "movie";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "flex h-auto max-h-[90dvh] w-full flex-col gap-0 overflow-y-auto border border-border/50 bg-background p-0 shadow-2xl transition-none sm:max-w-6xl",
          showForm && "2xl:max-w-[calc(var(--container-6xl)+22rem)] 2xl:flex-row",
        )}
        initialFocus={false}
      >
        <DialogTitle className="sr-only">{imdb.caption ?? imdb.externalId}</DialogTitle>
        <DialogDescription className="sr-only">
          Detailed information about {imdb.caption ?? imdb.externalId}
        </DialogDescription>

        <div className="flex min-w-0 flex-1 flex-col sm:flex-row">
          {/* Poster Column */}
          <div className="relative aspect-2/3 h-fit w-3/5 shrink-0 overflow-hidden bg-muted">
            {imdb.poster && imdb.poster !== "N/A" ? (
              <img
                src={imdb.poster}
                alt={imdb.caption ?? imdb.externalId}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3">
                {isMovie ? (
                  <Film className="h-16 w-16 text-muted-foreground/20" />
                ) : (
                  <MonitorPlay className="h-16 w-16 text-muted-foreground/20" />
                )}
                <span className="text-[10px] text-muted-foreground/40 uppercase tracking-widest">
                  No Poster
                </span>
              </div>
            )}

            {/* Kind Badge */}
            <div className="absolute top-3 left-3 bg-background/90 px-2 py-1 backdrop-blur-sm">
              <span className="text-[9px] text-muted-foreground uppercase tracking-wider">
                {imdb.kind}
              </span>
            </div>

            {/* Rating Badge */}
            {rating > 0 && (
              <div className="absolute top-3 right-3 flex items-center gap-1 bg-background/90 px-2 py-1 backdrop-blur-sm">
                <Star className={cn("h-3 w-3", ratingColor)} />
                <span className={cn("font-semibold text-[11px]", ratingColor)}>
                  {rating.toFixed(1)}
                </span>
              </div>
            )}
          </div>

          {/* Details Column */}
          <div className="flex flex-1 flex-col overflow-y-auto">
            {/* Header */}
            <div className="space-y-2 border-border/50 border-b p-5 pr-10">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="font-semibold text-base text-foreground leading-snug">
                  {imdb.caption ?? imdb.externalId}
                </h2>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    render={
                      <a href={imdb.url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-3 w-3" />
                        IMDb
                      </a>
                    }
                    variant="outline"
                    size="xs"
                    className="text-[10px]"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    className="text-[10px]"
                    onClick={toggleForm}
                  >
                    {showForm ? "Hide form" : "Show form"}
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="text-[10px] text-muted-foreground">{imdb.year ?? "—"}</span>
                {isMovie && "rated" in imdb && imdb.rated && imdb.rated !== "N/A" && (
                  <span className="border border-border/50 px-1.5 py-0.5 text-[9px] text-muted-foreground uppercase">
                    {imdb.rated}
                  </span>
                )}
                {imdb.runtime > 0 && (
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {imdb.runtime} min
                  </span>
                )}
                {imdb.votes > 0 && (
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Users className="h-3 w-3" />
                    {imdb.votes.toLocaleString()} votes
                  </span>
                )}
              </div>

              {imdb.genres && imdb.genres.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {imdb.genres.map((g) => (
                    <Badge
                      key={g}
                      size="sm"
                      variant="secondary"
                      className="text-muted-foreground uppercase"
                      render={
                        <Link to="/imdb" search={{ genre: g }} onClick={close}>
                          {g}
                        </Link>
                      }
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Plot */}
            {imdb.plot && imdb.plot !== "N/A" && (
              <div className="p-5">
                <p className="text-[11px] text-foreground/80 leading-relaxed">{imdb.plot}</p>
              </div>
            )}

            <Separator className="bg-border/50" />

            {/* Imdb Grid */}
            <div className="grid grid-cols-1 gap-0 sm:grid-cols-2">
              {/* Directors */}
              {imdb.directors && imdb.directors.length > 0 && (
                <KeyValue
                  className="border-border/30 border-b"
                  icon={<Clapperboard className="h-3 w-3" />}
                  label="Directors"
                  values={imdb.directors}
                />
              )}

              {/* Writers */}
              {imdb.writers && imdb.writers.length > 0 && (
                <KeyValue
                  className="border-border/30 border-b"
                  icon={<Layers className="h-3 w-3" />}
                  label="Writers"
                  values={imdb.writers}
                />
              )}

              {/* Actors */}
              {imdb.actors && imdb.actors.length > 0 && (
                <KeyValue
                  className="border-border/30 border-b sm:col-span-2"
                  icon={<Users className="h-3 w-3" />}
                  label="Cast"
                  values={imdb.actors}
                />
              )}

              {/* Released */}
              {imdb.released && imdb.released !== "N/A" && (
                <KeyValue
                  className="border-border/30 border-b"
                  icon={<Calendar className="h-3 w-3" />}
                  label="Released"
                  value={imdb.released}
                />
              )}

              {/* Box Office (Movie only) */}
              {isMovie && "boxOffice" in imdb && imdb.boxOffice && (
                <KeyValue
                  className="border-border/30 border-b"
                  icon={<DollarSign className="h-3 w-3" />}
                  label="Box Office"
                  value={`$${imdb.boxOffice.toLocaleString()}`}
                />
              )}

              {/* Seasons (TV only) */}
              {!isMovie && "seasons" in imdb && imdb.seasons > 0 && (
                <KeyValue
                  className="border-border/30 border-b"
                  icon={<Layers className="h-3 w-3" />}
                  label="Seasons"
                  value={String(imdb.seasons)}
                />
              )}
            </div>
          </div>
        </div>

        <div
          className={cn(
            "flex-col border-border/50 border-t 2xl:w-88 2xl:shrink-0 2xl:border-t-0 2xl:border-l 2xl:pt-8",
            showForm ? "flex" : "hidden",
          )}
        >
          {open && (
            <ScrollArea
              className="min-h-0 2xl:flex-1"
              viewportProps={{
                className: "flex max-h-[70dvh] flex-col 2xl:max-h-[calc(90dvh-2rem-2px)]",
              }}
            >
              <ItemUpdateForm
                item={imdb}
                className="min-h-144"
                ratingInput="number"
                onClose={close}
                onSuccess={onSuccess}
              />
            </ScrollArea>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
