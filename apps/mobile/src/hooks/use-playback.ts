import { useEffect, useState } from "react";

import { useLibrary } from "@/data/store";

/** Stands in for a video player: a clock that runs while the post is on screen and loops. */
export function usePlayback(duration: number, isActive: boolean) {
  const { settings } = useLibrary();
  const [isPlaying, setIsPlaying] = useState(settings.autoplay);
  const [isMuted, setIsMuted] = useState(settings.muted);
  const [position, setPosition] = useState(0);

  useEffect(() => {
    if (!isActive || !isPlaying) return;
    const timer = setInterval(() => setPosition((now) => (now + 1) % (duration + 1)), 1000);
    return () => clearInterval(timer);
  }, [isActive, isPlaying, duration]);

  return {
    position,
    isPlaying,
    isMuted,
    togglePlaying: () => setIsPlaying((now) => !now),
    toggleMuted: () => setIsMuted((now) => !now),
  };
}
