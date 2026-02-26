"use client";

import { useCallback, useState } from "react";
import {
  GenerationRecord,
  ModelId,
  SessionCosts,
  TokenUsage,
  CostDetail,
} from "@/lib/types";
import { MODELS } from "@/lib/costs";

const EMPTY_SESSION: SessionCosts = {
  generations: [],
  totalCost: 0,
  totalGenerations: 0,
  averageLatencyMs: 0,
  costPer1K: 0,
  costPer10K: 0,
};

export function useSessionCosts() {
  const [session, setSession] = useState<SessionCosts>(EMPTY_SESSION);

  const addGeneration = useCallback(
    (
      modelId: ModelId,
      latencyMs: number,
      tokens: TokenUsage,
      cost: CostDetail
    ) => {
      setSession((prev) => {
        const record: GenerationRecord = {
          modelId,
          modelLabel: MODELS[modelId].label,
          latencyMs,
          tokens,
          cost,
          timestamp: Date.now(),
        };

        const generations = [...prev.generations, record];
        const totalCost = prev.totalCost + cost.totalCost;
        const totalGenerations = prev.totalGenerations + 1;
        const totalLatency =
          prev.averageLatencyMs * prev.totalGenerations + latencyMs;
        const averageLatencyMs = totalLatency / totalGenerations;
        const avgCost = totalCost / totalGenerations;

        return {
          generations,
          totalCost,
          totalGenerations,
          averageLatencyMs,
          costPer1K: avgCost * 1000,
          costPer10K: avgCost * 10000,
        };
      });
    },
    []
  );

  const resetSession = useCallback(() => {
    setSession(EMPTY_SESSION);
  }, []);

  return { session, addGeneration, resetSession };
}
