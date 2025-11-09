"use client";

import { useTransition } from "react";

export function AddToCart({ variantId, disabled }: { variantId: string; disabled?: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      disabled={disabled || pending}
      onClick={() =>
        startTransition(async () => {
          await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ variantId, quantity: 1 })
          });
        })
      }
      className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
    >
      Ajouter
    </button>
  );
}
