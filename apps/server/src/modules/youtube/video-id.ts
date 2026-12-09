const videoIdPattern = /^[\w-]{11}$/;
const youtubeHosts = ["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com"];

export function parseYoutubeVideoId(input: string) {
  const value = input.trim();
  if (videoIdPattern.test(value)) return value;

  const url = URL.parse(value.includes("://") ? value : `https://${value}`);
  if (!url || !["https:", "http:"].includes(url.protocol)) return;

  let videoId: string | null | undefined;
  if (url.hostname === "youtu.be") {
    videoId = url.pathname.match(/^\/([\w-]+)\/?$/)?.[1];
  } else if (youtubeHosts.includes(url.hostname)) {
    videoId =
      url.pathname === "/watch"
        ? url.searchParams.get("v")
        : url.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]+)\/?$/)?.[1];
  }

  return videoId && videoIdPattern.test(videoId) ? videoId : undefined;
}
