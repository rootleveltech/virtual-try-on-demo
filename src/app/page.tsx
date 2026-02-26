"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import PhotoUploader, { PersonPreset } from "@/components/PhotoUploader";
import ProductSelector from "@/components/ProductSelector";
import ModelSelector from "@/components/ModelSelector";
import GenerateButton from "@/components/GenerateButton";
import ResultDisplay from "@/components/ResultDisplay";
import CostBreakdown from "@/components/CostBreakdown";
import ImageModal from "@/components/ImageModal";
import Gallery from "@/components/Gallery";
import { useSessionCosts } from "@/hooks/useSessionCosts";
import { MODELS } from "@/lib/costs";
import {
  ModelId,
  Product,
  TokenUsage,
  CostDetail,
  HistoryEntry,
  TryOnResponse,
  TryOnError,
} from "@/lib/types";

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [people, setPeople] = useState<PersonPreset[]>([]);
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] =
    useState<ModelId>("gemini-2.5-flash-image");
  const [loading, setLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [lastModelId, setLastModelId] = useState<ModelId | null>(null);
  const [lastLatencyMs, setLastLatencyMs] = useState<number | null>(null);
  const [lastTokens, setLastTokens] = useState<TokenUsage | null>(null);
  const [lastCost, setLastCost] = useState<CostDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [modalImage, setModalImage] = useState<string | null>(null);

  const { session, addGeneration } = useSessionCosts();

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then(setProducts)
      .catch(() => {});
    fetch("/api/people")
      .then((r) => r.json())
      .then(setPeople)
      .catch(() => {});
  }, []);

  const canGenerate = !!userPhoto && !!selectedProduct && !loading;

  const handleGenerate = async () => {
    if (!userPhoto || !selectedProduct) return;

    setLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const res = await fetch("/api/try-on", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userPhoto,
          productId: selectedProduct,
          modelId: selectedModel,
        }),
      });

      const data: TryOnResponse | TryOnError = await res.json();

      if (!res.ok || "error" in data) {
        const errData = data as TryOnError;
        setError(
          errData.error + (errData.details ? `: ${errData.details}` : "")
        );
        return;
      }

      const result = data as TryOnResponse;
      setGeneratedImage(result.generatedImage);
      setLastModelId(result.modelId);
      setLastLatencyMs(result.latencyMs);
      setLastTokens(result.tokens);
      setLastCost(result.cost);
      addGeneration(result.modelId, result.latencyMs, result.tokens, result.cost);

      // Add to history
      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        originalPhoto: userPhoto,
        generatedImage: result.generatedImage,
        productId: selectedProduct,
        modelId: result.modelId,
        modelLabel: MODELS[result.modelId].label,
        latencyMs: result.latencyMs,
        tokens: result.tokens,
        cost: result.cost,
        timestamp: Date.now(),
      };
      setHistory((prev) => [...prev, entry]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 flex flex-col gap-8">
        {/* Input section */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.5fr] gap-6">
          <PhotoUploader
            photo={userPhoto}
            presets={people}
            onPhotoChange={setUserPhoto}
          />
          <div className="flex flex-col gap-6">
            <ProductSelector
              products={products}
              selectedId={selectedProduct}
              onSelect={setSelectedProduct}
            />
            <ModelSelector
              selectedModel={selectedModel}
              onSelect={setSelectedModel}
            />
          </div>
        </div>

        <GenerateButton
          disabled={!canGenerate}
          loading={loading}
          onClick={handleGenerate}
        />

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p className="font-medium">Generation failed</p>
            <p className="mt-1 text-red-600">{error}</p>
          </div>
        )}

        {(generatedImage || loading) && userPhoto && (
          <ResultDisplay
            originalPhoto={userPhoto}
            generatedImage={generatedImage}
            loading={loading}
            onImageClick={setModalImage}
          />
        )}

        <CostBreakdown
          lastModelId={lastModelId}
          lastLatencyMs={lastLatencyMs}
          lastTokens={lastTokens}
          lastCost={lastCost}
          session={session}
        />

        <Gallery entries={history} onImageClick={setModalImage} />
      </main>

      {modalImage && (
        <ImageModal
          src={modalImage}
          alt="Full-size image"
          onClose={() => setModalImage(null)}
        />
      )}
    </div>
  );
}
