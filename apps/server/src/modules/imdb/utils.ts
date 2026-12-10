export function isImdbId(str: string): boolean {
  return /^tt\d+$/.test(str);
}

export function parseImdbTitleId(source: string) {
  const value = source.trim();
  const id = value.toLowerCase();
  if (isImdbId(id)) return id;

  const url = URL.parse(value.includes("://") ? value : `https://${value}`);
  if (!url || (url.protocol !== "http:" && url.protocol !== "https:")) return;
  if (!["imdb.com", "www.imdb.com", "m.imdb.com"].includes(url.hostname)) return;

  return url.pathname.match(/^\/title\/(tt\d+)(?:\/|$)/)?.[1];
}
