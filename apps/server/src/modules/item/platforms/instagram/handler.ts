import type { Platform } from "@workspace/contracts/platform";
import type { Instagram, Media } from "@workspace/contracts/raw/instagram";
import { type ScrapePayload, ScrapePayloadSchema } from "@workspace/contracts/scrape";
import type { PlatformHandler } from "@/core/platform";
import { jsonParse } from "@/utils/object";
import { relation } from "../common/relation";
import { toDownloadTasks } from "./download-job";
import { creatorParser, unknownCreator } from "./parser/creator";
import { postParser } from "./parser/post";
import { taggedCreatorParser } from "./parser/tagged-creator";

export class InstagramHandler implements PlatformHandler {
  platform: Platform = "instagram";

  validate(data: string): { valid: number; invalid: number } {
    const jsonData = jsonParse<Instagram[]>(data) || [];

    let valid = 0;
    let invalid = 0;

    for (const post of jsonData) {
      for (const item of post.items ?? []) {
        const parsed = this._parse(item.media);
        if (parsed.items.length > 0) valid++;
        else invalid++;
      }
    }

    return { valid, invalid };
  }

  parse(data: string): ScrapePayload {
    const jsonData = jsonParse<Instagram[]>(data);

    if (jsonData === undefined) {
      return { items: [], invalidItems: [], relations: [], downloadTasks: [] };
    }

    const results = jsonData
      .flatMap((post) => post.items)
      .flatMap((item) => item.media)
      .map((media) => this._parse(media))
      .filter(Boolean) as ScrapePayload[];

    return {
      items: results.flatMap((r) => r.items),
      invalidItems: results.flatMap((r) => r.invalidItems),
      relations: results.flatMap((r) => r.relations),
      downloadTasks: results.flatMap((r) => r.downloadTasks),
    };
  }

  private _parse(post: Media): ScrapePayload {
    if (!post) return { items: [], invalidItems: [post], relations: [], downloadTasks: [] };

    const taggedCreators = taggedCreatorParser(post.usertags);
    const creator = post.user ? creatorParser(post.user) : unknownCreator(post);
    const postItem = postParser(post);

    const downloadTasks = toDownloadTasks(post);

    const taggedRelations = relation(
      postItem,
      taggedCreators.map((t) => ({
        x: t.x,
        y: t.y,
        externalId: t.creator.externalId,
      })),
      "tagged",
    );

    const createdRelations = relation(postItem, creator, "created_by");

    const items = [postItem, creator, ...taggedCreators.map((t) => t.creator)];
    const relations = [...taggedRelations, ...createdRelations];

    const payload = { items, invalidItems: [], relations, downloadTasks };

    const result = ScrapePayloadSchema.safeParse(payload);
    if (!result.success) {
      return { items: [], invalidItems: [post], relations: [], downloadTasks: [] };
    }

    return result.data;
  }
}
