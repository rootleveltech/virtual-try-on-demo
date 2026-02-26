import { NextResponse } from "next/server";
import { readdirSync } from "fs";
import { join } from "path";

export const dynamic = "force-dynamic";

const IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "webp"]);

export interface PersonPreset {
  id: string;
  image: string;
  label: string;
}

function prettifyFilename(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "");
  const cleaned = base
    .replace(/\s*\(\d+\)\s*/g, "")
    .replace(/[-_]+/g, " ")
    .trim();
  return cleaned
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

export async function GET() {
  const peopleDir = join(process.cwd(), "public", "people");
  let files: string[];
  try {
    files = readdirSync(peopleDir);
  } catch {
    return NextResponse.json([]);
  }

  const people: PersonPreset[] = files
    .filter((f) => {
      const ext = f.split(".").pop()?.toLowerCase();
      return ext && IMAGE_EXTENSIONS.has(ext);
    })
    .map((f) => ({
      id: f,
      image: `/people/${f}`,
      label: prettifyFilename(f),
    }));

  return NextResponse.json(people);
}
