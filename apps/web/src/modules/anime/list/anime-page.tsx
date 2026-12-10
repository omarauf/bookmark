import { Tv } from "lucide-react";
import { Main } from "@/layout/main";
import { AnimeFilter } from "@/modules/anime/filter";
import { AnimeContent } from "./anime-content";

export function AnimePage() {
  return (
    <Main layout="fixed" icon={Tv} breadcrumbs={[{ label: "Anime" }]} className="px-0">
      <AnimeFilter className="px-4" />

      <AnimeContent className="px-4" />
    </Main>
  );
}
