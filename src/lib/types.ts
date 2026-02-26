export type ModelId = "gemini-2.5-flash-image" | "gemini-3-pro-image-preview";

export interface ModelOption {
  id: ModelId;
  label: string;
  description: string;
  expectedLatency: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  image: string; // path relative to /public
  color: string;
}

export interface TryOnRequest {
  userPhoto: string; // base64 data URL
  productId: string;
  modelId: ModelId;
}

export interface TokenUsage {
  promptTokens: number;
  candidatesTokens: number;
  thoughtsTokens: number;
  totalTokens: number;
}

export interface CostDetail {
  inputCost: number;
  outputCost: number;
  totalCost: number;
}

export interface TryOnResponse {
  generatedImage: string; // base64 data URL
  modelId: ModelId;
  latencyMs: number;
  tokens: TokenUsage;
  cost: CostDetail;
}

export interface TryOnError {
  error: string;
  details?: string;
}

export interface GenerationRecord {
  modelId: ModelId;
  modelLabel: string;
  latencyMs: number;
  tokens: TokenUsage;
  cost: CostDetail;
  timestamp: number;
}

export interface HistoryEntry {
  id: string;
  originalPhoto: string;
  generatedImage: string;
  productId: string;
  modelId: ModelId;
  modelLabel: string;
  latencyMs: number;
  tokens: TokenUsage;
  cost: CostDetail;
  timestamp: number;
}

export interface SessionCosts {
  generations: GenerationRecord[];
  totalCost: number;
  totalGenerations: number;
  averageLatencyMs: number;
  costPer1K: number;
  costPer10K: number;
}
