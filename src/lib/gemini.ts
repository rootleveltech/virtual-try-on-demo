import { ModelId } from "./types";

export function buildTryOnPrompt(): string {
  return `You are a virtual clothing swap tool. You will receive two images.

IMAGE 1 (first image): A photograph of a person. This is the ANCHOR image — treat it as ground truth.
IMAGE 2 (second image): A product photo of a Dryrobe changing robe. This is the GARMENT reference.

TASK: Produce a single output image that is an EXACT COPY of Image 1 with ONLY the person's outerwear replaced by the Dryrobe from Image 2. Nothing else changes.

## WHAT MUST NOT CHANGE (copy pixel-for-pixel from Image 1):
- The person's face, facial expression, eye direction, and mouth position
- The person's hands, fingers, fingernails, and hand positions — do NOT alter, reposition, add, or remove any fingers or hands
- The person's arms, wrists, and arm positions — keep exact same pose
- The person's legs, feet, and lower body exactly as shown
- The person's skin tone, hair color, hairstyle, and any accessories (watch, ring, glasses, hat)
- The person's body proportions, height, and build
- The entire background, environment, lighting, shadows, and camera angle
- Any objects the person is holding or interacting with

## WHAT CHANGES (and only this):
- Remove the person's current outer clothing (jacket, coat, hoodie, top layer)
- Replace it with the Dryrobe garment from Image 2
- The Dryrobe must match Image 2 exactly: same color, pattern, logo placement, zipper style, hood shape
- Drape the Dryrobe naturally on the person's existing body and pose, with realistic fabric folds and shadows consistent with Image 1's lighting

## STRICT RULES:
- Do NOT change the person's pose, hand position, or body orientation in any way
- Do NOT swap, mirror, add, or remove hands or fingers
- Do NOT change the person's face or expression
- Do NOT alter the background or crop
- Output exactly ONE photorealistic image — no collages, no side-by-side, no text

Generate the image now.`;
}

export interface GeminiRequestBody {
  contents: Array<{
    parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    >;
  }>;
  generationConfig: {
    responseModalities: string[];
  };
}

export function buildGeminiRequest(
  userPhotoBase64: string,
  userPhotoMimeType: string,
  productPhotoBase64: string,
  productPhotoMimeType: string
): GeminiRequestBody {
  return {
    contents: [
      {
        parts: [
          { text: buildTryOnPrompt() },
          {
            inlineData: {
              mimeType: userPhotoMimeType,
              data: userPhotoBase64,
            },
          },
          {
            inlineData: {
              mimeType: productPhotoMimeType,
              data: productPhotoBase64,
            },
          },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ["IMAGE", "TEXT"],
    },
  };
}

export function getGeminiEndpoint(modelId: ModelId): string {
  return `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent`;
}
