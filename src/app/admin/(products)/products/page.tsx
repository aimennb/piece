import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { DataTable } from "@/components/data-table";
import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";

interface ProductRow {
  id: string;
  name: string;
  sku: string;
  stock: number;
}

export const metadata = {
  title: "Admin - Produits"
};

export default async function AdminProductsPage() {
  const session = await getServerSession(authConfig);
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.role !== "ADMIN" && session.user.role !== "STAFF") {
    redirect("/");
  }

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { variants: true }
  });

  const data: ProductRow[] = products.map((product) => ({
    id: product.id,
    name: product.name,
    sku: product.sku,
    stock: product.variants.reduce((sum, variant) => sum + variant.stock, 0)
  }));

  const columns: ColumnDef<ProductRow>[] = [
    { accessorKey: "name", header: "Nom" },
    { accessorKey: "sku", header: "SKU" },
    { accessorKey: "stock", header: "Stock" },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <Link className="text-sm text-primary" href={`/admin/products/edit/${row.original.id}`}>
          Modifier
        </Link>
      )
    }
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Produits</h1>
        <Link href="/admin/products/new" className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          Nouveau produit
        </Link>
      </div>
      <div className="mt-6">
        <DataTable columns={columns} data={data} />
      </div>
    </div>
  );
}
