import { Product } from "./types";
import { readdirSync } from "fs";
import { join } from "path";

const IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "webp"]);

function prettifyFilename(filename: string): { name: string; description: string } {
  // Strip extension
  const base = filename.replace(/\.[^.]+$/, "");
  // Replace hyphens, underscores, and parenthesized numbers with spaces
  const cleaned = base
    .replace(/\s*\(\d+\)\s*/g, "") // remove "(17)" style suffixes
    .replace(/[-_]+/g, " ")
    .trim();

  // Title case
  const name = cleaned
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");

  return { name, description: name };
}

export function scanProducts(): Product[] {
  const productsDir = join(process.cwd(), "public", "products");
  let files: string[];
  try {
    files = readdirSync(productsDir);
  } catch {
    return [];
  }

  return files
    .filter((f) => {
      const ext = f.split(".").pop()?.toLowerCase();
      return ext && IMAGE_EXTENSIONS.has(ext);
    })
    .map((f) => {
      const { name, description } = prettifyFilename(f);
      return {
        id: f, // use the full filename as the ID
        name,
        description,
        image: `/products/${f}`,
        color: "#555555",
      };
    });
}

export function getProductById(id: string): Product | undefined {
  const products = scanProducts();
  return products.find((p) => p.id === id);
}
