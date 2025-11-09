import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { AddToCart } from "@/components/add-to-cart";
import { Price } from "@/components/price";

interface ProductPageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: { brand: true, variants: { orderBy: { priceCents: "asc" } }, compatibility: true }
  });
  if (!product) return { title: "Produit introuvable" };

  const variant = product.variants[0];
  const price = variant ? variant.priceCents / 100 : 0;

  return {
    title: product.name,
    description: product.description ?? "",
    openGraph: {
      title: product.name,
      description: product.description ?? "",
      type: "product",
      url: `https://example.com/produit/${product.slug}`,
      images: Array.isArray((product.images as any)?.urls)
        ? (product.images as any).urls
        : []
    }
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: {
      brand: true,
      categories: true,
      variants: { orderBy: { priceCents: "asc" } },
      compatibility: true
    }
  });

  if (!product) {
    notFound();
  }

  const variant = product.variants[0];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    brand: product.brand?.name,
    sku: product.sku,
    offers: variant
      ? {
          '@type': 'Offer',
          priceCurrency: variant.currency,
          price: variant.priceCents / 100,
          availability: variant.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
        }
      : undefined
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="aspect-square w-full overflow-hidden rounded-lg bg-neutral-100">
            {/* Image gallery placeholder */}
          </div>
        </div>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-semibold">{product.name}</h1>
            {product.brand?.name && <p className="text-sm text-neutral-500">{product.brand.name}</p>}
            {product.oemRef && <p className="text-xs text-neutral-500">Référence OEM : {product.oemRef}</p>}
          </div>
          {variant ? (
            <div className="flex items-center gap-4">
              <Price cents={variant.priceCents} currency={variant.currency} />
              <p className="text-sm text-neutral-500">Stock : {variant.stock}</p>
            </div>
          ) : (
            <p className="text-sm text-neutral-500">Pas de variante disponible.</p>
          )}
          {product.description && (
            <p className="text-sm leading-relaxed text-neutral-600">{product.description}</p>
          )}
          {variant && <AddToCart variantId={variant.id} disabled={variant.stock <= 0} />}
          {product.specs && (
            <pre className="rounded-md bg-neutral-900/80 p-4 text-sm text-white">
              {JSON.stringify(product.specs, null, 2)}
            </pre>
          )}
          {product.compatibility.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold">Compatibilité</h2>
              <ul className="mt-2 list-disc pl-5 text-sm text-neutral-600">
                {product.compatibility.map((fit) => (
                  <li key={fit.id}>
                    {fit.make} {fit.model} {fit.yearFrom ?? ""}-{fit.yearTo ?? ""}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
