export function formatLabel(value: string) {
  return value
    .split("_")
    .map((word, index) => {
      if (word === "imdb") return "IMDb";
      if (word === "youtube") return "YouTube";
      return index === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word;
    })
    .join(" ");
}
