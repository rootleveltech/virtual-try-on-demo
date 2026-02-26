"use client";

import { Product } from "@/lib/types";
import { useState } from "react";

interface ProductSelectorProps {
  products: Product[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

function ProductCard({
  product,
  selected,
  onSelect,
}: {
  product: Product;
  selected: boolean;
  onSelect: () => void;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <button
      onClick={onSelect}
      className={`
        relative flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all duration-200
        ${
          selected
            ? "border-blue-500 bg-blue-50 shadow-sm"
            : "border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-sm"
        }
      `}
    >
      <div className="w-full aspect-[3/4] rounded-lg overflow-hidden bg-zinc-100 flex items-center justify-center">
        {imgError ? (
          <div className="w-full h-full flex items-center justify-center text-xs text-zinc-400 bg-zinc-200">
            <span>No image</span>
          </div>
        ) : (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-contain"
            onError={() => setImgError(true)}
          />
        )}
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold text-zinc-800">{product.name}</p>
        <p className="text-xs text-zinc-500">{product.description}</p>
      </div>
      {selected && (
        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
          <svg
            className="w-3 h-3 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
      )}
    </button>
  );
}

export default function ProductSelector({
  products,
  selectedId,
  onSelect,
}: ProductSelectorProps) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-zinc-600">
        Pick a Dryrobe
      </label>
      {products.length === 0 ? (
        <p className="text-sm text-zinc-400 py-4 text-center">
          No product images found. Add images to public/products/.
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              selected={selectedId === product.id}
              onSelect={() => onSelect(product.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
