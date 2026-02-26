"use client";

import { HistoryEntry } from "@/lib/types";
import { MODELS, formatCost, formatLatency } from "@/lib/costs";

interface GalleryProps {
  entries: HistoryEntry[];
  onImageClick: (src: string) => void;
}

export default function Gallery({ entries, onImageClick }: GalleryProps) {
  if (entries.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-zinc-600">
          Past Generations
        </label>
        <span className="text-xs text-zinc-400">
          {entries.length} image{entries.length !== 1 ? "s" : ""}
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {entries
          .slice()
          .reverse()
          .map((entry) => {
            const model = MODELS[entry.modelId];
            const time = new Date(entry.timestamp);
            const timeStr = time.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <div
                key={entry.id}
                className="flex flex-col gap-1.5 rounded-xl border border-zinc-200 bg-white p-2 hover:shadow-sm transition-shadow"
              >
                <button
                  onClick={() => onImageClick(entry.generatedImage)}
                  className="aspect-[3/4] rounded-lg overflow-hidden bg-zinc-100 cursor-zoom-in"
                >
                  <img
                    src={entry.generatedImage}
                    alt="Generated try-on"
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="px-0.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-700">
                      {model?.label ?? entry.modelId}
                    </span>
                    <span className="text-xs text-zinc-400">{timeStr}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-500">
                      {formatLatency(entry.latencyMs)}
                    </span>
                    <span className="text-xs font-mono text-zinc-500">
                      {formatCost(entry.cost.totalCost)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
