import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Admin - Import CSV"
};

export default async function AdminImportPage() {
  const session = await getServerSession(authConfig);
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.role !== "ADMIN" && session.user.role !== "STAFF") {
    redirect("/");
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-semibold">Import CSV</h1>
      <p className="mt-2 text-sm text-neutral-500">
        Téléchargez un fichier CSV contenant les colonnes name, sku, oemRef, brand, categories,
        priceCents, stock, images et specs. Les images peuvent être séparées par | et specs doit être
        du JSON valide.
      </p>
      <form
        action="/api/admin/import"
        method="post"
        encType="multipart/form-data"
        className="mt-6 space-y-4"
      >
        <input type="file" name="file" accept=".csv" required className="w-full" />
        <button type="submit" className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          Importer
        </button>
      </form>
    </div>
  );
}
