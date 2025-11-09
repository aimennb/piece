"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { UploadImageField } from "@/components/upload-image-field";

const schema = z.object({
  name: z.string().min(1),
  sku: z.string().min(1),
  priceCents: z.number().min(0),
  stock: z.number().min(0),
  images: z.array(z.string().url()).default([])
});

export type AdminFormValues = z.infer<typeof schema>;

export interface AdminFormProps {
  onSubmit: (values: AdminFormValues) => Promise<void> | void;
  defaultValues?: Partial<AdminFormValues>;
}

export function AdminForm({ onSubmit, defaultValues }: AdminFormProps) {
  const form = useForm<AdminFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      sku: "",
      priceCents: 0,
      stock: 0,
      images: [],
      ...defaultValues
    }
  });

  const images = form.watch("images");

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);
      })}
    >
      <div>
        <label className="block text-sm font-medium">Nom</label>
        <input
          {...form.register("name")}
          className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium">SKU</label>
        <input
          {...form.register("sku")}
          className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium">Prix (centimes)</label>
          <input
            type="number"
            {...form.register("priceCents", { valueAsNumber: true })}
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Stock</label>
          <input
            type="number"
            {...form.register("stock", { valueAsNumber: true })}
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
          />
        </div>
      </div>
      <div>
        <UploadImageField
          onUploaded={(url) => {
            const next = Array.from(new Set([...(images ?? []), url]));
            form.setValue("images", next, { shouldDirty: true });
          }}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {(images ?? []).map((url) => (
            <div key={url} className="flex items-center gap-2 rounded-md border px-2 py-1 text-xs">
              <span className="max-w-[180px] truncate">{url}</span>
              <button
                type="button"
                onClick={() =>
                  form.setValue(
                    "images",
                    (images ?? []).filter((img) => img !== url),
                    { shouldDirty: true }
                  )
                }
                className="rounded border px-2 py-1"
              >
                Retirer
              </button>
            </div>
          ))}
        </div>
      </div>
      <button
        type="submit"
        className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
      >
        Enregistrer
      </button>
    </form>
  );
}
