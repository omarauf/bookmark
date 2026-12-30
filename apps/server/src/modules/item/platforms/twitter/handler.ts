import type { CreateItem } from "@workspace/contracts/item";
import type { DownloadMediaPayload } from "@workspace/contracts/job";
import type { Platform } from "@workspace/contracts/platform";
import type { TweetResults, Twitter } from "@workspace/contracts/raw/twitter";
import type { TweetResultsV2 } from "@workspace/contracts/raw/twitter-v2";
import type { CreateRelation } from "@workspace/contracts/relation";
import { type ScrapePayload, ScrapePayloadSchema } from "@workspace/contracts/scrape";
import type { PlatformHandler } from "@/core/platform";
import { jsonParse } from "@/utils/object";
import { relation } from "../common/relation";
import { getCreator, getTweet } from "./parser/common";
import { creatorParser } from "./parser/creator";
import { postParser } from "./parser/post";
import { creatorParserV2, getTweetV2, isTweetV2, postParserV2 } from "./parser/v2";

export class TwitterHandler implements PlatformHandler {
  platform: Platform = "twitter";

  validate(data: string): { valid: number; invalid: number } {
    const jsonData = jsonParse<Twitter[]>(data) || [];

    let valid = 0;
    let invalid = 0;

    for (const post of jsonData) {
      for (const item of post.data.bookmark_timeline_v2.timeline.instructions) {
        for (const entry of item.entries) {
          if (entry.content.itemContent?.tweet_results === undefined) {
            continue;
          }
          const parsed = this._parse(entry.content.itemContent?.tweet_results);
          if (parsed) valid++;
          else invalid++;
        }
      }
    }

    return { valid, invalid };
  }

  parse(data: string): ScrapePayload {
    const jsonData = jsonParse<Twitter[]>(data);

    if (jsonData === undefined) {
      return { items: [], invalidItems: [], relations: [], downloadTasks: [] };
    }

    const entries = jsonData
      .flatMap((post) => post.data.bookmark_timeline_v2.timeline.instructions)
      .flatMap((item) => item.entries);

    const results: ScrapePayload[] = [];

    for (const entry of entries) {
      if (entry.content.itemContent?.tweet_results === undefined) {
        results.push({ items: [], invalidItems: [entry], relations: [], downloadTasks: [] });
        continue;
      }
      const parsed = this._parse(entry.content.itemContent?.tweet_results);
      results.push(parsed);
    }

    return {
      items: results.flatMap((r) => r.items),
      invalidItems: results.flatMap((r) => r.invalidItems),
      relations: results.flatMap((r) => r.relations),
      downloadTasks: results.flatMap((r) => r.downloadTasks),
    };
  }

  private _parse(data: TweetResults | TweetResultsV2): ScrapePayload {
    const { tweet, creator, quotedItem } = isTweetV2(data)
      ? this.readV2(data)
      : {
          tweet: postParser(getTweet(data)),
          creator: creatorParser(getCreator(data)),
          quotedItem: this.getQuotedTweet(data),
        };
    const createdRelations = relation(tweet.item, creator.item, "created_by");

    const items: CreateItem[] = [tweet.item, creator.item];
    const relations: CreateRelation[] = [...createdRelations];
    const downloadTasks: DownloadMediaPayload[] = [...tweet.media, creator.media];

    if (quotedItem) {
      const { quotedTweet, quotedCreator } = quotedItem;
      const quotedRelations = relation(tweet.item, quotedTweet.item, "quoted");
      const creatorRelations = relation(quotedTweet.item, quotedCreator.item, "created_by");

      items.push(quotedTweet.item, quotedCreator.item);
      relations.push(...quotedRelations, ...creatorRelations);
      downloadTasks.push(...quotedTweet.media, quotedCreator.media);
    }

    const payload = { items, invalidItems: [], relations, downloadTasks };

    const result = ScrapePayloadSchema.safeParse(payload);
    if (!result.success) {
      return { items: [], invalidItems: [data], relations: [], downloadTasks: [] };
    }

    return result.data;
  }

  private readV2(data: TweetResultsV2) {
    const tweet = getTweetV2(data);
    if (!tweet) throw new Error("Unable to parse tweet");
    const quoted = tweet.quoted_tweet_results && getTweetV2(tweet.quoted_tweet_results);

    return {
      tweet: postParserV2(tweet),
      creator: creatorParserV2(tweet.core.user_results.result),
      quotedItem: quoted && {
        quotedTweet: postParserV2(quoted),
        quotedCreator: creatorParserV2(quoted.core.user_results.result),
      },
    };
  }

  private getQuotedTweet(tweet: TweetResults) {
    if (tweet.result?.quoted_status_result?.result) {
      const q = tweet.result.quoted_status_result.result;
      if (q.tombstone === undefined) {
        const quotedTweet = postParser(q);
        const quotedCreator = creatorParser(q.core?.user_results);

        return { quotedTweet, quotedCreator };
      }
    }

    return undefined;
  }
}
