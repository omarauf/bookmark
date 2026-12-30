import type { OriginalInfo, PurpleMedia, VideoInfo } from "./twitter";

/**
 * Tweet format served by `api.x.com/graphql/.../BookmarkTimeline` since December 2026.
 * The timeline envelope is unchanged, see `Twitter`. Only the fields we read are typed.
 */
export interface TweetResultsV2 {
  result?: TweetV2 | TweetWithVisibilityV2 | TombstoneV2;
}

export interface TweetWithVisibilityV2 {
  __typename: "TweetWithVisibilityResults";
  tweet: TweetV2;
}

export interface TombstoneV2 {
  __typename: "TweetTombstone";
}

export interface TweetV2 {
  __typename: "Tweet";
  rest_id: string;
  core: { user_results: { result: UserV2 } };
  details: { full_text: string; created_at_ms: number };
  /** `bookmark_count` is missing on quoted tweets. */
  counts: {
    bookmark_count?: number;
    favorite_count: number;
    quote_count: number;
    reply_count: number;
    retweet_count: number;
  };
  views?: { count?: string };
  media_entities2?: MediaV2[];
  quoted_tweet_results?: TweetResultsV2;
}

export interface UserV2 {
  id: string;
  rest_id: string;
  avatar: { image_url: string };
  core: { name: string; screen_name: string };
  location?: { location?: string };
  verification?: { is_blue_verified?: boolean };
}

export interface MediaV2 extends Pick<PurpleMedia, "type" | "media_url_https"> {
  original_info: Pick<OriginalInfo, "width" | "height">;
  video_info?: Pick<VideoInfo, "duration_millis" | "variants">;
}
