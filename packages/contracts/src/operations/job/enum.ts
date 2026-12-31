import { z } from "zod";

export const JobTypeEnum = z.enum([
  "scrape_upload",
  "scrape_process",
  "download_media",
  "imdb_discover",
  "imdb_fetch",
  "anime_discover",
  "anime_fetch",
  "youtube_discover",
  "youtube_fetch",
  "youtube_download",
  "ai_tag_item",
]);
export type JobType = z.infer<typeof JobTypeEnum>;
export const JobTypeValues = JobTypeEnum.options as [JobType, ...JobType[]];

export const JobStatusEnum = z.enum([
  "pending",
  "processing",
  "completed",
  "failed",
  "cancelled",
  "retrying",
]);
export type JobStatus = z.infer<typeof JobStatusEnum>;
export const JobStatusValues = JobStatusEnum.options as [JobStatus, ...JobStatus[]];

export const FinishedJobStatusEnum = JobStatusEnum.extract(["completed", "failed", "cancelled"]);
export type FinishedJobStatus = z.infer<typeof FinishedJobStatusEnum>;
export const FinishedJobStatusValues = FinishedJobStatusEnum.options as [
  FinishedJobStatus,
  ...FinishedJobStatus[],
];

export const LogLevelEnum = z.enum(["debug", "info", "warn", "error"]);
export type LogLevel = z.infer<typeof LogLevelEnum>;
export const LogLevelValues = LogLevelEnum.options as [LogLevel, ...LogLevel[]];
