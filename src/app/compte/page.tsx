import { authConfig } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/price";

export const metadata = {
  title: "Mon compte"
};

export default async function AccountPage() {
  const session = await getServerSession(authConfig);
  if (!session?.user) {
    redirect("/login");
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: {
      items: {
        include: {
          variant: {
            include: { product: true }
          }
        }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-semibold">Bienvenue {session.user.name ?? session.user.email}</h1>
      <section className="mt-8 space-y-4">
        <h2 className="text-xl font-semibold">Commandes</h2>
        {orders.length === 0 ? (
          <p className="text-sm text-neutral-500">Aucune commande pour le moment.</p>
        ) : (
          orders.map((order) => (
            <div key={order.id} className="rounded-md border p-4">
              <div className="flex items-center justify-between text-sm text-neutral-500">
                <span>Commande #{order.id.slice(0, 8)}</span>
                <span>{order.status}</span>
              </div>
              <ul className="mt-4 space-y-2 text-sm">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between">
                    <span>
                      {item.variant.product.name} × {item.qty}
                    </span>
                    <span>{formatPrice(item.priceCents * item.qty)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-right text-sm font-semibold">
                Total TTC : {formatPrice(order.totalCents)}
              </p>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
