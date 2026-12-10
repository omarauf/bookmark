import { Link } from "@tanstack/react-router";
import type { Profile } from "@workspace/contracts/views/profile";
import { BadgeCheck, ChevronRight, Heart, ImageIcon, Tag, User } from "lucide-react";
import { staticFile } from "@/api/static-file";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { platformStyles } from "../badges/platform";

type Props = {
  profile: Profile;
};

export function ProfileCard({ profile }: Props) {
  const style = platformStyles[profile.platform];

  return (
    <Link
      to="/profiles/$id"
      params={{ id: profile.id }}
      className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card
        className={cn(
          "group flex h-full flex-col gap-0 p-0",
          "border-border/50 shadow-none",
          "transition-colors duration-200",
          "hover:border-foreground/30 hover:bg-muted/80",
        )}
      >
        {/* Profile */}
        <div className="flex grow items-center gap-3 p-3">
          <Avatar className="size-12 shrink-0 border border-border/50">
            <AvatarImage
              src={staticFile(profile.avatar)}
              alt={profile.username}
              className="object-cover"
            />

            <AvatarFallback>
              <User className="size-5 text-muted-foreground" />
            </AvatarFallback>
          </Avatar>

          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <div className="flex items-center gap-1">
              <h3 className="truncate font-semibold text-sm">{profile.name}</h3>

              {profile.verified && <BadgeCheck className="size-3.5 shrink-0 text-blue-500" />}
            </div>

            <p className="truncate text-muted-foreground text-xs">@{profile.username}</p>
          </div>

          <ChevronRight
            className={cn(
              "size-4 shrink-0 text-muted-foreground/50",
              "transition-transform duration-200",
              "group-hover:translate-x-0.5",
              "group-hover:text-foreground",
            )}
          />
        </div>

        {/* Metadata */}
        <div className="flex items-center gap-3 border-border/50 border-t px-3 py-2.5">
          <Badge
            variant="outline"
            className={cn("rounded-md font-medium text-[10px]", style.badge)}
          >
            {style.label}
          </Badge>

          <div className="ml-auto flex items-center gap-3 text-muted-foreground">
            <div className="flex items-center gap-1" title="Posts">
              <ImageIcon className="size-3 shrink-0" />
              <span className="text-[10px] tabular-nums leading-none">
                {profile.postCount ?? 0}
              </span>
            </div>

            <div className="flex items-center gap-1" title="Tags">
              <Tag className="size-3 shrink-0" />
              <span className="text-[10px] tabular-nums leading-none">
                {profile.tagCount ?? profile.tagIds.length}
              </span>
            </div>

            {profile.favorite && (
              <Heart
                className="size-3 shrink-0 fill-rose-500 text-rose-500"
                aria-label="Favorite"
              />
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
