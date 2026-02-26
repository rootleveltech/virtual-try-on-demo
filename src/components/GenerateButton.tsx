"use client";

interface GenerateButtonProps {
  disabled: boolean;
  loading: boolean;
  onClick: () => void;
}

export default function GenerateButton({
  disabled,
  loading,
  onClick,
}: GenerateButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        w-full py-4 px-6 rounded-xl text-base font-semibold transition-all duration-200
        ${
          disabled || loading
            ? "bg-zinc-200 text-zinc-400 cursor-not-allowed"
            : "bg-zinc-900 text-white hover:bg-zinc-800 active:scale-[0.98] shadow-lg hover:shadow-xl"
        }
      `}
    >
      {loading ? (
        <span className="flex items-center justify-center gap-3">
          <svg
            className="animate-spin h-5 w-5"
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
          Generating...
        </span>
      ) : (
        "Try It On"
      )}
    </button>
  );
}
