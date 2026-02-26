"use client";

import { SessionCosts, ModelId, TokenUsage, CostDetail } from "@/lib/types";
import { MODELS, formatCost, formatLatency, formatTokens } from "@/lib/costs";

interface CostBreakdownProps {
  lastModelId: ModelId | null;
  lastLatencyMs: number | null;
  lastTokens: TokenUsage | null;
  lastCost: CostDetail | null;
  session: SessionCosts;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-xs text-zinc-400">{label}</span>
      <span className="text-sm font-semibold text-zinc-700">{value}</span>
    </div>
  );
}

export default function CostBreakdown({
  lastModelId,
  lastLatencyMs,
  lastTokens,
  lastCost,
  session,
}: CostBreakdownProps) {
  if (session.totalGenerations === 0) return null;

  const model = lastModelId ? MODELS[lastModelId] : null;

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 flex flex-col gap-3">
      {/* Last generation details */}
      {lastModelId && lastLatencyMs !== null && lastTokens && lastCost && (
        <div className="flex flex-col gap-2 pb-3 border-b border-zinc-200">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Stat label="Model" value={model?.label ?? lastModelId} />
            <Stat label="Latency" value={formatLatency(lastLatencyMs)} />
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Stat
              label="Input tokens"
              value={formatTokens(lastTokens.promptTokens)}
            />
            <Stat
              label="Output tokens"
              value={formatTokens(lastTokens.candidatesTokens)}
            />
            {lastTokens.thoughtsTokens > 0 && (
              <Stat
                label="Thinking tokens"
                value={formatTokens(lastTokens.thoughtsTokens)}
              />
            )}
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Stat label="Input cost" value={formatCost(lastCost.inputCost)} />
            <Stat label="Output cost" value={formatCost(lastCost.outputCost)} />
            <Stat
              label="Total this gen"
              value={formatCost(lastCost.totalCost)}
            />
          </div>
        </div>
      )}

      {/* Session cumulative */}
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <Stat
          label="Session total"
          value={`${session.totalGenerations} gen${
            session.totalGenerations !== 1 ? "s" : ""
          } / ${formatCost(session.totalCost)}`}
        />
        <Stat
          label="Avg latency"
          value={formatLatency(session.averageLatencyMs)}
        />
        <Stat
          label="Cost per 1K try-ons"
          value={formatCost(session.costPer1K)}
        />
        <Stat
          label="Cost per 10K try-ons"
          value={formatCost(session.costPer10K)}
        />
      </div>
    </div>
  );
}
