import { create } from "zustand";
import { persist } from "zustand/middleware";

type AnimeLayoutSettings = {
  showDetailsForm: boolean;
  toggleDetailsForm: () => void;
};

function getInitialDetailsFormVisibility() {
  try {
    return (
      typeof window === "undefined" ||
      window.localStorage.getItem("anime-details:show-form") !== "false"
    );
  } catch {
    return true;
  }
}

export const useAnimeLayoutSettings = create<AnimeLayoutSettings>()(
  persist(
    (set) => ({
      showDetailsForm: getInitialDetailsFormVisibility(),
      toggleDetailsForm: () => set((state) => ({ showDetailsForm: !state.showDetailsForm })),
    }),
    { name: "anime-layout-settings" },
  ),
);
