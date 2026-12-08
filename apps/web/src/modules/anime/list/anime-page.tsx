import { Tv } from "lucide-react";
import { Main } from "@/layout/main";
import { AnimeFilter } from "@/modules/anime/filter";
import { AnimeContent } from "./anime-content";

export function AnimePage() {
  return (
    <Main icon={Tv} breadcrumbs={[{ label: "Anime" }]}>
      <AnimeFilter />

      <AnimeContent />
    </Main>
  );
}
