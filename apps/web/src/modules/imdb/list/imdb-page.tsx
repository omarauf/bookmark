import { Film } from "lucide-react";
import { Main } from "@/layout/main";
import { ImdbFilter } from "@/modules/imdb/filter";
import { ImdbContent } from "./imdb-content";

export function ImdbPage() {
  return (
    <Main layout="fixed" island icon={Film} breadcrumbs={[{ label: "IMDB" }]}>
      <ImdbFilter />

      <ImdbContent />
    </Main>
  );
}
