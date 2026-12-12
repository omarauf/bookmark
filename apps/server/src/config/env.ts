import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  CORS_ORIGIN: z.string().transform((v) => {
    if (v.includes(",")) return v.split(",").map((s) => s.trim());
    return [v.trim()];
  }),
  DATABASE_URL: z.string(),
  BETTER_AUTH_URL: z.string(),
  BETTER_AUTH_SECRET: z.string(),
  DOMAIN: z.string().default("localhost"),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  SUPER_ADMIN_EMAIL: z.email().min(1, "SUPER_ADMIN_EMAIL is required"),
  SUPER_ADMIN_PASSWORD: z.string().min(8, "SUPER_ADMIN_PASSWORD must be at least 8 characters"),
  S3_REGION: z.string().min(1, "S3_REGION is required"),
  S3_ENDPOINT: z.string().min(1, "S3_ENDPOINT is required"),
  S3_ACCESS_KEY: z.string().min(1, "S3_ACCESS_KEY is required"),
  S3_SECRET_KEY: z.string().min(1, "S3_SECRET_KEY is required"),
  S3_BUCKET_NAME: z.string().min(1, "S3_BUCKET_NAME is required"),
  CLIENT_TIMEZONE: z.union([z.string(), z.number().min(1, "CLIENT_TIMEZONE is required")]),
  OMDB_API_KEY: z.string().min(1, "OMDB_API_KEY is required"),
  TMDB_API_KEY: z.string().min(1, "TMDB_API_KEY is required"),
  MAL_CLIENT_ID: z.string().min(1, "MAL_CLIENT_ID is required"),
  YOUTUBE_API_KEY: z.string().min(1, "YOUTUBE_API_KEY is required"),
  OPENAI_API_KEY: z.string().optional(),
});

export const env = envSchema.parse(process.env);
