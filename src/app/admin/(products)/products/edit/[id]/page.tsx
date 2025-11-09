import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AdminForm, AdminFormValues } from "@/components/admin-form";
import { revalidatePath } from "next/cache";

async function updateProduct(id: string, values: AdminFormValues) {
  "use server";

  await prisma.product.update({
    where: { id },
    data: {
      name: values.name,
      sku: values.sku,
      images: { urls: values.images },
      variants: {
        upsert: {
          where: { sku: `${values.sku}-base` },
          update: { priceCents: values.priceCents, stock: values.stock },
          create: {
            priceCents: values.priceCents,
            stock: values.stock,
            sku: `${values.sku}-base`,
            currency: "EUR"
          }
        }
      }
    }
  });

  revalidatePath("/admin/products");
}

export default async function AdminProductEditPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authConfig);
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.role !== "ADMIN" && session.user.role !== "STAFF") {
    redirect("/");
  }

  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: { variants: { take: 1, orderBy: { createdAt: "asc" } } }
  });

  if (!product) {
    redirect("/admin/products");
  }

  const variant = product.variants[0];

  async function handleSubmit(values: AdminFormValues) {
    "use server";
    await updateProduct(product.id, values);
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-semibold">Modifier {product.name}</h1>
      <AdminForm
        onSubmit={handleSubmit}
        defaultValues={{
          name: product.name,
          sku: product.sku,
          priceCents: variant?.priceCents ?? 0,
          stock: variant?.stock ?? 0,
          images: Array.isArray((product.images as any)?.urls)
            ? (product.images as any).urls
            : []
        }}
      />
    </div>
  );
}
