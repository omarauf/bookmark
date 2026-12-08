import { Main } from "@/layout/main";
import { DashboardContent } from "./dashboard-content";

export function DashboardPage() {
  return (
    <Main>
      <div className="mb-8">
        <h1 className="font-bold text-3xl">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your tags and bookmarks</p>
      </div>

      <DashboardContent />
    </Main>
  );
}
