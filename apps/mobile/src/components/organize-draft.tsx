import { createContext, use, useState } from "react";

import { marksOf, useItem } from "@/data/items";
import type { LibraryItem, Marks } from "@/data/types";

type Draft = { item: LibraryItem; marks: Marks; change: (patch: Partial<Marks>) => void };

const DraftContext = createContext<Draft | null>(null);

/** Holds the edits for the three organize screens until you save. */
export function OrganizeDraft({ id, children }: React.PropsWithChildren<{ id: string }>) {
  const item = useItem(id);
  if (!item) return null;
  return <LoadedDraft item={item}>{children}</LoadedDraft>;
}

function LoadedDraft({ item, children }: React.PropsWithChildren<{ item: LibraryItem }>) {
  const [marks, setMarks] = useState(() => marksOf(item));
  const change = (patch: Partial<Marks>) => setMarks((now) => ({ ...now, ...patch }));
  return <DraftContext value={{ item, marks, change }}>{children}</DraftContext>;
}

export function useDraft() {
  const draft = use(DraftContext);
  if (!draft) throw new Error("useDraft needs OrganizeDraft above it");
  return draft;
}
