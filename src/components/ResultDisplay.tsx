"use client";

interface ResultDisplayProps {
  originalPhoto: string;
  generatedImage: string | null;
  loading: boolean;
  onImageClick: (src: string) => void;
}

export default function ResultDisplay({
  originalPhoto,
  generatedImage,
  loading,
  onImageClick,
}: ResultDisplayProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-zinc-500">Original</label>
        <button
          onClick={() => onImageClick(originalPhoto)}
          className="aspect-[3/4] rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200 cursor-zoom-in"
        >
          <img
            src={originalPhoto}
            alt="Original photo"
            className="w-full h-full object-cover"
          />
        </button>
      </div>
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-zinc-500">Generated</label>
        <div className="aspect-[3/4] rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200 flex items-center justify-center">
          {loading ? (
            <div className="flex flex-col items-center gap-3 text-zinc-400">
              <svg
                className="animate-spin h-8 w-8"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              <span className="text-sm">Generating try-on...</span>
            </div>
          ) : generatedImage ? (
            <button
              onClick={() => onImageClick(generatedImage)}
              className="w-full h-full cursor-zoom-in"
            >
              <img
                src={generatedImage}
                alt="Generated try-on result"
                className="w-full h-full object-cover"
              />
            </button>
          ) : (
            <span className="text-sm text-zinc-400">
              Result will appear here
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
