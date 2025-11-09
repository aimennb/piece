import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

const querySchema = z.object({
  q: z.string().optional(),
  brand: z.string().optional(),
  category: z.string().optional(),
  min: z.coerce.number().optional(),
  max: z.coerce.number().optional(),
  oem: z.string().optional(),
  sort: z.enum(["price_asc", "price_desc", "newest"]).optional()
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const key = `${request.headers.get("x-forwarded-for") ?? "anon"}:products:${url.search}`;
  const limit = rateLimit(key, 60, 60_000);
  if (!limit.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams.entries()));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { q, brand, category, min, max, oem, sort } = parsed.data;

  const where: any = {
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { sku: { contains: q, mode: "insensitive" } }
      ]
    }),
    ...(oem && { oemRef: { contains: oem, mode: "insensitive" } }),
    ...(brand && { brandId: brand }),
    ...(category && { categories: { some: { id: category } } })
  };

  const orderBy = sort === "price_asc"
    ? { variants: { _min: { priceCents: "asc" } } }
    : sort === "price_desc"
      ? { variants: { _max: { priceCents: "desc" } } }
      : sort === "newest"
        ? { createdAt: "desc" }
        : { name: "asc" };

  const products = await prisma.product.findMany({
    where,
    include: {
      brand: true,
      variants: {
        where: {
          status: "ACTIVE",
          ...(min && { priceCents: { gte: min } }),
          ...(max && { priceCents: { lte: max } })
        },
        orderBy: { priceCents: "asc" },
        take: 1
      }
    },
    orderBy,
    take: 100
  });

  return NextResponse.json({ products });
}
