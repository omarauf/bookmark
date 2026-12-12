import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";
import sharp from "sharp";
import { s3Client } from "@/core/s3";
import type { Media } from "@/modules/media/schema";
import { normalizeMedia } from "@/modules/media/service";

const MAX_IMAGES = 4;
const MAX_SIDE = 768;
/** Skip frame extraction for huge files (long YouTube downloads); the thumbnail still goes in. */
const MAX_VIDEO_BYTES = 300 * 1024 * 1024;
const FRAME_POSITIONS = [0.1, 0.5, 0.9];

export type AiImage = { label: string; base64: string };

/**
 * Images the model looks at for one item: up to 4 photos or video thumbnails,
 * plus 3 frames (10%, 50%, 90%) from the first video. Missing S3 objects are skipped,
 * so an item whose media never downloaded is tagged from text only.
 */
export async function collectItemImages(media: Media[]): Promise<AiImage[]> {
  const normalized = normalizeMedia(media);
  const images: AiImage[] = [];

  for (const m of normalized) {
    if (images.length >= MAX_IMAGES) break;
    const key = m.type === "video" ? m.thumbnail : m.key;
    if (!key) continue;

    const image = await loadImage(key);
    if (image)
      images.push({ label: m.type === "video" ? "video thumbnail" : "image", base64: image });
  }

  const video = normalized.find((m) => m.type === "video");
  const raw = video && media.find((m) => m.key === video.key);
  if (video && raw && (raw.size ?? 0) <= MAX_VIDEO_BYTES) {
    const frames = await extractFrames(video.key, video.duration);
    images.push(...frames.map((base64, i) => ({ label: `video frame ${i + 1}/3`, base64 })));
  }

  return images;
}

async function loadImage(key: string) {
  const buffer = await s3Client.readBuffer(key);
  if (!buffer) return undefined;

  try {
    const jpeg = await sharp(buffer)
      .resize(MAX_SIDE, MAX_SIDE, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 75 })
      .toBuffer();
    return jpeg.toString("base64");
  } catch {
    return undefined;
  }
}

async function extractFrames(key: string, duration: number) {
  if (!duration) return [];

  const buffer = await s3Client.readBuffer(key);
  if (!buffer) return [];

  const dir = await mkdtemp(join(tmpdir(), "ai-tag-"));
  const file = join(dir, "video");

  try {
    await writeFile(file, buffer);
    const frames = await Promise.all(FRAME_POSITIONS.map((p) => grabFrame(file, duration * p)));
    return frames.filter((f): f is string => f !== undefined);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

async function grabFrame(file: string, seconds: number) {
  const proc = Bun.spawn({
    cmd: [
      ffmpegInstaller.path,
      "-v",
      "error",
      "-ss",
      seconds.toFixed(2),
      "-i",
      file,
      "-frames:v",
      "1",
      "-vf",
      `scale='min(${MAX_SIDE},iw)':-2`,
      "-q:v",
      "5",
      "-f",
      "image2pipe",
      "-vcodec",
      "mjpeg",
      "pipe:1",
    ],
    stdout: "pipe",
    stderr: "ignore",
  });

  const [output, exitCode] = await Promise.all([
    new Response(proc.stdout).arrayBuffer(),
    proc.exited,
  ]);
  if (exitCode !== 0 || output.byteLength === 0) return undefined;

  return Buffer.from(output).toString("base64");
}
