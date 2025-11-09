import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

export async function GET(request: Request, { params }: { params: { slug: string } }) {
  const key = `${request.headers.get("x-forwarded-for") ?? "anon"}:product:${params.slug}`;
  const limit = rateLimit(key, 30, 60_000);
  if (!limit.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: {
      brand: true,
      categories: true,
      variants: true,
      compatibility: true
    }
  });

  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ product });
}
