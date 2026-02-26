import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { join } from "path";
import {
  TryOnRequest,
  TryOnResponse,
  TryOnError,
  ModelId,
  TokenUsage,
} from "@/lib/types";
import { buildGeminiRequest, getGeminiEndpoint } from "@/lib/gemini";
import { calculateCostFromTokens, MODELS } from "@/lib/costs";
import { getProductById } from "@/lib/products";

const VALID_MODELS: ModelId[] = Object.keys(MODELS) as ModelId[];

function parseDataUrl(dataUrl: string): {
  mimeType: string;
  base64: string;
} | null {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], base64: match[2] };
}

async function loadProductImage(
  imagePath: string
): Promise<{ mimeType: string; base64: string }> {
  const fullPath = join(process.cwd(), "public", imagePath);
  const buffer = await readFile(fullPath);
  const base64 = buffer.toString("base64");
  const ext = imagePath.split(".").pop()?.toLowerCase();
  const mimeType =
    ext === "jpg" || ext === "jpeg" ? "image/jpeg" : `image/${ext}`;
  return { mimeType, base64 };
}

function extractTokenUsage(usageMetadata: Record<string, number>): TokenUsage {
  return {
    promptTokens: usageMetadata.promptTokenCount ?? 0,
    candidatesTokens: usageMetadata.candidatesTokenCount ?? 0,
    thoughtsTokens: usageMetadata.thoughtsTokenCount ?? 0,
    totalTokens: usageMetadata.totalTokenCount ?? 0,
  };
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<TryOnResponse | TryOnError>> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY not configured" },
      { status: 500 }
    );
  }

  let body: TryOnRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }

  const { userPhoto, productId, modelId } = body;

  if (!userPhoto || !productId || !modelId) {
    return NextResponse.json(
      { error: "Missing required fields: userPhoto, productId, modelId" },
      { status: 400 }
    );
  }

  if (!VALID_MODELS.includes(modelId)) {
    return NextResponse.json(
      { error: `Invalid model: ${modelId}` },
      { status: 400 }
    );
  }

  const product = getProductById(productId);
  if (!product) {
    return NextResponse.json(
      { error: `Unknown product: ${productId}` },
      { status: 400 }
    );
  }

  // Parse user photo
  const userData = parseDataUrl(userPhoto);
  if (!userData) {
    return NextResponse.json(
      { error: "Invalid user photo format. Expected base64 data URL." },
      { status: 400 }
    );
  }

  // Load product image from disk
  let productData: { mimeType: string; base64: string };
  try {
    productData = await loadProductImage(product.image);
  } catch {
    return NextResponse.json(
      {
        error: `Product image not found: ${product.image}. Please add the image to public/products/.`,
      },
      { status: 500 }
    );
  }

  // Build Gemini request
  const geminiBody = buildGeminiRequest(
    userData.base64,
    userData.mimeType,
    productData.base64,
    productData.mimeType
  );

  const endpoint = getGeminiEndpoint(modelId);
  const startTime = Date.now();

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(geminiBody),
    });

    const latencyMs = Date.now() - startTime;

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Gemini API error (${response.status}):`, errorText);
      return NextResponse.json(
        {
          error: `Gemini API returned ${response.status}`,
          details: errorText,
        },
        { status: 502 }
      );
    }

    const data = await response.json();

    // Extract token usage from response
    const tokens = extractTokenUsage(data.usageMetadata ?? {});
    const cost = calculateCostFromTokens(modelId, tokens);

    console.log(
      `[try-on] model=${modelId} latency=${latencyMs}ms` +
        ` prompt=${tokens.promptTokens} candidates=${tokens.candidatesTokens}` +
        ` thoughts=${tokens.thoughtsTokens} total=${tokens.totalTokens}` +
        ` input_cost=$${cost.inputCost.toFixed(5)} output_cost=$${cost.outputCost.toFixed(5)}` +
        ` total_cost=$${cost.totalCost.toFixed(5)}`
    );

    // Extract generated image from response
    const parts = data?.candidates?.[0]?.content?.parts;
    if (!parts || parts.length === 0) {
      console.error("Gemini response missing parts:", JSON.stringify(data));
      return NextResponse.json(
        { error: "No image generated. The model returned an empty response." },
        { status: 502 }
      );
    }

    // Find the image part
    const imagePart = parts.find(
      (p: { inlineData?: { mimeType: string; data: string } }) => p.inlineData
    );
    if (!imagePart?.inlineData) {
      const textPart = parts.find((p: { text?: string }) => p.text);
      console.error(
        "Gemini returned text instead of image:",
        textPart?.text ?? "no text either"
      );
      return NextResponse.json(
        {
          error: "Model did not generate an image",
          details: textPart?.text ?? "Unknown response format",
        },
        { status: 502 }
      );
    }

    const generatedImage = `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;

    return NextResponse.json({
      generatedImage,
      modelId,
      latencyMs,
      tokens,
      cost,
    });
  } catch (err) {
    const latencyMs = Date.now() - startTime;
    console.error("Gemini API fetch failed after", latencyMs, "ms:", err);
    return NextResponse.json(
      {
        error: "Failed to reach Gemini API",
        details: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 502 }
    );
  }
}
