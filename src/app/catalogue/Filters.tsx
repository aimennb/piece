"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

export interface FiltersProps {
  brands: { id: string; name: string }[];
  categories: { id: string; name: string }[];
}

export function Filters({ brands, categories }: FiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    startTransition(() => {
      router.push(`/catalogue?${params.toString()}`);
    });
  }

  return (
    <aside className="space-y-6 rounded-lg border bg-white p-4">
      <div>
        <label htmlFor="q" className="block text-xs font-semibold uppercase text-neutral-500">
          Recherche
        </label>
        <input
          id="q"
          defaultValue={searchParams.get("q") ?? ""}
          onBlur={(event) => updateParam("q", event.target.value)}
          className="mt-2 w-full rounded-md border px-3 py-2 text-sm"
          placeholder="OEM, référence, mot-clé"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase text-neutral-500">Marque</label>
        <select
          defaultValue={searchParams.get("brand") ?? ""}
          onChange={(event) => updateParam("brand", event.target.value)}
          className="mt-2 w-full rounded-md border px-3 py-2 text-sm"
        >
          <option value="">Toutes</option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.id}>
              {brand.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase text-neutral-500">Catégorie</label>
        <select
          defaultValue={searchParams.get("category") ?? ""}
          onChange={(event) => updateParam("category", event.target.value)}
          className="mt-2 w-full rounded-md border px-3 py-2 text-sm"
        >
          <option value="">Toutes</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <input
          type="number"
          min={0}
          placeholder="Prix min"
          defaultValue={searchParams.get("min") ?? ""}
          onBlur={(event) => updateParam("min", event.target.value)}
          className="rounded-md border px-3 py-2 text-sm"
        />
        <input
          type="number"
          min={0}
          placeholder="Prix max"
          defaultValue={searchParams.get("max") ?? ""}
          onBlur={(event) => updateParam("max", event.target.value)}
          className="rounded-md border px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase text-neutral-500">Tri</label>
        <select
          defaultValue={searchParams.get("sort") ?? ""}
          onChange={(event) => updateParam("sort", event.target.value)}
          className="mt-2 w-full rounded-md border px-3 py-2 text-sm"
        >
          <option value="">Pertinence</option>
          <option value="price_asc">Prix croissant</option>
          <option value="price_desc">Prix décroissant</option>
          <option value="newest">Nouveautés</option>
        </select>
      </div>
    </aside>
  );
}
