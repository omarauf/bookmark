import { useEffect, useState } from "react";

/** Stands in for a server job: runs for a moment, then reports done. */
export function useFakeJob(onDone?: () => void) {
  const [status, setStatus] = useState<"idle" | "running" | "done">("idle");

  useEffect(() => {
    if (status !== "running") return;
    const timer = setTimeout(() => {
      setStatus("done");
      onDone?.();
    }, 1500);
    return () => clearTimeout(timer);
  }, [status, onDone]);

  return { status, start: () => setStatus("running") };
}
