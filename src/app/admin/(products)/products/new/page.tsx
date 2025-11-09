import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminForm, AdminFormValues } from "@/components/admin-form";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

async function createProduct(values: AdminFormValues) {
  "use server";

  await prisma.product.create({
    data: {
      name: values.name,
      sku: values.sku,
      slug: values.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      images: { urls: values.images },
      variants: {
        create: {
          sku: `${values.sku}-base`,
          priceCents: values.priceCents,
          stock: values.stock,
          currency: "EUR"
        }
      }
    }
  });

  revalidatePath("/admin/products");
}

export default async function AdminProductNewPage() {
  const session = await getServerSession(authConfig);
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.role !== "ADMIN" && session.user.role !== "STAFF") {
    redirect("/");
  }

  async function handleSubmit(values: AdminFormValues) {
    "use server";
    await createProduct(values);
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-semibold">Nouveau produit</h1>
      <AdminForm onSubmit={handleSubmit} />
    </div>
  );
}
