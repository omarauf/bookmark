import { Boxes } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Main } from "@/layout/main";
import { AssetFormContent } from "./asset-form-content";

export function AssetFormPage() {
  return (
    <Main className="relative flex h-full flex-col p-0 [font-family:var(--font-sans-manrope),system-ui,sans-serif]">
      <ScrollArea className="min-h-0 p-6 pb-0">
        {/* Hero Header */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border-2 border-foreground bg-foreground text-background">
              <Boxes className="h-5 w-5" />
            </div>
            <span
              className="font-bold text-[11px] text-muted-foreground uppercase tracking-[0.2em]"
              style={{ fontFamily: "var(--font-mono-jetbrains), monospace" }}
            >
              Component Reference
            </span>
          </div>
          <h1 className="font-extrabold text-5xl text-foreground leading-[0.95] tracking-tight">
            Form Builder
          </h1>
          <p className="mt-3 max-w-xl text-base text-muted-foreground leading-relaxed">
            A complete showcase of every form field component available in the design system. Each
            input demonstrates real data binding, validation, and interaction patterns.
          </p>
        </div>

        <AssetFormContent />
      </ScrollArea>
    </Main>
  );
}
