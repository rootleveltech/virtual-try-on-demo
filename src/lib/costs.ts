import { ModelId, ModelOption, TokenUsage, CostDetail } from "./types";

// Rates per 1M tokens (from https://ai.google.dev/gemini-api/docs/pricing)
interface ModelPricing {
  inputPerMillion: number;  // text/image input tokens
  outputPerMillion: number; // image output tokens
}

const PRICING: Record<ModelId, ModelPricing> = {
  "gemini-2.5-flash-image": {
    inputPerMillion: 0.30,   // $0.30 per 1M input tokens
    outputPerMillion: 30.00, // $30.00 per 1M output tokens (images)
  },
  "gemini-3-pro-image-preview": {
    inputPerMillion: 2.00,    // $2.00 per 1M input tokens
    outputPerMillion: 120.00, // $120.00 per 1M output tokens (images)
  },
};

export const MODELS: Record<ModelId, ModelOption> = {
  "gemini-2.5-flash-image": {
    id: "gemini-2.5-flash-image",
    label: "Flash",
    description: "Fast & affordable (~2-4s)",
    expectedLatency: "2-4s",
  },
  "gemini-3-pro-image-preview": {
    id: "gemini-3-pro-image-preview",
    label: "Pro",
    description: "Higher quality (~5-10s)",
    expectedLatency: "5-10s",
  },
};

export const MODEL_LIST: ModelOption[] = Object.values(MODELS);

export function calculateCostFromTokens(
  modelId: ModelId,
  tokens: TokenUsage
): CostDetail {
  const pricing = PRICING[modelId];
  const inputCost = (tokens.promptTokens / 1_000_000) * pricing.inputPerMillion;
  const outputCost =
    (tokens.candidatesTokens / 1_000_000) * pricing.outputPerMillion;
  return {
    inputCost,
    outputCost,
    totalCost: inputCost + outputCost,
  };
}

export function formatCost(cost: number): string {
  if (cost < 0.001) return `$${cost.toFixed(5)}`;
  if (cost < 0.01) return `$${cost.toFixed(4)}`;
  if (cost < 1) return `$${cost.toFixed(3)}`;
  return `$${cost.toFixed(2)}`;
}

export function formatLatency(ms: number): string {
  return `${(ms / 1000).toFixed(1)}s`;
}

export function formatTokens(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
  return `${count}`;
}
