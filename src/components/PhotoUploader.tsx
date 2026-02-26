"use client";

import { useCallback, useRef, useState } from "react";

export interface PersonPreset {
  id: string;
  image: string;
  label: string;
}

interface PhotoUploaderProps {
  photo: string | null;
  presets: PersonPreset[];
  onPhotoChange: (dataUrl: string | null) => void;
}

export default function PhotoUploader({
  photo,
  presets,
  onPhotoChange,
}: PhotoUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      setSelectedPreset(null);
      const reader = new FileReader();
      reader.onload = (e) => {
        onPhotoChange(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    },
    [onPhotoChange]
  );

  const handlePresetClick = (preset: PersonPreset) => {
    setSelectedPreset(preset.id);
    // Load the preset image as a data URL so it can be sent to the API
    fetch(preset.image)
      .then((r) => r.blob())
      .then((blob) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          onPhotoChange(e.target?.result as string);
        };
        reader.readAsDataURL(blob);
      });
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleClick = () => inputRef.current?.click();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPhotoChange(null);
    setSelectedPreset(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-zinc-600">Your Photo</label>

      {/* Preset person photos */}
      {presets.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-zinc-400">Quick select</span>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {presets.map((preset) => (
              <button
                key={preset.id}
                onClick={() => handlePresetClick(preset)}
                className={`
                  flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-all duration-200
                  ${
                    selectedPreset === preset.id
                      ? "border-blue-500 shadow-sm"
                      : "border-zinc-200 hover:border-zinc-300"
                  }
                `}
                title={preset.label}
              >
                <img
                  src={preset.image}
                  alt={preset.label}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Drop zone / preview */}
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`
          relative flex flex-col items-center justify-center
          w-full aspect-[3/4] rounded-xl border-2 border-dashed
          cursor-pointer transition-all duration-200 overflow-hidden
          ${
            isDragging
              ? "border-blue-400 bg-blue-50"
              : photo
              ? "border-zinc-300 bg-zinc-50"
              : "border-zinc-300 bg-zinc-50 hover:border-zinc-400 hover:bg-zinc-100"
          }
        `}
      >
        {photo ? (
          <>
            <img
              src={photo}
              alt="Uploaded photo"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <button
              onClick={handleRemove}
              className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center rounded-full bg-black/60 text-white text-sm hover:bg-black/80 transition-colors"
            >
              x
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 p-4 text-center">
            <div className="w-12 h-12 rounded-full bg-zinc-200 flex items-center justify-center">
              <svg
                className="w-6 h-6 text-zinc-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 16v-8m-4 4h8m5 4.5V7.5a2 2 0 00-2-2h-3.18a2 2 0 01-1.66-.9l-.82-1.2a2 2 0 00-1.66-.9H8.32a2 2 0 00-1.66.9l-.82 1.2a2 2 0 01-1.66.9H1a2 2 0 00-2 2v9a2 2 0 002 2h18a2 2 0 002-2z"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-zinc-600">
              Drop a photo here
            </p>
            <p className="text-xs text-zinc-400">or click to browse</p>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </div>
  );
}
