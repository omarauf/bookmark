import { Main } from "@/layout/main";
import { DownloadsContent } from "./downloads-content";

export function DownloadsPage() {
  return (
    <Main className="flex h-full flex-col pb-0">
      <style>{`
        @keyframes fade-slide-up {
          0% { opacity: 0; transform: translateY(16px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .animate-stagger-1 { animation: fade-slide-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both; }
        .animate-stagger-2 { animation: fade-slide-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both; }
        .animate-stagger-3 { animation: fade-slide-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.3s both; }
        .animate-stagger-4 { animation: fade-slide-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.4s both; }
        .animate-stagger-5 { animation: fade-slide-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.5s both; }
      `}</style>

      <header className="mb-8 animate-stagger-1">
        <h1 className="mb-4 text-4xl text-foreground md:text-5xl">Download Tasks.</h1>
      </header>
      <DownloadsContent />
    </Main>
  );
}
