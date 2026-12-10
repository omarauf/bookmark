const animeIdPattern = /^0*([1-9]\d*)$/;

export function parseAnimeId(source: string) {
  const value = source.trim();
  const id = animeIdPattern.exec(value)?.[1];
  if (id) return id;

  const url = URL.parse(value.includes("://") ? value : `https://${value}`);
  if (!url || (url.protocol !== "http:" && url.protocol !== "https:")) return;
  if (url.hostname !== "myanimelist.net" && url.hostname !== "www.myanimelist.net") return;

  return url.pathname.match(/^\/anime\/0*([1-9]\d*)(?:\/|$)/)?.[1];
}
