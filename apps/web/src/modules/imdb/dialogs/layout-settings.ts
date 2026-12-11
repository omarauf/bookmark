import { create } from "zustand";
import { persist } from "zustand/middleware";

type ImdbLayoutSettings = {
  showDetailsForm: boolean;
  toggleDetailsForm: () => void;
};

export const useImdbLayoutSettings = create<ImdbLayoutSettings>()(
  persist(
    (set) => ({
      showDetailsForm: true,
      toggleDetailsForm: () => set((state) => ({ showDetailsForm: !state.showDetailsForm })),
    }),
    { name: "imdb-layout-settings" },
  ),
);
