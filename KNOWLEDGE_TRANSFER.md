# Dryrobe Virtual Try-On Demo — Knowledge Transfer

## What This Is

A single-page web application that demonstrates AI-powered virtual try-on for Dryrobe products. Users upload a photo of themselves, select a Dryrobe product, choose between two AI model tiers (fast/cheap vs premium), and see a generated image of themselves wearing the product. Per-generation cost and latency are displayed in the UI to help evaluate unit economics.

## Why It Was Built This Way

### Single-Page Next.js App
We chose Next.js with App Router because it provides both the frontend and backend (API routes) in a single project. No separate backend server is needed — the Gemini API key stays safely on the server side via the `/api/try-on` route, while the frontend is a straightforward React app.

### No External Dependencies Beyond Next.js
The Gemini API is called with native `fetch()` from the API route — no Google SDK needed. This keeps the dependency footprint minimal and the project easy to maintain.

### Two Model Tiers
Two Gemini models are configured to let Dryrobe compare cost vs quality:
- **Flash** (`gemini-2.5-flash-preview-native-audio-dialog`): ~$0.039/image, 2-4s latency
- **Pro** (`gemini-2.0-flash-exp`): ~$0.134/image, 5-10s latency

The cost breakdown panel shows per-generation and session-cumulative costs, plus projections at 1K and 10K scale — useful for the business case.

### Image Handling
- **User photos** are read client-side via `FileReader.readAsDataURL()` and sent as base64 to the API route
- **Product images** are stored in `public/products/` and loaded server-side from disk — they are never sent by the client, keeping the request smaller and product assets controlled

### Prompt Strategy
The prompt in `src/lib/gemini.ts` sends both images (person + product) to Gemini with explicit instructions to:
1. Preserve the person's identity (face, body, skin tone)
2. Accurately render the specific Dryrobe (color, pattern, logo)
3. Keep the original background and lighting
4. Output a single photorealistic image

This prompt is a single template function, making it easy to iterate on wording without touching other code.

## How It Works

### Architecture Flow

```
Browser                           Server (API Route)                    Gemini API
  |                                     |                                    |
  |  POST /api/try-on                   |                                    |
  |  { userPhoto, productId, modelId }  |                                    |
  |  ---------------------------------> |                                    |
  |                                     |  Load product image from disk      |
  |                                     |  Build prompt + two images         |
  |                                     |  POST generateContent              |
  |                                     |  --------------------------------> |
  |                                     |                                    |
  |                                     |  <--- generated image (base64) --- |
  |                                     |  Calculate cost, measure latency   |
  |  <--- { generatedImage, cost,       |                                    |
  |         latencyMs, modelId }        |                                    |
```

### Project Structure

```
src/
├── app/
│   ├── layout.tsx           # Root layout with metadata and fonts
│   ├── page.tsx             # Main page — all state and orchestration
│   ├── globals.css          # Tailwind + brand theming
│   └── api/try-on/route.ts  # POST handler for Gemini API calls
├── components/
│   ├── Header.tsx           # Top bar with branding
│   ├── PhotoUploader.tsx    # Drag-and-drop photo upload with preview
│   ├── ProductSelector.tsx  # Product card grid with selection state
│   ├── ModelSelector.tsx    # Flash vs Pro toggle
│   ├── GenerateButton.tsx   # CTA button with loading spinner
│   ├── ResultDisplay.tsx    # Side-by-side original vs generated
│   └── CostBreakdown.tsx    # Per-gen + session cost metrics
├── hooks/
│   └── useSessionCosts.ts   # Cumulative session cost tracking
└── lib/
    ├── types.ts             # Shared TypeScript interfaces
    ├── gemini.ts            # Prompt template + Gemini API helpers
    ├── costs.ts             # Pricing constants + formatters
    └── products.ts          # Product catalog data
```

### Key Files

- **`src/app/page.tsx`** — The main orchestrator. Holds all page state (photo, product, model, results) and wires together all components. This is where you'd look to change the flow.
- **`src/app/api/try-on/route.ts`** — The server-side API route. Validates inputs, loads product images from disk, builds the Gemini request, makes the API call, extracts the generated image, and returns it with cost/latency data.
- **`src/lib/gemini.ts`** — Contains the prompt template. Edit `buildTryOnPrompt()` to tune the AI's output quality.
- **`src/lib/costs.ts`** — Pricing data for each model. Update `costPerImage` values if Gemini pricing changes.
- **`src/lib/products.ts`** — Product catalog. Add/remove products here and place corresponding images in `public/products/`.

## How to Set Up and Run

### Prerequisites
- Node.js 18+
- A Gemini API key (get one at https://aistudio.google.com/apikey)

### Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure API key:**
   ```bash
   cp .env.local.example .env.local
   # Edit .env.local and add your GEMINI_API_KEY
   ```

3. **Add product images:**
   Place 2-3 Dryrobe product images (PNG or JPG) in `public/products/` with filenames matching the IDs in `src/lib/products.ts`:
   - `advance-black.png`
   - `advance-navy.png`
   - `advance-camo.png`

4. **Run the dev server:**
   ```bash
   npm run dev
   ```

5. **Open http://localhost:3000** and try it out.

## How to Customize

### Add a new product
1. Add the image to `public/products/`
2. Add an entry to the `PRODUCTS` array in `src/lib/products.ts`

### Change the AI prompt
Edit `buildTryOnPrompt()` in `src/lib/gemini.ts`. The prompt is self-contained — no other files need to change.

### Update pricing
Edit the `costPerImage` values in `src/lib/costs.ts`. The cost display will update automatically.

### Add a new model
1. Add the model ID to the `ModelId` type union in `src/lib/types.ts`
2. Add the model config to the `MODELS` record in `src/lib/costs.ts`

## Cost Estimates at Scale

Based on current Gemini pricing:

| Scale | Flash ($0.039/gen) | Pro ($0.134/gen) |
|-------|-------------------|------------------|
| 1,000 try-ons | $39 | $134 |
| 10,000 try-ons | $390 | $1,340 |
| 100,000 try-ons | $3,900 | $13,400 |

These are output-cost estimates. Input costs (~1500 tokens per request) add roughly $0.001-0.003 per generation and are negligible at scale.
