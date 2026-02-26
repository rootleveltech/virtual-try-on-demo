"use client";

import { ModelId } from "@/lib/types";
import { MODEL_LIST } from "@/lib/costs";

interface ModelSelectorProps {
  selectedModel: ModelId;
  onSelect: (id: ModelId) => void;
}

export default function ModelSelector({
  selectedModel,
  onSelect,
}: ModelSelectorProps) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-zinc-600">Model</label>
      <div className="flex gap-2">
        {MODEL_LIST.map((model) => (
          <button
            key={model.id}
            onClick={() => onSelect(model.id)}
            className={`
              flex-1 flex flex-col items-center gap-1 py-3 px-4 rounded-lg border-2 transition-all duration-200
              ${
                selectedModel === model.id
                  ? "border-blue-500 bg-blue-50"
                  : "border-zinc-200 bg-white hover:border-zinc-300"
              }
            `}
          >
            <span className="text-sm font-semibold text-zinc-800">
              {model.label}
            </span>
            <span className="text-xs text-zinc-500">{model.description}</span>
            <span className="text-xs font-mono text-zinc-400">
              {model.expectedLatency}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
