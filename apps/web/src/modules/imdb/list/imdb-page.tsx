import { Film } from "lucide-react";
import { Main } from "@/layout/main";
import { ImdbFilter } from "@/modules/imdb/filter";
import { ImdbContent } from "./imdb-content";

export function ImdbPage() {
  return (
    <Main layout="fixed" icon={Film} breadcrumbs={[{ label: "IMDb" }]} className="px-0">
      <ImdbFilter className="px-4" />

      <ImdbContent className="px-4" />
    </Main>
  );
}
