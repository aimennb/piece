"use client";

import { useEffect, useState, useTransition } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { formatPrice } from "@/lib/price";

if (!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
  console.warn("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not set");
}

const stripePromise = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
  : null;

export interface CheckoutItem {
  id: string;
  name: string;
  quantity: number;
  priceCents: number;
  currency: string;
}

function CheckoutForm({ items }: { items: CheckoutItem[] }) {
  const stripe = useStripe();
  const elements = useElements();
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!stripe || !elements) return;
    startTransition(async () => {
      const result = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/compte`
        }
      });
      if (result.error) {
        setMessage(result.error.message ?? "Une erreur est survenue");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-4">
      <PaymentElement />
      <button
        type="submit"
        disabled={pending || !stripe || !elements}
        className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
      >
        Payer
      </button>
      {message && <p className="text-sm text-red-600">{message}</p>}
    </form>
  );
}

export default function CheckoutClient({ items }: { items: CheckoutItem[] }) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const total = items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);

  useEffect(() => {
    async function createIntent() {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items })
      });
      if (response.ok) {
        const data = await response.json();
        setClientSecret(data.clientSecret);
      }
    }
    createIntent();
  }, [items]);

  if (!stripePromise) {
    return <p>Stripe n'est pas configuré.</p>;
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[2fr_1fr]">
      <div className="rounded-md border p-6">
        {clientSecret ? (
          <Elements options={{ clientSecret }} stripe={stripePromise}>
            <CheckoutForm items={items} />
          </Elements>
        ) : (
          <p>Initialisation du paiement…</p>
        )}
      </div>
      <aside className="rounded-md border p-6">
        <h2 className="text-lg font-semibold">Récapitulatif</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {items.map((item) => (
            <li key={item.id} className="flex justify-between">
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>{formatPrice(item.priceCents * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-lg font-semibold">Total TTC : {formatPrice(total)}</p>
      </aside>
    </div>
  );
}
