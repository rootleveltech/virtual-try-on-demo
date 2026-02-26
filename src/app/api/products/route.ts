import { NextResponse } from "next/server";
import { scanProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function GET() {
  const products = scanProducts();
  return NextResponse.json(products);
}
