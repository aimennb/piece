import CheckoutClient from "./checkout-client";
import { getCart } from "@/lib/cart";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Paiement"
};

export default async function CheckoutPage() {
  const cart = getCart();
  const variants = await prisma.variant.findMany({
    where: { id: { in: cart.map((item) => item.variantId) } },
    include: { product: true }
  });

  const items = cart
    .map((item) => {
      const variant = variants.find((v) => v.id === item.variantId);
      if (!variant) return null;
      return {
        id: variant.id,
        name: variant.product.name,
        quantity: item.quantity,
        priceCents: variant.priceCents,
        currency: variant.currency
      };
    })
    .filter(Boolean) as Array<{
    id: string;
    name: string;
    quantity: number;
    priceCents: number;
    currency: string;
  }>;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-semibold">Paiement sécurisé</h1>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-neutral-500">
          Votre panier est vide. Ajoutez des produits avant de passer au paiement.
        </p>
      ) : (
        <CheckoutClient items={items} />
      )}
    </div>
  );
}
