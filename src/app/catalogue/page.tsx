import { prisma } from "@/lib/prisma";
import { Filters } from "./Filters";
import { ProductCard } from "@/components/product-card";
import { Metadata } from "next";
import { z } from "zod";

const searchSchema = z.object({
  q: z.string().optional(),
  brand: z.string().optional(),
  category: z.string().optional(),
  min: z.string().optional(),
  max: z.string().optional(),
  sort: z.enum(["price_asc", "price_desc", "newest"]).optional()
});

export const metadata: Metadata = {
  title: "Catalogue"
};

export default async function CataloguePage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const result = searchSchema.safeParse(
    Object.fromEntries(
      Object.entries(searchParams).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
    )
  );

  const params = result.success ? result.data : {};

  const where: any = {
    ...(params.q && {
      OR: [
        { name: { contains: params.q, mode: "insensitive" } },
        { sku: { contains: params.q, mode: "insensitive" } },
        { oemRef: { contains: params.q, mode: "insensitive" } }
      ]
    }),
    ...(params.brand && { brandId: params.brand }),
    ...(params.category && { categories: { some: { id: params.category } } })
  };

  const orderBy = params.sort === "price_asc"
    ? { variants: { _min: { priceCents: "asc" } } }
    : params.sort === "price_desc"
      ? { variants: { _max: { priceCents: "desc" } } }
      : params.sort === "newest"
        ? { createdAt: "desc" }
        : { name: "asc" };

  const products = await prisma.product.findMany({
    where,
    include: {
      brand: true,
      variants: {
        where: {
          status: "ACTIVE",
          ...(params.min && { priceCents: { gte: Number(params.min) } }),
          ...(params.max && { priceCents: { lte: Number(params.max) } })
        },
        orderBy: { priceCents: "asc" },
        take: 1
      }
    },
    orderBy,
    take: 48
  });

  const [brands, categories] = await Promise.all([
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ orderBy: { name: "asc" } })
  ]);

  return (
    <div className="container mx-auto grid gap-8 px-4 py-12 lg:grid-cols-[280px_1fr]">
      <Filters brands={brands} categories={categories} />
      <div>
        <h1 className="text-3xl font-semibold">Catalogue</h1>
        <p className="mt-2 text-sm text-neutral-500">
          Filtrez par catégorie, marque, prix ou référence OEM.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} variant={product.variants[0]} />
          ))}
        </div>
      </div>
    </div>
  );
}
