import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { DataTable } from "@/components/data-table";
import type { ColumnDef } from "@tanstack/react-table";
import { formatPrice } from "@/lib/price";
import { revalidatePath } from "next/cache";

interface OrderRow {
  id: string;
  email: string;
  status: string;
  total: number;
}

async function updateStatus(id: string, status: string) {
  "use server";
  await prisma.order.update({ where: { id }, data: { status: status as any } });
  revalidatePath("/admin/orders");
}

export const metadata = {
  title: "Admin - Commandes"
};

export default async function AdminOrdersPage() {
  const session = await getServerSession(authConfig);
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.role !== "ADMIN" && session.user.role !== "STAFF") {
    redirect("/");
  }

  const orders = await prisma.order.findMany({ orderBy: { createdAt: "desc" } });
  const data: OrderRow[] = orders.map((order) => ({
    id: order.id,
    email: order.email,
    status: order.status,
    total: order.totalCents
  }));

  const columns: ColumnDef<OrderRow>[] = [
    { accessorKey: "email", header: "Client" },
    { accessorKey: "status", header: "Statut" },
    {
      accessorKey: "total",
      header: "Total",
      cell: ({ row }) => formatPrice(row.original.total)
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <form
          action={async (formData) => {
            "use server";
            const status = formData.get("status")?.toString() ?? "PENDING";
            await updateStatus(row.original.id, status);
          }}
          className="flex gap-2"
        >
          <select name="status" defaultValue={row.original.status} className="rounded-md border px-2 py-1 text-xs">
            <option value="PENDING">En attente</option>
            <option value="PAID">Payée</option>
            <option value="SHIPPED">Expédiée</option>
            <option value="CANCELLED">Annulée</option>
            <option value="REFUNDED">Remboursée</option>
          </select>
          <button type="submit" className="rounded-md border px-2 py-1 text-xs">Mettre à jour</button>
        </form>
      )
    }
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-semibold">Commandes</h1>
      <div className="mt-6">
        <DataTable columns={columns} data={data} />
      </div>
    </div>
  );
}
