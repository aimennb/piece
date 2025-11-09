import { getCart } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { formatPrice } from "@/lib/price";

export const metadata = {
  title: "Panier"
};

export default async function CartPage() {
  const cartItems = getCart();
  const variants = await prisma.variant.findMany({
    where: { id: { in: cartItems.map((item) => item.variantId) } },
    include: { product: true }
  });

  const items = cartItems.map((item) => {
    const variant = variants.find((v) => v.id === item.variantId);
    return {
      variant,
      quantity: item.quantity,
      total: variant ? variant.priceCents * item.quantity : 0
    };
  });

  const total = items.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-semibold">Votre panier</h1>
      <div className="mt-8 space-y-4">
        {items.length === 0 && <p>Votre panier est vide.</p>}
        {items.map((item) =>
          item.variant ? (
            <div key={item.variant.id} className="flex items-center justify-between rounded-md border p-4">
              <div>
                <p className="font-medium">{item.variant.product.name}</p>
                <p className="text-sm text-neutral-500">Quantité : {item.quantity}</p>
              </div>
              <p className="text-sm font-semibold">{formatPrice(item.total)}</p>
            </div>
          ) : null
        )}
      </div>
      {items.length > 0 && (
        <div className="mt-8 flex items-center justify-between">
          <p className="text-lg font-semibold">Total TTC : {formatPrice(total)}</p>
          <Link href="/checkout" className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
            Passer au paiement
          </Link>
        </div>
      )}
    </div>
  );
}
