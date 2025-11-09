import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/product-card";
import { Metadata } from "next";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Accueil"
};

export default async function HomePage() {
  const products = await prisma.product.findMany({
    take: 8,
    include: {
      brand: true,
      categories: true,
      variants: {
        where: { status: "ACTIVE" },
        orderBy: { priceCents: "asc" },
        take: 1
      }
    }
  });

  return (
    <div className="container mx-auto px-4 py-12">
      <section className="space-y-4">
        <h1 className="text-4xl font-semibold">Pièces détachées auto & moto</h1>
        <p className="max-w-2xl text-neutral-500">
          Découvrez notre sélection de pièces de rechange compatibles avec les principaux modèles
          automobiles et deux-roues.
        </p>
      </section>

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Meilleures ventes</h2>
        </div>
        {products.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-500">
            Les produits apparaîtront ici après l'import initial.
          </p>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} variant={product.variants[0]} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
