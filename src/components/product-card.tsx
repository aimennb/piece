import Image from "next/image";
import Link from "next/link";
import { Product, Variant } from "@prisma/client";
import { Price } from "@/components/price";
import { AddToCart } from "@/components/add-to-cart";

interface ProductCardProps {
  product: Product & { brand?: { name: string } | null };
  variant?: Variant | null;
}

export function ProductCard({ product, variant }: ProductCardProps) {
  const imageUrl = Array.isArray((product.images as any)?.urls)
    ? (product.images as any).urls[0]
    : undefined;

  return (
    <article className="flex h-full flex-col rounded-lg border bg-white shadow-sm">
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={product.name}
          width={400}
          height={300}
          className="h-52 w-full rounded-t-lg object-cover"
        />
      ) : (
        <div className="flex h-52 items-center justify-center rounded-t-lg bg-neutral-100">
          <span className="text-sm text-neutral-500">Image indisponible</span>
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex-1 space-y-1">
          <h3 className="text-lg font-semibold">
            <Link href={`/produit/${product.slug}`} className="hover:underline">
              {product.name}
            </Link>
          </h3>
          {product.brand?.name && <p className="text-sm text-neutral-500">{product.brand.name}</p>}
          {product.oemRef && <p className="text-xs text-neutral-500">OEM : {product.oemRef}</p>}
        </div>
        {variant ? (
          <div className="flex items-center justify-between">
            <Price cents={variant.priceCents} currency={variant.currency} />
            <AddToCart variantId={variant.id} disabled={variant.stock <= 0} />
          </div>
        ) : (
          <p className="text-sm text-neutral-500">Pas de variante active.</p>
        )}
      </div>
    </article>
  );
}
