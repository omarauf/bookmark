import type { TokenUsage } from "@tanstack/ai";
import type { AiTagModel } from "@workspace/contracts/ai-tagger";

/**
 * USD per 1M tokens: standard tier, short context (up to 272K input tokens).
 * Source: https://developers.openai.com/api/docs/pricing
 */
const PRICING: Record<
  AiTagModel,
  { input: number; cached: number; cacheWrite: number; output: number }
> = {
  "gpt-6.1-terra": { input: 1, cached: 0.05, cacheWrite: 1.25, output: 5 },
  "gpt-6-luna": { input: 0.1, cached: 0.01, cacheWrite: 0.125, output: 0.5 },
  "gpt-5.6-terra": { input: 2, cached: 0.2, cacheWrite: 2.5, output: 12 },
  "gpt-5.6-luna": { input: 0.2, cached: 0.02, cacheWrite: 0.25, output: 1.2 },
};

/** Estimated USD cost of one model call. Cached and cache-write tokens are part of the prompt count. */
export function estimateCost(model: AiTagModel, usage: TokenUsage) {
  const price = PRICING[model];
  const cached = usage.promptTokensDetails?.cachedTokens ?? 0;
  const cacheWrite = usage.promptTokensDetails?.cacheWriteTokens ?? 0;
  const uncached = usage.promptTokens - cached - cacheWrite;

  return (
    (uncached * price.input +
      cached * price.cached +
      cacheWrite * price.cacheWrite +
      usage.completionTokens * price.output) /
    1_000_000
  );
}
