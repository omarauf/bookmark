import { Tv } from "lucide-react";
import { Main } from "@/layout/main";
import { YoutubeFilter } from "@/modules/youtube/filter";
import { YoutubeContent } from "./youtube-content";

export function YoutubePage() {
  return (
    <Main layout="fixed" icon={Tv} breadcrumbs={[{ label: "Youtube" }]} className="px-0">
      <YoutubeFilter className="px-4" />

      <YoutubeContent className="px-4" />
    </Main>
  );
}
