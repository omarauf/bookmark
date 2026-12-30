import type { CreateItem } from "@workspace/contracts/item";
import type { CoauthorProducer, Media, Owner } from "@workspace/contracts/raw/instagram";

export function creatorParser(creator: Owner | CoauthorProducer): CreateItem {
  const externalId = creator.id;
  const username = creator.username;
  const name = creator.full_name;

  const url = `https://www.instagram.com/${username}/`;
  const verified = creator.is_verified;

  return {
    externalId,
    platform: "instagram",
    kind: "profile",
    url,
    caption: undefined, // TODO: can we get the bio/description of the creator?
    metadata: {
      platform: "instagram",
      kind: "profile",
      username,
      name,
      verified,
    },
  };
}

/**
 * Placeholder profile for a post Instagram sent without its author, since a post needs a creator.
 * Post ids are `<mediaId>_<authorId>`, so it keeps the real account id. The url is the post, which shows the author.
 */
export function unknownCreator(post: Media): CreateItem {
  const externalId = post.id.split("_")[1];
  if (!externalId) throw new Error(`No author id in post id ${post.id}`);

  return {
    externalId,
    platform: "instagram",
    kind: "profile",
    url: `https://www.instagram.com/p/${post.code}`,
    metadata: {
      platform: "instagram",
      kind: "profile",
      username: externalId,
      name: "Unknown",
    },
  };
}
