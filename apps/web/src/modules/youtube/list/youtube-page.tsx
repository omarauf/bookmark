import { Tv } from "lucide-react";
import { Main } from "@/layout/main";
import { YoutubeFilter } from "@/modules/youtube/filter";
import { YoutubeContent } from "./youtube-content";

export function YoutubePage() {
  return (
    <Main layout="fixed" icon={Tv} breadcrumbs={[{ label: "Youtube" }]} className="p-0">
      <YoutubeFilter />

      <YoutubeContent />
    </Main>
  );
}
