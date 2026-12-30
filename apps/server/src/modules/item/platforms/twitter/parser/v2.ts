import type { CreateItem } from "@workspace/contracts/item";
import type { DownloadMediaPayload } from "@workspace/contracts/job";
import type { TweetResults } from "@workspace/contracts/raw/twitter";
import type { TweetResultsV2, TweetV2, UserV2 } from "@workspace/contracts/raw/twitter-v2";
import { mediaParser } from "./media";

/** Tells the current X tweet format apart from the one in older scrapes. */
export function isTweetV2(data: TweetResults | TweetResultsV2): data is TweetResultsV2 {
  const result = data.result;
  if (!result) return false;
  return "details" in (("tweet" in result && result.tweet) || result);
}

/** Unwraps a tweet, or returns undefined when it was deleted or is unavailable. */
export function getTweetV2({ result }: TweetResultsV2): TweetV2 | undefined {
  if (!result) return undefined;
  if ("tweet" in result) return result.tweet;
  return "details" in result ? result : undefined;
}

export function postParserV2(tweet: TweetV2): { item: CreateItem; media: DownloadMediaPayload[] } {
  const { rest_id: postId, details, counts } = tweet;

  return {
    item: {
      externalId: postId,
      url: `https://x.com/${tweet.core.user_results.result.core.screen_name}/status/${postId}`,
      publishedAt: new Date(details.created_at_ms),
      kind: "post",
      platform: "twitter",
      caption: details.full_text.replace(/https:\/\/t\.co\/\S+/g, ""),
      metadata: {
        kind: "post",
        platform: "twitter",
        views: Number(tweet.views?.count ?? 0),
        likes: counts.favorite_count,
        quotes: counts.quote_count,
        replies: counts.reply_count,
        retweets: counts.retweet_count,
        bookmarks: counts.bookmark_count ?? 0,
      },
    },
    media: mediaParser(postId, tweet.media_entities2 ?? []),
  };
}

/** X no longer sends the account creation date, so `publishedAt` is left out. */
export function creatorParserV2(user: UserV2): { item: CreateItem; media: DownloadMediaPayload } {
  const { screen_name: username, name } = user.core;

  return {
    item: {
      externalId: user.id,
      platform: "twitter",
      kind: "profile",
      url: `https://x.com/${username}`,
      metadata: {
        platform: "twitter",
        kind: "profile",
        username,
        name,
        verified: user.verification?.is_blue_verified,
        location: user.location?.location || undefined,
      },
    },
    media: {
      externalId: user.id,
      url: user.avatar.image_url,
      platform: "twitter",
      key: `twitter/avatar/${user.id}.jpg`,
      type: "image",
    },
  };
}
